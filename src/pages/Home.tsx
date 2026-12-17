import { useMemo, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { gsap, useGSAP, ScrambleTextPlugin } from '@/lib/gsapSetup';
import {
  Plus,
  Car,
  LogOut,
  QrCode,
  Sparkles,
  Search,
  Loader2,
  MapPin,
  Wallet,
  Building2,
  SlidersHorizontal,
  Clock,
  Navigation,
  Star,
  CheckCircle2,
  ExternalLink,
  ArrowUpRight,
  Share2,
  Gift,
} from 'lucide-react';
import { MobileLayout } from '@/components/layout/MobileLayout';
import { VehicleCard } from '@/components/parking/VehicleCard';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useParking } from '@/contexts/ParkingContext';
import { useToast } from '@/hooks/use-toast';
import { Vehicle } from '@/types/parking';
import { HistoryCard } from '@/components/parking/HistoryCard';
import { BookingCard } from '@/components/parking/BookingCard';
import { MOCK_PARKING_LOCATIONS } from '@/data/parkingLocations';
import { getAirbnbParkingRecommendations, AIRecommendation } from '@/lib/aiRecommendation';

const FALLBACK_SPOT_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'%3E%3Crect width='200' height='200' fill='%23EDF2FA'/%3E%3Ccircle cx='100' cy='100' r='44' fill='%231668FF' opacity='0.14'/%3E%3Ctext x='100' y='115' font-family='sans-serif' font-size='44' font-weight='800' text-anchor='middle' fill='%231668FF'%3EP%3C/text%3E%3C/svg%3E";

