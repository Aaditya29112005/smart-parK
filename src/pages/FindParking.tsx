import { useEffect, useState, useMemo, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  MapPin,
  SlidersHorizontal,
  ArrowUpDown,
  Flame,
  TrendingUp,
  List,
  Map as MapIcon,
  X,
  Compass,
  Calendar,
  Sparkles,
  Navigation,
  ExternalLink,
  CheckCircle2,
  Share2,
  Globe,
  Loader2,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { MobileLayout } from '@/components/layout/MobileLayout';
import { LeafletMap } from '@/components/maps/LeafletMap';
import { ParkingLocation as MapLocation } from '@/components/maps/MapboxMap';
import { VoiceAssistant } from '@/components/ai/VoiceAssistant';
import { MOCK_PARKING_LOCATIONS, ParkingLocation } from '@/data/parkingLocations';
import { useParking } from '@/contexts/ParkingContext';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import { ScheduleModal } from '@/components/parking/ScheduleModal';
import { StreetViewModal } from '@/components/maps/StreetViewModal';
import { AIRecommendationDeck } from '@/components/parking/AIRecommendationDeck';
import {
  getAirbnbParkingRecommendations,
  estimateRouteMetrics,
  scoreBestSlotForVehicle,
  AIRecommendation,
} from '@/lib/aiRecommendation';
import { VehicleType } from '@/types/parking';
import {
  GLOBAL_CITY_PRESETS,
  geocodeGlobalPlace,
  fetchGlobalParkingAround,
  buildRegionalSmartHubs,
} from '@/lib/globalParking';

const FALLBACK_PARKING_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'%3E%3Crect width='200' height='200' fill='%23EDF2FA'/%3E%3Ccircle cx='100' cy='100' r='44' fill='%231668FF' opacity='0.14'/%3E%3Ctext x='100' y='115' font-family='sans-serif' font-size='44' font-weight='800' text-anchor='middle' fill='%231668FF'%3EP%3C/text%3E%3C/svg%3E";

export default function FindParkingWithMap() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const initialCityParam = searchParams.get('city');
  const initialCity = initialCityParam && initialCityParam.trim() ? initialCityParam.trim() : 'Bengaluru';

  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'price' | 'distance' | 'none'>('none');
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [showFiltersPanel, setShowFiltersPanel] = useState(false);
  const [detailTab, setDetailTab] = useState<'overview' | 'floors' | 'street'>('overview');
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isStreetViewOpen, setIsStreetViewOpen] = useState(false);
  const [streetViewLocation, setStreetViewLocation] = useState<ParkingLocation | null>(null);
  const [globalLocations, setGlobalLocations] = useState<ParkingLocation[]>([]);
  const [isSearchingGlobal, setIsSearchingGlobal] = useState(false);
  const [activeGlobalLabel, setActiveGlobalLabel] = useState<string | null>(null);
  const didAutoGeocodeRef = useRef(false);
  const { user, vehicles, selectedVehicle, slots, isSurgeActive, demandWeights } = useParking();
  const initialVehicleParam = searchParams.get('vehicle');
  const [aiVehicleType, setAiVehicleType] = useState<VehicleType>(() =>
    initialVehicleParam === 'bike' || initialVehicleParam === 'truck' || initialVehicleParam === 'car'
      ? initialVehicleParam
      : selectedVehicle?.type || vehicles[0]?.type || 'car'
  );

  useEffect(() => {
    const pendingLocId = sessionStorage.getItem('pending_booking_location_id');
    if (pendingLocId) {
      sessionStorage.removeItem('pending_booking_location_id');
      setSelectedLocationId(pendingLocId);
    }
  }, []);

  const [selectedCity, setSelectedCity] = useState<string>(initialCity);
  const [selectedFloor, setSelectedFloor] = useState('Basement 1');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [maxDistance, setMaxDistance] = useState<number | null>(null);

  const handleOpenStreetView = (loc: ParkingLocation) => {
    setStreetViewLocation(loc);
    setIsStreetViewOpen(true);
  };

  const handleGlobalSearch = async (queryOverride?: string) => {
    const q = (queryOverride ?? searchQuery).trim();
    if (!q) return;
    setIsSearchingGlobal(true);
    try {
      const geo = await geocodeGlobalPlace(q);
      if (!geo) {
        toast({
          title: 'Location not found',
          description: `Could not locate "${q}" globally. Try a city, airport, or landmark name.`,
          variant: 'destructive',
        });
        return;
      }
      setUserLocation([geo.lat, geo.lng]);
      setSelectedCity(geo.label);
      setActiveGlobalLabel(geo.label);
      const hubs = await fetchGlobalParkingAround(geo.lat, geo.lng, geo.label);
      setGlobalLocations(hubs);
      if (hubs[0]) setSelectedLocationId(hubs[0].id);
      setSearchQuery('');
      toast({
        title: `SmartPark Live in ${geo.label}`,
        description: `Loaded ${hubs.length} parking hubs near ${geo.label}.`,
      });
    } finally {
      setIsSearchingGlobal(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    if (selectedCity === 'Bengaluru') {
      setUserLocation([12.9716, 77.5946]);
      setActiveGlobalLabel(null);
      setGlobalLocations([]);
      return;
    }
    if (selectedCity === 'Pune') {
      setUserLocation([18.5204, 73.8567]);
      setActiveGlobalLabel(null);
      setGlobalLocations([]);
      return;
    }

    const preset = GLOBAL_CITY_PRESETS.find(
      (c) => c.name.toLowerCase() === selectedCity.toLowerCase()
    );
    if (preset) {
      setUserLocation([preset.lat, preset.lng]);
      setActiveGlobalLabel(preset.name);
      setGlobalLocations(buildRegionalSmartHubs(preset.lat, preset.lng, preset.name));
      fetchGlobalParkingAround(preset.lat, preset.lng, preset.name).then((hubs) => {
        if (!cancelled) setGlobalLocations(hubs);
      });
      return () => {
        cancelled = true;
      };
    }

    if (selectedCity === 'All' && 'geolocation' in navigator) {
      setActiveGlobalLabel(null);
      setGlobalLocations([]);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          if (!cancelled) {
            setUserLocation([position.coords.latitude, position.coords.longitude]);
          }
        },
        () => {
          if (!cancelled) setUserLocation([12.9716, 77.5946]);
        }
      );
    }

    return () => {
      cancelled = true;
    };
  }, [selectedCity]);

  // Auto-geocode initial ?q=... if it does not match any curated local hub
  useEffect(() => {
    const initialQ = searchParams.get('q')?.trim();
    if (!initialQ || didAutoGeocodeRef.current) return;
    didAutoGeocodeRef.current = true;
    const qLower = initialQ.toLowerCase();
    const hasLocalMatch = MOCK_PARKING_LOCATIONS.some(
      (l) =>
        l.name.toLowerCase().includes(qLower) ||
        l.address.toLowerCase().includes(qLower) ||
        l.city.toLowerCase().includes(qLower) ||
        (l.landmark && l.landmark.toLowerCase().includes(qLower))
    );
    if (!hasLocalMatch) {
      void handleGlobalSearch(initialQ);
    }
  }, []);

  const allPool = useMemo(
    () =>
      activeGlobalLabel && globalLocations.length > 0
        ? globalLocations
        : [...MOCK_PARKING_LOCATIONS, ...globalLocations],
    [activeGlobalLabel, globalLocations]
  );

  const filteredLocations = useMemo(() => {
    return [...allPool]
      .filter((loc) => {
        const matchesCity =
          selectedCity === 'All' ||
          loc.city.toLowerCase() === selectedCity.toLowerCase();
        const q = searchQuery.toLowerCase();
        const matchesSearch =
          !q ||
          loc.name.toLowerCase().includes(q) ||
          loc.address.toLowerCase().includes(q) ||
          loc.city.toLowerCase().includes(q) ||
          (loc.landmark && loc.landmark.toLowerCase().includes(q)) ||
          (loc.pincode && loc.pincode.includes(searchQuery));

        const matchesCategory =
          !selectedCategory ||
          (selectedCategory === 'Mall' && loc.name.toLowerCase().includes('mall')) ||
          (selectedCategory === 'Hospital' && loc.name.toLowerCase().includes('hospital')) ||
          (selectedCategory === 'Airport' && loc.name.toLowerCase().includes('airport')) ||
          (selectedCategory === 'Station' && loc.name.toLowerCase().includes('station')) ||
          (selectedCategory === 'Nearby' && loc.distance <= 2);

        const matchesDistance = !maxDistance || loc.distance <= maxDistance;

        return matchesCity && matchesSearch && matchesCategory && matchesDistance;
      })
      .sort((a, b) => {
        if (sortBy === 'price') return a.pricing.hourly - b.pricing.hourly;
        if (sortBy === 'distance' && userLocation) {
          const distA = Math.hypot(a.coordinates.lat - userLocation[0], a.coordinates.lng - userLocation[1]);
          const distB = Math.hypot(b.coordinates.lat - userLocation[0], b.coordinates.lng - userLocation[1]);
          return distA - distB;
        }
        return 0;
      }) as unknown as ParkingLocation[];
  }, [allPool, selectedCity, searchQuery, selectedCategory, maxDistance, sortBy, userLocation]);

  useEffect(() => {
    if (searchQuery.length > 2) {
      const exactMatch = filteredLocations.find(
        (loc) =>
          loc.name.toLowerCase() === searchQuery.toLowerCase() ||
          loc.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      if (exactMatch) {
        setSelectedLocationId(exactMatch.id);
      } else if (filteredLocations.length === 1) {
        setSelectedLocationId(filteredLocations[0].id);
      }
    }
  }, [searchQuery, filteredLocations]);

  const activeFilterCount =
    (selectedCategory ? 1 : 0) + (maxDistance ? 1 : 0) + (sortBy !== 'none' ? 1 : 0) + (showHeatmap ? 1 : 0);

  const resetAllFilters = () => {
    setSortBy('none');
    setShowHeatmap(false);
    setSelectedCategory(null);
    setMaxDistance(null);
  };

  const promptAuthForBooking = (locationId?: string) => {
    if (locationId) {
      sessionStorage.setItem('pending_booking_location_id', locationId);
    }
    toast({
      title: 'Sign in to reserve your spot',
      description: 'Sign in with Google or email to confirm your booking.',
    });
    navigate(`/auth?redirect=${encodeURIComponent('/find-parking')}`);
  };

  const aiRecommendations = useMemo(
    () =>
      getAirbnbParkingRecommendations(
        filteredLocations,
        userLocation,
        { type: aiVehicleType },
        slots,
        demandWeights
      ),
    [filteredLocations, userLocation, aiVehicleType, slots, demandWeights]
  );

  const selectedBestSlot = useMemo(
    () => scoreBestSlotForVehicle(slots, aiVehicleType),
    [slots, aiVehicleType]
  );

  const handleSelectRecommendationRoute = (rec: AIRecommendation) => {
    setSelectedLocationId(rec.location.id);
    setDetailTab('overview');
    setViewMode('map');
  };

  const handleBookNow = (location: MapLocation, preselectedSlotId?: string) => {
    if (!user) {
      if (preselectedSlotId) {
        sessionStorage.setItem('pending_booking_slot_id', preselectedSlotId);
      }
      promptAuthForBooking(location.id);
      return;
    }
    if (vehicles.length === 0) {
      navigate('/add-vehicle', { state: { location, returnToBooking: true, preselectedSlotId } });
    } else {
      navigate('/slots', { state: { location, preselectedSlotId } });
    }
  };

  const handleBookBestMatch = (rec: AIRecommendation) => {
    handleBookNow(rec.location as unknown as MapLocation, rec.bestSlot?.slot.id);
  };

  const handleScheduleClick = (locationId: string) => {
    if (!user) {
      promptAuthForBooking(locationId);
      return;
    }
    setIsScheduleModalOpen(true);
  };

  const handleVoiceCommand = (text: string) => {
    if (!text) return;
    const lowerText = text.toLowerCase().trim();

    const matchedLocation = MOCK_PARKING_LOCATIONS.find((loc) => {
      const nameLower = loc.name.toLowerCase();
      const firstWord = nameLower.split(' ')[0];
      const addressLower = loc.address.toLowerCase();
      return (
        lowerText.includes(nameLower) ||
        lowerText.includes(firstWord) ||
        nameLower.split(' ').some((word) => word.length > 3 && lowerText.includes(word)) ||
        addressLower.includes(lowerText)
      );
    });

    if (matchedLocation) {
      setSelectedLocationId(matchedLocation.id);
      setSearchQuery(matchedLocation.name);
      setViewMode('map');

      if (lowerText.includes('book') || lowerText.includes('reserve')) {
        handleBookNow(matchedLocation as any);
        return;
      }
      if (lowerText.includes('schedule')) {
        setIsScheduleModalOpen(true);
        return;
      }
      if (lowerText.includes('street view') || lowerText.includes('360')) {
        handleOpenStreetView(matchedLocation as any);
        return;
      }
      toast({
        title: 'Location Selected',
        description: `Focused map on ${matchedLocation.name}`,
        duration: 2500,
      });
      return;
    }

    if (lowerText.includes('book') || lowerText.includes('reserve')) {
      const currentLoc = MOCK_PARKING_LOCATIONS.find((l) => l.id === selectedLocationId) || MOCK_PARKING_LOCATIONS[0];
      handleBookNow(currentLoc as any);
      return;
    }

    if (lowerText.includes('cheap') || lowerText.includes('lowest') || lowerText.includes('price')) {
      setSortBy('price');
      toast({ title: 'Sorted by lowest price' });
      return;
    }

    if (lowerText.includes('near') || lowerText.includes('close') || lowerText.includes('distance')) {
      setSortBy('distance');
      toast({ title: 'Sorted by nearest distance' });
      return;
    }

    if (lowerText.includes('clear') || lowerText.includes('reset')) {
      setSearchQuery('');
      resetAllFilters();
      setSelectedLocationId(null);
      toast({ title: 'Filters cleared' });
      return;
    }

    setSearchQuery(text);
    setViewMode('map');
  };

  const selectedLoc = selectedLocationId
    ? allPool.find((l) => l.id === selectedLocationId) || null
    : null;

  const handleShareLocation = async (loc: ParkingLocation) => {
    const shareUrl = `${window.location.origin}/find-parking?city=${encodeURIComponent(loc.city)}&q=${encodeURIComponent(loc.name)}`;
    const shareText = `Park at ${loc.name} (${loc.address}) — ₹${loc.pricing.hourly}/hr, ${loc.availability.available} bays open on Smart Park`;

    if (navigator.share) {
      try {
        await navigator.share({ title: `${loc.name} | Smart Park`, text: shareText, url: shareUrl });
        return;
      } catch {
        // User cancelled or native share unsupported; fall back to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
      toast({
        title: 'Parking link copied',
        description: 'Share it on WhatsApp or with friends heading here.',
      });
    } catch {
      toast({
        title: 'Share link ready',
        description: shareUrl,
      });
    }
  };

  return (
    <MobileLayout>
      <div className="relative h-[calc(100dvh-4rem)] md:h-[calc(100dvh-3.5rem)] flex flex-col md:flex-row overflow-hidden bg-background">
        {/* Desktop Sidebar */}
        <aside className="hidden md:flex w-[380px] lg:w-[410px] h-full flex-col border-r border-border bg-card z-30">
          <div className="p-5 pb-4 border-b border-border space-y-3.5">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-extrabold tracking-tight text-foreground">Find Parking</h1>
                <p className="text-xs text-muted-foreground">
                  {filteredLocations.length} locations available
                </p>
              </div>
              <Button
                variant={showFiltersPanel ? 'default' : 'outline'}
                size="sm"
                onClick={() => setShowFiltersPanel(!showFiltersPanel)}
                className="rounded-xl text-xs font-semibold gap-1.5"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-primary-foreground/20 text-[10px] font-bold">
                    {activeFilterCount}
                  </span>
                )}
              </Button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (searchQuery.trim() && filteredLocations.length === 0) {
                  void handleGlobalSearch();
                } else if (searchQuery.trim()) {
                  void handleGlobalSearch();
                }
              }}
              className="relative flex gap-1.5"
            >
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                <Input
                  placeholder="Search any city, airport, mall worldwide..."
                  aria-label="Search parking locations worldwide"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-11 rounded-xl bg-muted/40"
                />
              </div>
              <Button
                type="submit"
                size="icon"
                variant="outline"
                aria-label="Search worldwide"
                disabled={isSearchingGlobal || !searchQuery.trim()}
                className="h-11 w-11 rounded-xl shrink-0"
                title="Fly to any city or landmark worldwide"
              >
                {isSearchingGlobal ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4 text-primary" />}
              </Button>
            </form>

            {/* City & Global Hub Switcher */}
            <div className="flex items-center gap-1.5">
              <div className="flex-1 grid grid-cols-3 gap-1 p-1 rounded-xl bg-muted">
                {(['Bengaluru', 'Pune', 'All'] as const).map((city) => (
                  <button
                    key={city}
                    type="button"
                    onClick={() => setSelectedCity(city)}
                    className={cn(
                      "py-1.5 rounded-lg text-xs font-semibold transition-all",
                      selectedCity === city
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {city}
                  </button>
                ))}
              </div>
              <select
                aria-label="Jump to global city"
                value={GLOBAL_CITY_PRESETS.some((c) => c.name === selectedCity) ? selectedCity : ''}
                onChange={(e) => {
                  if (e.target.value) setSelectedCity(e.target.value);
                }}
                className="h-9 px-2.5 rounded-xl bg-muted border border-border text-xs font-semibold text-foreground cursor-pointer"
              >
                <option value="">Global...</option>
                {GLOBAL_CITY_PRESETS.map((c) => (
                  <option key={c.id} value={c.name} className="bg-card text-foreground">
                    {c.name}, {c.country}
                  </option>
                ))}
              </select>
            </div>

            {/* Collapsible Filters Panel */}
            {showFiltersPanel && (
              <div className="p-3.5 rounded-xl bg-muted/40 border border-border space-y-3">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Category</p>
                  <div className="flex flex-wrap gap-1.5">
                    {['Mall', 'Hospital', 'Airport', 'Station', 'Nearby'].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
                        className={cn(
                          "px-2.5 py-1 rounded-full text-xs font-medium border transition-colors",
                          selectedCategory === cat
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-card text-foreground border-border hover:border-primary/40"
                        )}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Max Distance</p>
                  <div className="flex flex-wrap gap-1.5">
                    {[0.5, 1, 3, 5].map((km) => (
                      <button
                        key={km}
                        type="button"
                        onClick={() => setMaxDistance(maxDistance === km ? null : km)}
                        className={cn(
                          "px-2.5 py-1 rounded-full text-xs font-medium border transition-colors",
                          maxDistance === km
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-card text-foreground border-border hover:border-primary/40"
                        )}
                      >
                        ≤ {km} km
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSortBy(sortBy === 'price' ? 'none' : 'price')}
                      className={cn(
                        "px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors",
                        sortBy === 'price'
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-card text-foreground border-border"
                      )}
                    >
                      Cheapest
                    </button>
                    <button
                      type="button"
                      onClick={() => setSortBy(sortBy === 'distance' ? 'none' : 'distance')}
                      className={cn(
                        "px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors",
                        sortBy === 'distance'
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-card text-foreground border-border"
                      )}
                    >
                      Nearest
                    </button>
                  </div>
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Scrollable Location List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <AIRecommendationDeck
              recommendations={aiRecommendations}
              selectedVehicleType={aiVehicleType}
              onVehicleTypeChange={setAiVehicleType}
              selectedLocationId={selectedLocationId}
              onSelectRoute={handleSelectRecommendationRoute}
              onBookBestSlot={handleBookBestMatch}
            />

            <div className="flex items-center justify-between pt-1 px-0.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                All Nearby Places ({filteredLocations.length})
              </span>
            </div>

            {filteredLocations.map((loc) => (
              <Card
                key={loc.id}
                onClick={() => {
                  setSelectedLocationId(loc.id);
                  setDetailTab('overview');
                }}
                className={cn(
                  "p-3.5 rounded-2xl cursor-pointer transition-all hover:shadow-card-hover",
                  selectedLocationId === loc.id
                    ? "border-primary bg-primary/[0.04] ring-1 ring-primary/30"
                    : "border-border"
                )}
              >
                <div className="flex gap-3.5">
                  <img
                    src={loc.image || FALLBACK_PARKING_IMAGE}
                    alt={loc.name}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = FALLBACK_PARKING_IMAGE;
                    }}
                    className="w-20 h-20 rounded-xl object-cover shrink-0 bg-muted"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-sm text-foreground leading-snug truncate">
                        {loc.name}
                      </h3>
                      <p className="text-xs text-muted-foreground truncate mt-0.5">{loc.address}</p>
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-sm font-extrabold text-primary">
                        ₹{loc.pricing.hourly}
                        <span className="text-xs font-medium text-muted-foreground">/hr</span>
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded-full">
                          {loc.availability.available} free
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}

            {filteredLocations.length === 0 && (
              <div className="text-center py-10 space-y-3">
                <Globe className="w-8 h-8 text-primary/60 mx-auto" aria-hidden="true" />
                <p className="text-sm font-semibold text-foreground">
                  {searchQuery.trim()
                    ? `Find SmartPark hubs near "${searchQuery.trim()}"`
                    : 'No parking hubs match'}
                </p>
                <div className="flex flex-col items-center gap-2">
                  {searchQuery.trim() && (
                    <Button
                      size="sm"
                      disabled={isSearchingGlobal}
                      onClick={() => handleGlobalSearch()}
                      className="rounded-xl text-xs font-bold gap-1.5"
                    >
                      {isSearchingGlobal ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Globe className="w-3.5 h-3.5" />}
                      Search &ldquo;{searchQuery.trim()}&rdquo; Worldwide
                    </Button>
                  )}
                  <Button variant="link" size="sm" onClick={() => { setSearchQuery(''); resetAllFilters(); }}>
                    Clear filters
                  </Button>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Map / Mobile Explorer Area */}
        <div className="flex-1 relative h-full">
          {/* Mobile Compact Header Overlay */}
          <div className="md:hidden absolute top-0 left-0 right-0 z-[1000] p-3 pointer-events-none">
            <div className="space-y-2 pointer-events-auto max-w-lg mx-auto">
              <div className="flex items-center gap-2">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (searchQuery.trim()) void handleGlobalSearch();
                  }}
                  className="relative flex-1"
                >
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                  <Input
                    placeholder="Search any city or spot worldwide..."
                    aria-label="Search parking spots worldwide"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 h-11 rounded-xl bg-card/95 backdrop-blur-md shadow-lg border-border"
                  />
                </form>
                <Button
                  variant={showFiltersPanel ? 'default' : 'secondary'}
                  size="icon"
                  aria-label="Toggle filters"
                  onClick={() => setShowFiltersPanel(!showFiltersPanel)}
                  className="h-11 w-11 rounded-xl shadow-lg bg-card/95 backdrop-blur-md border border-border relative"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  {activeFilterCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                      {activeFilterCount}
                    </span>
                  )}
                </Button>
                <Button
                  variant="secondary"
                  size="icon"
                  aria-label={viewMode === 'map' ? 'Switch to list view' : 'Switch to map view'}
                  onClick={() => setViewMode(viewMode === 'map' ? 'list' : 'map')}
                  className="h-11 w-11 rounded-xl shadow-lg bg-card/95 backdrop-blur-md border border-border"
                >
                  {viewMode === 'map' ? <List className="w-5 h-5" /> : <MapIcon className="w-5 h-5" />}
                </Button>
              </div>

              {/* Single Clean Quick-Chip Row */}
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
                {(['Bengaluru', 'Pune', 'London', 'Dubai', 'New York', 'All'] as const).map((city) => (
                  <button
                    key={city}
                    type="button"
                    onClick={() => setSelectedCity(city)}
                    className={cn(
                      "px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm whitespace-nowrap transition-colors border",
                      selectedCity === city
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-card/95 text-foreground border-border"
                    )}
                  >
                    {city}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setSortBy(sortBy === 'price' ? 'none' : 'price')}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm whitespace-nowrap transition-colors border",
                    sortBy === 'price'
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card/95 text-foreground border-border"
                  )}
                >
                  Cheapest
                </button>
                <button
                  type="button"
                  onClick={() => setSortBy(sortBy === 'distance' ? 'none' : 'distance')}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-semibold shadow-sm whitespace-nowrap transition-colors border",
                    sortBy === 'distance'
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card/95 text-foreground border-border"
                  )}
                >
                  Nearest
                </button>
              </div>

              {/* Expandable Mobile Filters Sheet */}
              {showFiltersPanel && (
                <Card className="p-3.5 rounded-2xl shadow-xl border-border bg-card/95 backdrop-blur-md space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground">More Filters</span>
                    <div className="flex items-center gap-3">
                      {activeFilterCount > 0 && (
                        <button type="button" onClick={resetAllFilters} className="text-xs font-semibold text-primary">
                          Reset
                        </button>
                      )}
                      <button type="button" aria-label="Close filters" onClick={() => setShowFiltersPanel(false)}>
                        <X className="w-4 h-4 text-muted-foreground" />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {['Mall', 'Hospital', 'Airport', 'Station', 'Nearby'].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
                        className={cn(
                          "px-2.5 py-1 rounded-full text-xs font-medium border",
                          selectedCategory === cat
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-background text-foreground border-border"
                        )}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[0.5, 1, 3, 5].map((km) => (
                      <button
                        key={km}
                        type="button"
                        onClick={() => setMaxDistance(maxDistance === km ? null : km)}
                        className={cn(
                          "px-2.5 py-1 rounded-full text-xs font-medium border",
                          maxDistance === km
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-background text-foreground border-border"
                        )}
                      >
                        ≤ {km} km
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setShowHeatmap(!showHeatmap)}
                      className={cn(
                        "px-2.5 py-1 rounded-full text-xs font-medium border inline-flex items-center gap-1",
                        showHeatmap
                          ? "bg-orange-500 text-white border-orange-500"
                          : "bg-background text-foreground border-border"
                      )}
                    >
                      <Flame className="w-3 h-3" aria-hidden="true" />
                      Heatmap
                    </button>
                  </div>
                </Card>
              )}
            </div>
          </div>

          {/* Desktop Top-Right Floating Map Controls */}
          <div className="hidden md:flex items-center gap-2 absolute top-4 right-4 z-[900]">
            {isSurgeActive && (
              <div className="bg-orange-600 text-white px-3.5 py-2 rounded-xl flex items-center gap-2 shadow-lg text-xs font-bold">
                <TrendingUp className="w-4 h-4" aria-hidden="true" />
                Surge Pricing (+25%)
              </div>
            )}
            <Button
              size="sm"
              variant={showHeatmap ? 'default' : 'secondary'}
              onClick={() => setShowHeatmap(!showHeatmap)}
              className={cn(
                "rounded-xl shadow-md font-semibold text-xs gap-1.5",
                showHeatmap ? "bg-orange-600 hover:bg-orange-700 text-white" : "bg-card/95 backdrop-blur-md border border-border"
              )}
            >
              <Flame className="w-3.5 h-3.5" aria-hidden="true" />
              {showHeatmap ? 'Heatmap On' : 'Demand Heatmap'}
            </Button>
          </div>

          {/* Map or Mobile List View */}
          <div className="h-full w-full relative">
            <AnimatePresence mode="wait">
              {viewMode === 'map' ? (
                <motion.div
                  key="map-view"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="h-full w-full"
                >
                  <LeafletMap
                    locations={filteredLocations}
                    selectedLocationId={selectedLocationId}
                    onLocationSelect={(id) => {
                      setSelectedLocationId(id);
                      setDetailTab('overview');
                    }}
                    userLocation={userLocation}
                    onBook={handleBookNow}
                    onStreetView={handleOpenStreetView}
                    showHeatmap={showHeatmap}
                    demandWeights={demandWeights}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="list-view"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 16 }}
                  className="h-full w-full bg-background pt-28 px-4 overflow-y-auto pb-24"
                >
                  <div className="max-w-lg mx-auto space-y-4">
                    <AIRecommendationDeck
                      recommendations={aiRecommendations}
                      selectedVehicleType={aiVehicleType}
                      onVehicleTypeChange={setAiVehicleType}
                      selectedLocationId={selectedLocationId}
                      onSelectRoute={handleSelectRecommendationRoute}
                      onBookBestSlot={handleBookBestMatch}
                    />

                    <div className="flex items-center justify-between px-1 pt-1">
                      <h2 className="text-lg font-extrabold">Available Parking</h2>
                      <span className="text-xs font-semibold text-muted-foreground">
                        {filteredLocations.length} results
                      </span>
                    </div>

                    {filteredLocations.map((loc) => (
                      <Card
                        key={loc.id}
                        className={cn(
                          "p-3.5 rounded-2xl cursor-pointer transition-all hover:shadow-card-hover",
                          selectedLocationId === loc.id ? "ring-2 ring-primary" : ""
                        )}
                        onClick={() => {
                          setSelectedLocationId(loc.id);
                          setDetailTab('overview');
                          setViewMode('map');
                        }}
                      >
                        <div className="flex gap-3.5">
                          <img
                            src={loc.image || FALLBACK_PARKING_IMAGE}
                            alt={loc.name}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = FALLBACK_PARKING_IMAGE;
                            }}
                            className="w-20 h-20 rounded-xl object-cover shrink-0 bg-muted"
                          />
                          <div className="flex-1 min-w-0 flex flex-col justify-between">
                            <div>
                              <h3 className="font-bold text-sm text-foreground truncate">{loc.name}</h3>
                              <p className="text-xs text-muted-foreground truncate mt-0.5">{loc.address}</p>
                            </div>
                            <div className="flex items-center justify-between pt-2">
                              <span className="text-sm font-extrabold text-primary">₹{loc.pricing.hourly}/hr</span>
                              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 px-2.5 py-0.5 rounded-full">
                                {loc.availability.available}/{loc.availability.total} free
                              </span>
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <VoiceAssistant onCommand={handleVoiceCommand} />

          {/* Mobile Quick AI Best Pick Pill when no location sheet is open */}
          {!selectedLoc && viewMode === 'map' && aiRecommendations[0] && (
            <div className="md:hidden fixed bottom-20 left-3 right-3 z-[950]">
              <Card
                onClick={() => handleSelectRecommendationRoute(aiRecommendations[0])}
                className="p-3 rounded-2xl border-primary/40 bg-card/95 backdrop-blur-lg shadow-xl cursor-pointer flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Badge className="bg-primary text-primary-foreground text-[10px] font-bold px-2 py-0">
                      <Sparkles className="w-2.5 h-2.5 mr-1" />
                      AI Top Pick
                    </Badge>
                    <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                      {aiRecommendations[0].route.etaMinutes} min • Slot {aiRecommendations[0].bestSlot?.slot.name || 'A1'}
                    </span>
                  </div>
                  <p className="text-xs font-extrabold text-foreground truncate mt-1">
                    {aiRecommendations[0].location.name}
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleBookBestMatch(aiRecommendations[0]);
                  }}
                  className="h-8 px-3 rounded-xl text-xs font-bold shrink-0"
                >
                  Book
                </Button>
              </Card>
            </div>
          )}

          {/* Clean Floating Location Details Card */}
          <AnimatePresence>
            {selectedLoc && (
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 40 }}
                transition={{ duration: 0.2 }}
                className="absolute bottom-4 left-3 right-3 md:left-6 md:right-auto md:w-[420px] bg-card rounded-3xl p-5 shadow-2xl z-[1001] border border-border space-y-4 max-h-[65vh] overflow-y-auto"
              >
                <div className="flex justify-between items-start gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25 text-[11px] font-semibold">
                        {selectedLoc.availability.available} bays free
                      </Badge>
                      <span className="text-xs font-bold text-primary">₹{selectedLoc.pricing.hourly}/hr</span>
                    </div>
                    <h3 className="text-lg font-extrabold text-foreground leading-tight mt-1.5 truncate">
                      {selectedLoc.name}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1 truncate">
                      <MapPin className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                      {selectedLoc.distance} km • {selectedLoc.address}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      aria-label="Share parking spot"
                      onClick={() => handleShareLocation(selectedLoc as ParkingLocation)}
                      className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-primary"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Close location details"
                      onClick={() => setSelectedLocationId(null)}
                      className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Compact Detail Tabs */}
                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-muted">
                  {[
                    { id: 'overview', label: 'Overview' },
                    { id: 'floors', label: 'Floor Status' },
                    { id: 'street', label: '360° Preview' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setDetailTab(tab.id as any)}
                      className={cn(
                        "py-1.5 rounded-lg text-xs font-semibold transition-all",
                        detailTab === tab.id
                          ? "bg-card text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {detailTab === 'overview' && (() => {
                  const routeInfo = estimateRouteMetrics(
                    userLocation,
                    selectedLoc.coordinates.lat,
                    selectedLoc.coordinates.lng,
                    selectedLoc.distance
                  );
                  return (
                    <div className="space-y-2.5">
                      <div className="p-3 rounded-xl bg-primary/[0.06] border border-primary/20 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-extrabold text-primary inline-flex items-center gap-1">
                            <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                            Best Route: {routeInfo.routeKm} km ({routeInfo.etaMinutes} min)
                          </span>
                          <a
                            href={routeInfo.googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] font-bold text-primary hover:underline inline-flex items-center gap-1"
                          >
                            Navigate <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        </div>
                        {selectedBestSlot && (
                          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-primary/15 text-xs">
                            <span className="text-foreground font-semibold inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                              Best Slot for {aiVehicleType.toUpperCase()}:{' '}
                              <strong className="text-primary">{selectedBestSlot.slot.name}</strong>
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-card border border-border text-foreground">
                              {selectedBestSlot.badges[0] || 'AI Match'}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-900 dark:text-amber-200 space-y-1">
                        <p className="font-bold text-amber-800 dark:text-amber-300">Entry &amp; Landmark Guidance</p>
                        <p className="leading-relaxed">
                          Near {selectedLoc.landmark || 'Main Entrance'}. Follow the Smart Park entry lane 50m past the gate post.
                        </p>
                      </div>
                    </div>
                  );
                })()}

                {detailTab === 'floors' && (
                  <div className="space-y-2.5">
                    <div className="flex gap-1.5">
                      {['Basement 1', 'Basement 2', 'Floor 1'].map((floor) => (
                        <Button
                          key={floor}
                          size="sm"
                          variant={selectedFloor === floor ? 'default' : 'outline'}
                          onClick={() => setSelectedFloor(floor)}
                          className="flex-1 h-8 text-xs font-semibold rounded-lg"
                        >
                          {floor}
                        </Button>
                      ))}
                    </div>
                    <div className="p-3 bg-muted/60 rounded-xl flex justify-between items-center text-xs">
                      <span className="font-medium text-muted-foreground">{selectedFloor}</span>
                      <span className="font-bold text-emerald-700 dark:text-emerald-400">12 spots vacant</span>
                    </div>
                  </div>
                )}

                {detailTab === 'street' && (
                  <div className="relative h-36 rounded-2xl overflow-hidden border border-border bg-slate-950">
                    <iframe
                      title={`Satellite and Street Preview - ${selectedLoc.name}`}
                      src={`https://maps.google.com/maps?q=${selectedLoc.coordinates.lat},${selectedLoc.coordinates.lng}&t=k&z=18&ie=UTF8&iwloc=&output=embed`}
                      className="w-full h-full border-0 pointer-events-none opacity-90"
                      loading="lazy"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/80 to-transparent flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-white flex items-center gap-1">
                        <Compass className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                        Satellite Preview
                      </span>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleOpenStreetView(selectedLoc as any)}
                        className="h-7 text-xs font-semibold rounded-lg"
                      >
                        Fullscreen
                      </Button>
                    </div>
                  </div>
                )}

                <div className="flex gap-2.5 pt-1">
                  <Button
                    variant="outline"
                    className="flex-1 h-11 rounded-xl font-semibold text-xs gap-1.5"
                    onClick={() => handleScheduleClick(selectedLoc.id)}
                  >
                    <Calendar className="w-4 h-4" aria-hidden="true" />
                    Schedule
                  </Button>
                  <Button
                    className="flex-[1.6] h-11 rounded-xl font-bold text-xs shadow-sm"
                    onClick={() => handleBookNow(selectedLoc as any, selectedBestSlot?.slot.id)}
                  >
                    {user
                      ? selectedBestSlot
                        ? `Book Best Slot (${selectedBestSlot.slot.name})`
                        : 'Select Slot & Book'
                      : 'Sign In to Book'}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {selectedLocationId && (
        <ScheduleModal
          isOpen={isScheduleModalOpen}
          onClose={() => setIsScheduleModalOpen(false)}
          location={MOCK_PARKING_LOCATIONS.find((l) => l.id === selectedLocationId)!}
        />
      )}
      <StreetViewModal
        isOpen={isStreetViewOpen}
        onClose={() => setIsStreetViewOpen(false)}
        location={streetViewLocation}
      />
    </MobileLayout>
  );
}
