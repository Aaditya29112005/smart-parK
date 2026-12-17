import { ParkingLocation } from '@/data/parkingLocations';

export interface GlobalCityPreset {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
}

export const GLOBAL_CITY_PRESETS: GlobalCityPreset[] = [
  { id: 'Bengaluru', name: 'Bengaluru', country: 'India', lat: 12.9716, lng: 77.5946 },
  { id: 'Pune', name: 'Pune', country: 'India', lat: 18.5204, lng: 73.8567 },
  { id: 'Mumbai', name: 'Mumbai', country: 'India', lat: 19.076, lng: 72.8777 },
  { id: 'Delhi', name: 'Delhi', country: 'India', lat: 28.6139, lng: 77.209 },
  { id: 'Dubai', name: 'Dubai', country: 'UAE', lat: 25.2048, lng: 55.2708 },
  { id: 'London', name: 'London', country: 'UK', lat: 51.5072, lng: -0.1276 },
  { id: 'New York', name: 'New York', country: 'USA', lat: 40.7128, lng: -74.006 },
  { id: 'Singapore', name: 'Singapore', country: 'SG', lat: 1.3521, lng: 103.8198 },
  { id: 'Tokyo', name: 'Tokyo', country: 'JP', lat: 35.6762, lng: 139.6503 },
];

const FALLBACK_HUB_IMAGES = [
  'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=600&auto=format&fit=crop&q=75',
  'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?w=600&auto=format&fit=crop&q=75',
  'https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=600&auto=format&fit=crop&q=75',
  'https://images.unsplash.com/photo-1470224114660-3f6686c562eb?w=600&auto=format&fit=crop&q=75',
];

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return Number((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1));
}

export interface GeocodedPlace {
  lat: number;
  lng: number;
  label: string;
}

