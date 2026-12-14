import { useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { gsap, useGSAP, ScrambleTextPlugin } from '@/lib/gsapSetup';
import {
  Plus,
  Car,
  LogOut,
  QrCode,
  ChevronRight,
  Sparkles,
  Search,
  Loader2,
  MapPin,
  Wallet,
  Building2,
  SlidersHorizontal,
  Clock,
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
import { ThemeToggle } from '@/components/ThemeToggle';

export default function HomePage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const {
    user,
    logout,
    isLoading,
    vehicles,
    setVehicles,
    setSelectedVehicle,
    activeSession,
    history,
    bookings,
    cancelBooking,
  } = useParking();

  const homeContainerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (isLoading) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        tl.from('.gsap-home-hero', {
          y: 12,
          opacity: 0,
          duration: 0.45,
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

  const handleLogout = async () => {
    await logout();
    toast({ title: 'Signed out successfully' });
    navigate('/auth');
  };

  const handleVehicleSelect = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    navigate('/slots');
  };

  const handleDeleteVehicle = (vehicleId: string) => {
    setVehicles((prev) => prev.filter((v) => v.id !== vehicleId));
    toast({ title: 'Vehicle removed' });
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
  const topSpot = MOCK_PARKING_LOCATIONS.find((l) => l.availability.available > 10) || MOCK_PARKING_LOCATIONS[0];

  return (
    <MobileLayout>
      <div ref={homeContainerRef}>
      {/* Clean Hero Header */}
      <div className="gradient-hero text-white px-4 sm:px-6 pt-6 pb-8">
        <div className="gsap-home-hero max-w-4xl mx-auto space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-white/75">Welcome back</p>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight capitalize">
                Hi, {userName}
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <ThemeToggle className="bg-white/15 border-white/25 text-white hover:bg-white/25 hover:text-white" />
              <Button
                size="sm"
                variant="secondary"
                onClick={() => navigate('/rental-parking')}
                className="bg-white/15 hover:bg-white/25 text-white border border-white/20 rounded-xl text-xs font-semibold"
              >
                <Building2 className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
                Rentals
              </Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label="Sign out"
                onClick={handleLogout}
                className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white hover:text-white"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Search Bar Trigger */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/find-parking')}
              className="flex-1 bg-card text-foreground border border-border rounded-2xl h-13 px-4 py-3 flex items-center gap-3 shadow-lg hover:bg-muted/80 transition-colors text-left"
            >
              <Search className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
              <span className="text-sm sm:text-base font-medium text-muted-foreground truncate">
                Search parking near malls, offices, or areas...
              </span>
              <span className="ml-auto bg-primary text-primary-foreground text-xs font-bold px-3.5 py-1.5 rounded-xl shrink-0">
                Find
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
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-8">
        {/* Conditional Active Session Banner (only shown when active) */}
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

        {/* Quick Actions Grid */}
        <section aria-label="Quick actions" className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            {
              icon: MapPin,
              label: 'Map Explorer',
              desc: 'Live spot map',
              color: 'bg-primary/15 text-primary',
              path: '/find-parking',
            },
            {
              icon: QrCode,
              label: 'Scan & Park',
              desc: 'Quick plate entry',
              color: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
              path: '/smart-scan',
            },
            {
              icon: Building2,
              label: 'Rental Bays',
              desc: 'Hourly & monthly',
              color: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
              path: '/rental-parking/search',
            },
            {
              icon: Wallet,
              label: 'My Wallet',
              desc: 'Balance & top-up',
              color: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
              path: '/wallet',
            },
          ].map((action, idx) => (
            <button
              key={action.path}
              type="button"
              onClick={() => navigate(action.path)}
              className={`gsap-home-card card-border-beam card-border-beam-delay-${(idx % 3) + 1} p-4 rounded-2xl bg-card border border-border hover:border-primary/40 hover:shadow-card-hover transition-all text-left flex flex-col gap-3`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${action.color}`}>
                <action.icon className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-bold text-sm text-foreground">{action.label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{action.desc}</p>
              </div>
            </button>
          ))}
        </section>

        {/* Recommended Parking Spot Card */}
        {topSpot && (
          <Card
            onClick={() => navigate('/find-parking')}
            className="gsap-home-section card-border-beam card-border-beam-delay-2 overflow-hidden p-4 sm:p-5 rounded-2xl border-primary/20 bg-primary/[0.03] hover:bg-primary/[0.06] cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0 shadow-sm">
                <Sparkles className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="secondary" className="bg-primary/10 text-primary text-[11px] font-semibold">
                    Recommended Nearby
                  </Badge>
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    {topSpot.availability.available} bays free
                  </span>
                </div>
                <p className="font-bold text-foreground text-base mt-1 truncate">{topSpot.name}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {topSpot.address} • ₹{topSpot.pricing.hourly}/hr
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0" aria-hidden="true" />
            </div>
          </Card>
        )}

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

          <div className="space-y-3">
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
          </div>
        </section>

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
    </MobileLayout>
  );
}