export default function HomePage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const {
    user,
    logout,
    isLoading,
    vehicles,
    setVehicles,
    selectedVehicle,
    setSelectedVehicle,
    slots,
    demandWeights,
    activeSession,
    history,
    bookings,
    cancelBooking,
    walletBalance,
    walletTransactions,
    rentalListings,
  } = useParking();

  const [selectedCity, setSelectedCity] = useState<'Bengaluru' | 'Pune'>('Bengaluru');
  const homeContainerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (isLoading) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        tl.from('.gsap-home-hero', {
          y: 14,
          opacity: 0,
          duration: 0.5,
          clearProps: 'transform,opacity',
        })
          .from(
            '.gsap-home-card',
            {
              y: 16,
              opacity: 0,
              duration: 0.48,
              stagger: 0.055,
              clearProps: 'transform,opacity',
            },
            '-=0.25'
          )
          .from(
            '.gsap-home-section',
            {
              y: 18,
              opacity: 0,
              duration: 0.5,
              stagger: 0.08,
              clearProps: 'transform,opacity',
            },
            '-=0.3'
          );

        gsap.to('.gsap-driver-telemetry', {
          duration: 0.9,
          scrambleText: { text: 'SYS.DRIVER // LIVE COMMAND CENTER', chars: '01ABCDEF/' },
        });

        if (activeSession) {
          gsap.to('.gsap-active-label', {
            duration: 0.85,
            scrambleText: { text: 'ACTIVE PARKING SESSION', chars: '01ABCDEF' },
          });
        }
      });
      return () => mm.revert();
    },
    { scope: homeContainerRef, dependencies: [isLoading, Boolean(activeSession)] }
  );

  void ScrambleTextPlugin;

  const primaryVehicle = selectedVehicle || vehicles[0];

  const cityLocations = useMemo(
    () => MOCK_PARKING_LOCATIONS.filter((l) => l.city === selectedCity),
    [selectedCity]
  );

  const aiRecommendations = useMemo(() => {
    const cityCoords: Record<'Bengaluru' | 'Pune', [number, number]> = {
      Bengaluru: [12.9716, 77.5946],
      Pune: [18.5204, 73.8567],
    };
    return getAirbnbParkingRecommendations(
      cityLocations,
      cityCoords[selectedCity],
      primaryVehicle ? { type: primaryVehicle.type } : { type: 'car' },
      slots,
      demandWeights
    ).slice(0, 3);
  }, [cityLocations, selectedCity, primaryVehicle, slots, demandWeights]);

  const totalFreeBays = useMemo(
    () => cityLocations.reduce((acc, loc) => acc + loc.availability.available, 0),
    [cityLocations]
  );

  const handleLogout = async () => {
    await logout();
    toast({ title: 'Signed out successfully' });
    navigate('/auth');
  };

  const handleShareReferral = async () => {
    const refCode = (user?.name || user?.email?.split('@')[0] || 'DRIVER')
      .replace(/[^a-zA-Z0-9]/g, '')
      .slice(0, 8)
      .toUpperCase();
    const shareUrl = `${window.location.origin}/?ref=${refCode || 'SMART50'}`;
    const shareText = `Skip parking stress in Bengaluru & Pune — use Smart Park to see live open bays & QR entry:`;

    if (navigator.share) {
      try {
        await navigator.share({ title: 'Smart Park — Instant Parking Finder', text: shareText, url: shareUrl });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }

    try {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
      toast({
        title: 'Invite link copied!',
        description: `Share code ${refCode || 'SMART50'} with friends on WhatsApp or LinkedIn.`,
      });
    } catch {
      toast({ title: 'Share link', description: shareUrl });
    }
  };

  const handleVehicleSelect = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    navigate('/slots');
  };

  const handleDeleteVehicle = (vehicleId: string) => {
    setVehicles((prev) => prev.filter((v) => v.id !== vehicleId));
    toast({ title: 'Vehicle removed' });
  };

  const handleBookRecommended = (rec: AIRecommendation) => {
    const targetVehicle = primaryVehicle || vehicles[0];
    if (targetVehicle) {
      setSelectedVehicle(targetVehicle);
      navigate('/slots', {
        state: {
          location: { name: rec.location.name, price: rec.location.pricing.hourly },
          preselectedSlotId: rec.bestSlot?.slot.id,
        },
      });
    } else {
      navigate('/add-vehicle', {
        state: {
          returnToBooking: true,
          location: { name: rec.location.name, price: rec.location.pricing.hourly },
          preselectedSlotId: rec.bestSlot?.slot.id,
        },
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const userName = user?.name || user?.email?.split('@')[0] || 'Driver';
  const upcomingBookings = bookings.filter((b) => b.status === 'upcoming' || b.status === 'active');
  const topPick = aiRecommendations[0];
  const secondaryPicks = aiRecommendations.slice(1, 3);
  const lastCredit = walletTransactions.find((t) => t.type === 'credit');
  const walletProgressRatio = Math.min(1, Math.max(0.15, walletBalance / 2500));
  const activeSegments = Math.max(2, Math.round(walletProgressRatio * 18));

  return (
    <MobileLayout>
      <div ref={homeContainerRef} className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-14 space-y-6">
        {/* Architectural Hero Command Frame */}
        <section className="gsap-home-hero card-border-beam card-border-beam-slow relative rounded-[1.75rem] gradient-midnight-blue text-white overflow-hidden border border-blue-950/60 dark:border-white/15 p-5 sm:p-8 shadow-xl">
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-25 pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
              backgroundSize: '42px 42px',
            }}
          />

          <div className="relative z-10 space-y-6">
            {/* Top Telemetry Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/15 font-spec text-[11px] uppercase tracking-[0.14em] text-neutral-300">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="gsap-driver-telemetry">SYS.DRIVER // LIVE COMMAND CENTER</span>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex items-center p-0.5 rounded-full bg-white/10 border border-white/15">
                  {(['Bengaluru', 'Pune'] as const).map((city) => (
                    <button
                      key={city}
                      type="button"
                      onClick={() => setSelectedCity(city)}
                      className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all ${
                        selectedCity === city
                          ? 'bg-white text-[#0b2447] shadow-sm'
                          : 'text-neutral-200 hover:text-white'
                      }`}
                    >
                      {city}
                    </button>
                  ))}
                </div>

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleLogout}
                  aria-label="Sign out"
                  className="h-7 px-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white hover:text-white text-[10px] font-semibold gap-1.5"
                >
                  <LogOut className="w-3 h-3" aria-hidden="true" />
                  <span className="hidden sm:inline">Sign Out</span>
                </Button>
              </div>
            </div>

            {/* Hero Split: Welcome + Search on Left, Live Driver Metrics on Right */}
            <div className="grid lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8 space-y-4">
                <div>
                  <p className="text-xs font-semibold text-blue-200">Welcome back</p>
                  <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight capitalize mt-0.5">
                    Hi, {userName}
                  </h1>
                  <p className="text-xs sm:text-sm text-neutral-300 mt-1">
                    {totalFreeBays} bays available right now across {cityLocations.length} live hubs in {selectedCity}.
                  </p>
                </div>

                {/* Search Trigger Bar */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/find-parking?city=${selectedCity}`)}
                    className="flex-1 bg-card text-foreground border border-border rounded-2xl h-12 px-4 flex items-center gap-3 shadow-lg hover:bg-muted/90 transition-colors text-left"
                  >
                    <Search className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                    <span className="text-xs sm:text-sm font-medium text-muted-foreground truncate">
                      Search parking near {selectedCity} malls, airports, or offices...
                    </span>
                    <span className="ml-auto bg-primary text-primary-foreground text-xs font-bold px-3.5 py-1.5 rounded-xl shrink-0">
                      Explore Map
                    </span>
                  </button>
                  <Button
                    size="icon"
                    aria-label="Advanced parking filters"
                    onClick={() => navigate('/search')}
                    className="h-12 w-12 rounded-2xl bg-white/15 hover:bg-white/25 text-white border border-white/20 shrink-0"
                  >
                    <SlidersHorizontal className="w-5 h-5" />
                  </Button>
                </div>
              </div>

              {/* Compact Driver KPI Summary Card */}
              <div className="lg:col-span-4 grid grid-cols-3 lg:grid-cols-2 gap-2.5 bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4">
                <div>
                  <p className="font-spec text-[10px] uppercase tracking-wider text-blue-200">Live Free</p>
                  <p className="text-xl sm:text-2xl font-extrabold tabular-nums mt-0.5">{totalFreeBays}</p>
                </div>
                <div>
                  <p className="font-spec text-[10px] uppercase tracking-wider text-blue-200">Garage</p>
                  <p className="text-xl sm:text-2xl font-extrabold tabular-nums mt-0.5">{vehicles.length} Rides</p>
                </div>
                <div>
                  <p className="font-spec text-[10px] uppercase tracking-wider text-blue-200">Completed</p>
                  <p className="text-xl sm:text-2xl font-extrabold tabular-nums mt-0.5">{history.length} Trips</p>
                </div>
                <div>
                  <p className="font-spec text-[10px] uppercase tracking-wider text-blue-200">Rentals</p>
                  <p className="text-xl sm:text-2xl font-extrabold tabular-nums mt-0.5">{rentalListings.length} Bays</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Conditional Active Session Banner */}
        {activeSession && (
          <div className="gsap-home-section">
            <Card
              onClick={() => navigate('/parking')}
              className="card-border-beam card-border-beam-emerald overflow-hidden p-4 sm:p-5 rounded-2xl border-emerald-500/30 bg-emerald-500/10 cursor-pointer hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Clock className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="gsap-active-label text-xs font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wide">
                      Active Parking Session
                    </span>
                  </div>
                  <p className="font-bold text-foreground text-base mt-0.5 truncate">
                    {activeSession.vehicle?.number || 'Vehicle'} • Slot {activeSession.slot?.name || 'Assigned'}
                  </p>
                </div>
                <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shrink-0">
                  View Timer
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* Quick Actions Strip */}
        <section aria-label="Quick actions" className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            {
              icon: MapPin,
              label: 'Map Explorer',
              desc: `${cityLocations.length} live hubs in ${selectedCity}`,
              color: 'bg-primary/15 text-primary',
              path: `/find-parking?city=${selectedCity}`,
            },
            {
              icon: QrCode,
              label: 'Scan & Park',
              desc: 'Instant QR & ANPR gate pass',
              color: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
              path: '/smart-scan',
            },
            {
              icon: Building2,
              label: 'Rental Bays',
              desc: `${rentalListings.length} verified private bays`,
              color: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
              path: '/rental-parking/search',
            },
            {
              icon: Wallet,
              label: 'My Wallet',
              desc: `₹${walletBalance.toFixed(0)} ready for auto-pay`,
              color: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
              path: '/wallet',
            },
          ].map((action, idx) => (
            <button
              key={action.path}
              type="button"
              onClick={() => navigate(action.path)}
              className={`gsap-home-card card-border-beam card-border-beam-delay-${(idx % 3) + 1} p-4 rounded-2xl bg-card border border-border hover:border-primary/40 hover:shadow-card-hover transition-all text-left flex items-center gap-3.5`}
            >
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${action.color}`}>
                <action.icon className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-sm text-foreground truncate">{action.label}</p>
                <p className="text-xs text-muted-foreground mt-0.5 truncate">{action.desc}</p>
              </div>
            </button>
          ))}
        </section>

        {/* 12-Column Architectural Bento Workspace */}
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Left Main Column: AI Recommended Nearby + My Vehicles */}
          <div className="lg:col-span-7 space-y-6">
            {/* Airbnb-Style AI Top Recommendation + Best Slot */}
            {topPick && (
              <section className="gsap-home-section space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-spec text-[10px] uppercase tracking-[0.14em] text-primary font-semibold flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      AI TOP MATCH · {selectedCity.toUpperCase()}
                    </p>
                    <h2 className="text-lg font-extrabold text-foreground tracking-tight">
                      Best place, route &amp; slot for your {primaryVehicle?.type || 'ride'}
                    </h2>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate(`/find-parking?city=${selectedCity}`)}
                    className="text-primary text-xs font-semibold"
                  >
                    See All
                  </Button>
                </div>

                <Card className="card-border-beam overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
                  <div className="grid sm:grid-cols-12">
                    <div className="sm:col-span-5 relative h-44 sm:h-auto bg-muted overflow-hidden">
                      <img
                        src={topPick.location.image || FALLBACK_SPOT_IMAGE}
                        alt={topPick.location.name}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = FALLBACK_SPOT_IMAGE;
                        }}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <span className="px-2.5 py-1 rounded-full bg-white text-slate-900 text-[10px] font-extrabold shadow">
                          {topPick.badge}
                        </span>
                      </div>
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs font-bold">
                        <span className="bg-black/60 backdrop-blur-sm px-2.5 py-1 rounded-full inline-flex items-center gap-1">
                          <Navigation className="w-3 h-3 text-blue-300" aria-hidden="true" />
                          {topPick.route.routeKm} km • {topPick.route.etaMinutes} min
                        </span>
                        <span className="bg-black/60 backdrop-blur-sm px-2 py-1 rounded-full inline-flex items-center gap-1">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" aria-hidden="true" />
                          {topPick.location.rating.toFixed(1)}
                        </span>
                      </div>
                    </div>

                    <div className="sm:col-span-7 p-5 flex flex-col justify-between gap-4">
                      <div className="space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="font-extrabold text-base text-foreground truncate">
                              {topPick.location.name}
                            </h3>
                            <p className="text-xs text-muted-foreground truncate">
                              {topPick.location.address}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-lg font-extrabold text-primary leading-none">
                              ₹{topPick.location.pricing.hourly}
                              <span className="text-[11px] font-medium text-muted-foreground">/hr</span>
                            </p>
                            <p className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 mt-1">
                              {topPick.location.availability.available} free
                            </p>
                          </div>
                        </div>

                        <p className="text-xs text-muted-foreground leading-relaxed">{topPick.reason}</p>

                        {topPick.bestSlot && (
                          <div className="p-2.5 rounded-xl bg-primary/[0.06] border border-primary/20 flex items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-foreground inline-flex items-center gap-1.5 truncate">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" aria-hidden="true" />
                              Best Slot: <strong className="text-primary">{topPick.bestSlot.slot.name}</strong>
                            </span>
                            <Badge className="bg-primary/15 text-primary border-0 text-[10px] font-bold">
                              {topPick.matchScore}% Match
                            </Badge>
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          asChild
                          className="flex-1 h-9 rounded-xl text-xs font-semibold gap-1.5"
                        >
                          <a href={topPick.route.googleMapsUrl} target="_blank" rel="noopener noreferrer">
                            <Navigation className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                            Best Route
                            <ExternalLink className="w-3 h-3 opacity-60" aria-hidden="true" />
                          </a>
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleBookRecommended(topPick)}
                          className="flex-[1.3] h-9 rounded-xl text-xs font-bold"
                        >
                          Reserve {topPick.bestSlot ? `Slot ${topPick.bestSlot.slot.name}` : 'Now'}
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Two Nearby Alternative Hubs */}
                {secondaryPicks.length > 0 && (
                  <div className="grid sm:grid-cols-2 gap-3">
                    {secondaryPicks.map((rec, idx) => (
                      <Card
                        key={rec.location.id}
                        onClick={() => handleBookRecommended(rec)}
                        className={`card-border-beam card-border-beam-delay-${idx + 1} overflow-hidden p-3.5 rounded-2xl border border-border bg-card hover:shadow-card-hover transition-all cursor-pointer space-y-2`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="secondary" className="text-[10px] font-bold bg-primary/10 text-primary">
                            {rec.badge}
                          </Badge>
                          <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                            {rec.location.availability.available} free
                          </span>
                        </div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-bold text-sm text-foreground truncate">{rec.location.name}</p>
                            <p className="text-[11px] text-muted-foreground truncate">
                              {rec.route.routeKm} km • {rec.route.etaMinutes} min drive
                            </p>
                          </div>
                          <p className="font-extrabold text-sm text-primary shrink-0">
                            ₹{rec.location.pricing.hourly}/hr
                          </p>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* My Vehicles */}
            <section className="gsap-home-section space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-foreground tracking-tight">My Vehicles</h2>
                  <p className="text-xs text-muted-foreground">Tap a vehicle to pick a parking slot</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/add-vehicle')}
                  className="rounded-xl text-xs font-semibold gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Add Vehicle
                </Button>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <AnimatePresence mode="popLayout">
                  {vehicles.map((vehicle) => (
                    <VehicleCard
                      key={vehicle.id}
                      vehicle={vehicle}
                      onClick={() => handleVehicleSelect(vehicle)}
                      onDelete={() => handleDeleteVehicle(vehicle.id)}
                    />
                  ))}
                </AnimatePresence>
              </div>

              {vehicles.length === 0 && (
                <Card className="p-8 text-center rounded-2xl border-dashed border-2 bg-muted/20">
                  <Car className="w-10 h-10 text-muted-foreground/50 mx-auto mb-3" aria-hidden="true" />
                  <p className="font-semibold text-foreground">No vehicles added yet</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Add your car or bike to book a parking bay in one tap.
                  </p>
                  <Button
                    size="sm"
                    onClick={() => navigate('/add-vehicle')}
                    className="mt-4 rounded-xl font-semibold"
                  >
                    <Plus className="w-4 h-4 mr-1.5" aria-hidden="true" />
                    Add Your First Vehicle
                  </Button>
                </Card>
              )}
            </section>
          </div>

          {/* Right Sidebar Column: Wallet Reserve Card + Bookings + Recent Sessions */}
          <div className="lg:col-span-5 space-y-6">
            {/* Dark-Blue Segmented Wallet & Pass Card (inspired by premium fintech card style) */}
            <section className="gsap-home-section space-y-3">
              <Card className="card-border-beam card-border-beam-emerald overflow-hidden rounded-3xl gradient-midnight-blue border border-blue-950/60 text-white p-6 shadow-xl space-y-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-spec text-[10px] uppercase tracking-[0.14em] text-blue-200">
                      Smart Park Balance
                    </p>
                    <p className="text-3xl font-extrabold tracking-tight tabular-nums mt-1">
                      ₹{walletBalance.toFixed(2)}
                    </p>
                  </div>
                  {lastCredit && (
                    <span className="px-2.5 py-1 rounded-full bg-white/15 border border-white/15 text-[11px] font-semibold text-emerald-300 inline-flex items-center gap-1">
                      <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                      +₹{lastCredit.amount}
                    </span>
                  )}
                </div>

                {/* Segmented Meter */}
                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-spec text-blue-200/80">
                    <span>₹0</span>
                    <span>₹1,250</span>
                    <span>₹2,500+</span>
                  </div>
                  <div className="grid grid-cols-18 gap-1 h-7" style={{ gridTemplateColumns: 'repeat(18, minmax(0, 1fr))' }}>
                    {Array.from({ length: 18 }).map((_, i) => (
                      <span
                        key={i}
                        className={`rounded-sm transition-colors ${
                          i < activeSegments
                            ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.45)]'
                            : 'bg-white/15'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-center text-[11px] font-semibold text-emerald-300">
                    {Math.round(walletProgressRatio * 100)}% Fast-Exit Ready
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <Button
                    size="sm"
                    onClick={() => navigate('/wallet')}
                    className="h-9 rounded-xl bg-white text-[#0b2447] hover:bg-slate-100 font-bold text-xs gap-1.5"
                  >
                    <Wallet className="w-3.5 h-3.5" aria-hidden="true" />
                    Top Up / Details
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => navigate('/smart-scan')}
                    className="h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white hover:text-white border border-white/20 font-semibold text-xs gap-1.5"
                  >
                    <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                    Gate Scanner
                  </Button>
                </div>
              </Card>
            </section>

            {/* Invite & Share Viral Growth Card */}
            <section className="gsap-home-section">
              <Card className="card-border-beam p-4 rounded-2xl bg-card border border-border flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Gift className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-foreground truncate">
                      Invite Drivers &amp; Share Smart Park
                    </p>
                    <p className="text-[11px] text-muted-foreground truncate">
                      Send live map links to friends or commuters
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleShareReferral}
                  className="h-9 px-3 rounded-xl text-xs font-bold gap-1.5 shrink-0"
                >
                  <Share2 className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                  Share
                </Button>
              </Card>
            </section>

            {/* Scheduled Bookings */}
            {upcomingBookings.length > 0 && (
              <section className="gsap-home-section space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-foreground tracking-tight">Upcoming Bookings</h2>
                  <Button variant="ghost" size="sm" onClick={() => navigate('/history')} className="text-primary text-xs font-semibold">
                    View All
                  </Button>
                </div>
                <div className="space-y-3">
                  <AnimatePresence mode="popLayout">
                    {upcomingBookings.map((booking, index) => (
                      <BookingCard
                        key={booking.id}
                        booking={booking}
                        index={index}
                        onCancel={cancelBooking}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              </section>
            )}

            {/* Recent Activity */}
            <section className="gsap-home-section space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-foreground tracking-tight">Recent Sessions</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/history')}
                  className="text-primary text-xs font-semibold"
                >
                  View All
                </Button>
              </div>

              <div className="space-y-3">
                {history.slice(0, 3).map((session, index) => (
                  <HistoryCard key={session.id} session={session} index={index} />
                ))}

                {history.length === 0 && (
                  <Card className="p-6 text-center rounded-2xl bg-muted/20">
                    <p className="text-sm text-muted-foreground">No past parking sessions yet.</p>
                  </Card>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </MobileLayout>
  );
}