/** Geocodes any global city, airport, mall, or street using OpenStreetMap Nominatim. */
export async function geocodeGlobalPlace(query: string): Promise<GeocodedPlace | null> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return null;

  const preset = GLOBAL_CITY_PRESETS.find(
    (c) => c.name.toLowerCase() === trimmed.toLowerCase()
  );
  if (preset) {
    return { lat: preset.lat, lng: preset.lng, label: preset.name };
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 4500);

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(trimmed)}&limit=1`,
      {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as Array<{ lat?: string; lon?: string; display_name?: string }>;
    const first = data[0];
    if (!first?.lat || !first?.lon) return null;
    const shortLabel = (first.display_name || trimmed).split(',')[0].trim();
    return {
      lat: parseFloat(first.lat),
      lng: parseFloat(first.lon),
      label: shortLabel || trimmed,
    };
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

/** Builds deterministic nearby SmartPark hubs around any coordinate on Earth. */
export function buildRegionalSmartHubs(
  lat: number,
  lng: number,
  placeLabel: string
): ParkingLocation[] {
  const templates = [
    { suffix: 'Central SmartHub', dLat: 0.004, dLng: 0.005, rate: 40, ev: true, valet: true, covered: true, total: 180, avail: 42 },
    { suffix: 'Metro & Transit Deck', dLat: -0.005, dLng: 0.003, rate: 30, ev: true, valet: false, covered: true, total: 240, avail: 64 },
    { suffix: 'EV Supercharger Plaza', dLat: 0.006, dLng: -0.004, rate: 50, ev: true, valet: true, covered: true, total: 120, avail: 28 },
    { suffix: 'Commercial District Garage', dLat: -0.003, dLng: -0.006, rate: 45, ev: false, valet: false, covered: true, total: 300, avail: 91 },
    { suffix: '24/7 Express Lot', dLat: 0.002, dLng: 0.009, rate: 25, ev: false, valet: false, covered: false, total: 150, avail: 53 },
  ];

  return templates.map((t, idx) => {
    const hubLat = Number((lat + t.dLat).toFixed(5));
    const hubLng = Number((lng + t.dLng).toFixed(5));
    return {
      id: `global-${placeLabel.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${idx + 1}`,
      name: `${placeLabel} ${t.suffix}`,
      address: `Central Sector, ${placeLabel}`,
      city: placeLabel,
      coordinates: { lat: hubLat, lng: hubLng },
      distance: haversineKm(lat, lng, hubLat, hubLng),
      pricing: { hourly: t.rate, daily: t.rate * 7, monthly: t.rate * 110 },
      amenities: {
        evCharging: t.ev,
        covered: t.covered,
        security: true,
        wheelchairAccess: true,
        valet: t.valet,
        overnight: true,
      },
      availability: { total: t.total, available: t.avail },
      rating: Number((4.5 + (idx % 4) * 0.1).toFixed(1)),
      image: FALLBACK_HUB_IMAGES[idx % FALLBACK_HUB_IMAGES.length],
      type: t.covered ? 'garage' : 'lot',
      pincode: 'GLOBAL',
      landmark: `${placeLabel} Main Corridor`,
      operatingHours: '24/7 Smart Access',
    };
  });
}

/** Fetches live OpenStreetMap parking locations near any coordinate worldwide, with clean fallback hubs. */
export async function fetchGlobalParkingAround(
  lat: number,
  lng: number,
  placeLabel: string
): Promise<ParkingLocation[]> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 4500);

  try {
    const overpassQuery = `[out:json][timeout:4];(node["amenity"="parking"](around:2500,${lat},${lng});way["amenity"="parking"](around:2500,${lat},${lng}););out center 6;`;
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      body: overpassQuery,
      signal: controller.signal,
    });
    if (!res.ok) {
      return buildRegionalSmartHubs(lat, lng, placeLabel);
    }
    const json = (await res.json()) as {
      elements?: Array<{
        id: number;
        lat?: number;
        lon?: number;
        center?: { lat: number; lon: number };
        tags?: Record<string, string>;
      }>;
    };

    const osmHubs: ParkingLocation[] = (json.elements || [])
      .map((el, idx): ParkingLocation | null => {
        const elLat = el.lat ?? el.center?.lat;
        const elLng = el.lon ?? el.center?.lon;
        if (elLat === undefined || elLng === undefined) return null;
        const tags = el.tags || {};
        const name = tags.name || `${placeLabel} Public Parking #${idx + 1}`;
        const covered = tags.parking === 'multi-storey' || tags.parking === 'underground';
        const cap = parseInt(tags.capacity || '', 10);
        const total = Number.isFinite(cap) && cap > 10 ? cap : 140 + idx * 30;
        const available = Math.max(8, Math.round(total * (0.28 + ((idx % 3) * 0.12))));

        return {
          id: `osm-${el.id}`,
          name,
          address: tags['addr:street']
            ? `${tags['addr:street']}, ${placeLabel}`
            : `Near ${placeLabel}`,
          city: placeLabel,
          coordinates: { lat: elLat, lng: elLng },
          distance: haversineKm(lat, lng, elLat, elLng),
          pricing: { hourly: covered ? 45 : 30, daily: covered ? 320 : 210, monthly: 4500 },
          amenities: {
            evCharging: tags.charging_station === 'yes' || idx % 2 === 0,
            covered,
            security: true,
            wheelchairAccess: tags.wheelchair !== 'no',
            valet: covered && idx === 0,
            overnight: true,
          },
          availability: { total, available },
          rating: Number((4.4 + (idx % 5) * 0.1).toFixed(1)),
          image: FALLBACK_HUB_IMAGES[idx % FALLBACK_HUB_IMAGES.length],
          type: covered ? 'garage' : 'lot',
          pincode: tags['addr:postcode'] || 'GLOBAL',
          landmark: placeLabel,
          operatingHours: tags.opening_hours || '24/7 Access',
        };
      })
      .filter((x): x is ParkingLocation => x !== null);

    if (osmHubs.length >= 3) {
      return osmHubs;
    }

    return [...osmHubs, ...buildRegionalSmartHubs(lat, lng, placeLabel)].slice(0, 6);
  } catch {
    return buildRegionalSmartHubs(lat, lng, placeLabel);
  } finally {
    window.clearTimeout(timer);
  }
}
