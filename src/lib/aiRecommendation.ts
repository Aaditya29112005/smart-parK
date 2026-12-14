import { ParkingLocation } from '@/data/parkingLocations';
import { ParkingSlot, Vehicle, VehicleType } from '@/types/parking';

export interface RouteMetrics {
  straightKm: number;
  routeKm: number;
  etaMinutes: number;
  trafficLabel: 'Smooth Route' | 'Moderate Traffic';
  waypoints: [number, number][];
  googleMapsUrl: string;
}

export interface SlotMatchResult {
  slot: ParkingSlot;
  reason: string;
  badges: string[];
  score: number;
}

export interface AIRecommendation {
  location: ParkingLocation;
  matchScore: number;
  badge: 'AI Top Pick' | 'Fastest Route' | 'Best Value' | 'Guest Favorite';
  route: RouteMetrics;
  bestSlot: SlotMatchResult | null;
  reason: string;
}

const EARTH_RADIUS_KM = 6371;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** Calculates great-circle distance in kilometers between two lat/lng points. */
export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Builds curved road-style intermediate waypoints and estimated drive metrics. */
export function estimateRouteMetrics(
  origin: [number, number] | null,
  destLat: number,
  destLng: number,
  fallbackDistanceKm = 1.8
): RouteMetrics {
  const startLat = origin?.[0] ?? destLat - 0.012;
  const startLng = origin?.[1] ?? destLng - 0.012;

  const rawKm = origin
    ? haversineDistanceKm(startLat, startLng, destLat, destLng)
    : fallbackDistanceKm;
  // Clamp huge cross-city fallback distances for display sanity when viewing "All" cities
  const straightKm = Math.round(rawKm * 10) / 10;
  const routeKm = Math.max(0.3, Math.round(straightKm * 1.24 * 10) / 10);
  const avgSpeedKmh = routeKm > 8 ? 32 : 24;
  const etaMinutes = Math.max(2, Math.round((routeKm / avgSpeedKmh) * 60));
  const trafficLabel: RouteMetrics['trafficLabel'] =
    etaMinutes <= 12 ? 'Smooth Route' : 'Moderate Traffic';

  const mid1Lat = startLat + (destLat - startLat) * 0.35 + 0.0008;
  const mid1Lng = startLng + (destLng - startLng) * 0.35 - 0.0006;
  const mid2Lat = startLat + (destLat - startLat) * 0.72 - 0.0005;
  const mid2Lng = startLng + (destLng - startLng) * 0.72 + 0.0007;

  const googleMapsUrl = origin
    ? `https://www.google.com/maps/dir/?api=1&origin=${startLat},${startLng}&destination=${destLat},${destLng}&travelmode=driving`
    : `https://www.google.com/maps/dir/?api=1&destination=${destLat},${destLng}&travelmode=driving`;

  return {
    straightKm,
    routeKm,
    etaMinutes,
    trafficLabel,
    waypoints: [
      [startLat, startLng],
      [mid1Lat, mid1Lng],
      [mid2Lat, mid2Lng],
      [destLat, destLng],
    ],
    googleMapsUrl,
  };
}

/**
 * Selects the best available parking slot tailored to the user's vehicle type.
 */
export function scoreBestSlotForVehicle(
  slots: ParkingSlot[],
  vehicleType: VehicleType = 'car'
): SlotMatchResult | null {
  const available = slots.filter((s) => s.is_available);
  if (available.length === 0) return null;

  const ranked = available
    .map((slot) => {
      const row = slot.name.charAt(0).toUpperCase();
      const col = parseInt(slot.name.slice(1), 10) || 3;
      let score = 50;
      const badges: string[] = [];

      // Ground-floor rows A and B minimize ramp maneuvering & walk distance
      if (row === 'A') {
        score += 24;
        badges.push('Ground Exit');
      } else if (row === 'B') {
        score += 18;
        badges.push('Near Lift');
      } else if (row === 'C') {
        score += 10;
      }

      if (vehicleType === 'bike') {
        if (row === 'A' || row === 'B') score += 12;
        if (col <= 2) {
          score += 14;
          badges.push('Quick In/Out');
        }
      } else if (vehicleType === 'truck') {
        // SUVs / Vans benefit from wide corner / edge bays (cols 1 or 6) on lower rows
        if (col === 1 || col === 6) {
          score += 22;
          badges.push('Wide Corner Bay');
        }
        if (row === 'A' || row === 'B') score += 10;
      } else {
        // Cars prioritize easy exit & EV readiness
        if (col <= 3) score += 10;
        if (slot.has_ev_charging) {
          score += 14;
          badges.push('EV Ready');
        }
      }

      if (slot.has_handicap) {
        badges.push('Accessible');
      }

      const reasonMap: Record<VehicleType, string> = {
        bike: `Fast-access bay near gate entry (${slot.name}) with minimal walking.`,
        car: slot.has_ev_charging
          ? `Optimal ground-zone bay ${slot.name} with EV charging & smooth exit turn.`
          : `Low-congestion bay ${slot.name} close to exit lane and elevators.`,
        truck:
          col === 1 || col === 6
            ? `Extra-wide corner clearance bay ${slot.name} ideal for SUVs & vans.`
            : `Ground-accessible bay ${slot.name} avoiding tight upper-deck ramps.`,
      };

      return {
        slot,
        score,
        badges: badges.slice(0, 2),
        reason: reasonMap[vehicleType],
      };
    })
    .sort((a, b) => b.score - a.score);

  return ranked[0];
}

/**
 * Generates Airbnb-style ranked parking recommendations combining route proximity,
 * hub quality, pricing, live bay availability, and best slot for the user's vehicle.
 */
export function getAirbnbParkingRecommendations(
  locations: ParkingLocation[],
  userLocation: [number, number] | null,
  vehicle: Pick<Vehicle, 'type'> | null,
  slots: ParkingSlot[],
  demandWeights: Record<string, number> = {}
): AIRecommendation[] {
  const vehicleType: VehicleType = vehicle?.type || 'car';
  const bestSlot = scoreBestSlotForVehicle(slots, vehicleType);

  const openLocations = locations.filter(
    (loc) => !loc.isClosed && !loc.isFullyBooked && loc.availability.available > 0
  );

  if (openLocations.length === 0) return [];

  const maxPrice = Math.max(...openLocations.map((l) => l.pricing.hourly), 60);

  const scored = openLocations.map((loc) => {
    const route = estimateRouteMetrics(
      userLocation,
      loc.coordinates.lat,
      loc.coordinates.lng,
      loc.distance
    );

    const proximityScore = Math.max(0, 1 - Math.min(route.routeKm, 15) / 15) * 38;
    const ratingScore = ((loc.rating || 4.3) / 5) * 22;
    const availabilityRatio = loc.availability.available / Math.max(1, loc.availability.total);
    const availabilityScore = Math.min(1, availabilityRatio * 1.4) * 16;
    const priceScore = (1 - loc.pricing.hourly / (maxPrice + 10)) * 14;

    let amenityScore = 0;
    if (loc.amenities.covered) amenityScore += 3;
    if (loc.amenities.security) amenityScore += 3;
    if (vehicleType === 'car' && loc.amenities.evCharging) amenityScore += 2;
    if (vehicleType === 'truck' && loc.type !== 'street') amenityScore += 3;
    if (loc.amenities.valet) amenityScore += 2;

    const demandPenalty = (demandWeights[loc.id] || 0) * 6;
    const rawScore = proximityScore + ratingScore + availabilityScore + priceScore + amenityScore - demandPenalty;
    const matchScore = Math.min(99, Math.max(76, Math.round(rawScore + 14)));

    const highlights: string[] = [];
    if (route.etaMinutes <= 8) highlights.push(`${route.etaMinutes} min fast drive`);
    if (loc.amenities.covered) highlights.push('Covered roof');
    if (loc.amenities.evCharging && vehicleType !== 'bike') highlights.push('EV charging');
    if (loc.amenities.security) highlights.push('24/7 CCTV');

    const reason =
      highlights.length > 0
        ? `${highlights.slice(0, 2).join(' • ')} — ${loc.availability.available} bays open`
        : `${route.routeKm} km via ${route.trafficLabel.toLowerCase()} • ${loc.availability.available} bays open`;

    return {
      location: loc,
      matchScore,
      route,
      bestSlot,
      reason,
      rawScore,
    };
  });

  scored.sort((a, b) => b.rawScore - a.rawScore);

  // Assign distinct Airbnb-style badges to the top picks
  const fastestId = [...scored].sort((a, b) => a.route.routeKm - b.route.routeKm)[0]?.location.id;
  const cheapestId = [...scored].sort((a, b) => a.location.pricing.hourly - b.location.pricing.hourly)[0]?.location.id;

  return scored.slice(0, 5).map((item, idx) => {
    let badge: AIRecommendation['badge'] = 'Guest Favorite';
    if (idx === 0) badge = 'AI Top Pick';
    else if (item.location.id === fastestId) badge = 'Fastest Route';
    else if (item.location.id === cheapestId) badge = 'Best Value';

    return {
      location: item.location,
      matchScore: item.matchScore,
      badge,
      route: item.route,
      bestSlot: item.bestSlot,
      reason: item.reason,
    };
  });
}
