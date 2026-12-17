import { useState, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapPin,
  Search,
  CheckCircle2,
  ShieldCheck,
  Clock,
  Wallet,
  Car,
  Bike,
  Truck,
  Zap,
  Star,
  ArrowRight,
  Building2,
  QrCode,
  Quote,
  Sparkles,
  Navigation,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BrandLogo } from '@/components/BrandLogo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useParking } from '@/contexts/ParkingContext';
import { MOCK_PARKING_LOCATIONS } from '@/data/parkingLocations';
import { getAirbnbParkingRecommendations } from '@/lib/aiRecommendation';
import { GLOBAL_CITY_PRESETS, buildRegionalSmartHubs } from '@/lib/globalParking';
import { VehicleType } from '@/types/parking';
import {
  gsap,
  useGSAP,
  ScrollTrigger,
  SplitText,
  ScrambleTextPlugin,
  Flip,
  Observer,
  gsapScrollTo,
} from '@/lib/gsapSetup';

const FALLBACK_SPOT_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'%3E%3Crect width='200' height='200' fill='%23EDF2FA'/%3E%3Ccircle cx='100' cy='100' r='44' fill='%231668FF' opacity='0.14'/%3E%3Ctext x='100' y='115' font-family='sans-serif' font-size='44' font-weight='800' text-anchor='middle' fill='%231668FF'%3EP%3C/text%3E%3C/svg%3E";

/** Official-style four-square Microsoft trust pill for Founders Hub backing. */
function MicrosoftForStartupsBadge({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.06] backdrop-blur-sm ${
        compact ? 'px-3 py-1.5 text-[11px]' : 'px-4 py-1.5 text-xs'
      } text-neutral-200 shadow-sm`}
    >
      <svg
        width={compact ? 14 : 15}
        height={compact ? 14 : 15}
        viewBox="0 0 21 21"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="1" y="1" width="9" height="9" fill="#F25022" />
        <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
        <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
        <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
      </svg>
      <span className="text-neutral-300 font-medium">
        Backed by{' '}
        <strong className="font-semibold text-white">Microsoft for Startups</strong>
        {!compact && <span className="hidden sm:inline text-neutral-300"> · Founders Hub</span>}
      </span>
    </div>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();
  const { user, slots, demandWeights } = useParking();
  const rootRef = useRef<HTMLDivElement>(null);
  const heroCardRef = useRef<HTMLDivElement>(null);
  const phoneStageRef = useRef<HTMLDivElement>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);
  const hasSwitchedFilterRef = useRef(false);
  const [activeSection, setActiveSection] = useState<'top' | 'ai-picks' | 'specs' | 'reviews'>('top');
  const [isHeaderScrolled, setIsHeaderScrolled] = useState(false);
  const [selectedCity, setSelectedCity] = useState<string>('Bengaluru');
  const [selectedVehicleType, setSelectedVehicleType] = useState<VehicleType>('car');
  const [searchQuery, setSearchQuery] = useState('');
  const [quickEmail, setQuickEmail] = useState('');

  // Master GSAP choreography: unified editorial hero timeline, ScrollTrigger sections, 3D phone parallax, & counters
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // 1. Top hairline ScrollTrigger progress & header elevation state
        gsap.to('.gsap-scroll-bar', {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.2,
          },
        });

        ScrollTrigger.create({
          start: 28,
          onEnter: () => setIsHeaderScrolled(true),
          onLeaveBack: () => setIsHeaderScrolled(false),
        });

        // Active navigation pill tracking across sections
        (['top', 'ai-picks', 'specs', 'reviews'] as const).forEach((sectionId) => {
          const el = document.getElementById(sectionId);
          if (!el) return;
          ScrollTrigger.create({
            trigger: el,
            start: 'top 42%',
            end: 'bottom 42%',
            onToggle: (self) => {
              if (self.isActive) setActiveSection(sectionId);
            },
          });
        });

        // 2. Unified Hero Editorial Timeline (Telemetry + Masked SplitText + Search + Links)
        const split = SplitText.create('.gsap-hero-title', {
          type: 'words',
          mask: 'words',
        });
        if (split.masks.length > 0) {
          gsap.set(split.masks, {
            paddingRight: '0.08em',
            marginRight: '-0.08em',
            paddingBottom: '0.08em',
            marginBottom: '-0.08em',
          });
        }

        const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        heroTl
          .from('.gsap-hero-telemetry', {
            y: -8,
            opacity: 0,
            duration: 0.45,
            clearProps: 'transform,opacity',
          })
          .to(
            '.gsap-telemetry-code',
            {
              duration: 1.0,
              scrambleText: {
                text: 'SYS.01 // WORLDWIDE SMARTPARK NETWORK',
                chars: '01ABCDEF/',
                revealDelay: 0.1,
              },
            },
            0
          )
          .from(
            split.words,
            {
              yPercent: 115,
              opacity: 0,
              duration: 0.85,
              stagger: 0.04,
              ease: 'power4.out',
              clearProps: 'transform,opacity',
              onComplete: () => {
                split.revert();
              },
            },
            0.08
          )
          .from(
            ['.gsap-hero-sub', '.gsap-hero-search', '.gsap-hero-links'],
            {
              y: 18,
              opacity: 0,
              duration: 0.6,
              stagger: 0.085,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
            '-=0.45'
          );

        // 3. Subtle Hero Grid Scroll Scrub & Observer Pointer Glow Parallax
        if (heroCardRef.current) {
          gsap.to('.gsap-hero-grid', {
            y: 32,
            ease: 'none',
            scrollTrigger: {
              trigger: heroCardRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 1,
            },
          });
        }

        const glowEl = heroCardRef.current?.querySelector('.gsap-hero-glow');
        if (heroCardRef.current && glowEl) {
          const xTo = gsap.quickTo(glowEl, 'x', { duration: 0.7, ease: 'power3' });
          const yTo = gsap.quickTo(glowEl, 'y', { duration: 0.7, ease: 'power3' });

          Observer.create({
            target: heroCardRef.current,
            type: 'pointer',
            onMove(self) {
              const rect = heroCardRef.current?.getBoundingClientRect();
              if (!rect || self.x === undefined || self.y === undefined) return;
              const relX = (self.x - rect.left - rect.width / 2) * 0.14;
              const relY = (self.y - rect.top - rect.height / 2) * 0.14;
              xTo(relX);
              yTo(relY);
            },
          });
        }

        // 4. Split Metrics Matrix & Stat Count-ups
        gsap.from('.gsap-matrix-card', {
          y: 28,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.gsap-matrix-card',
            start: 'top 86%',
            once: true,
          },
        });

        gsap.utils.toArray<HTMLElement>('.gsap-stat-counter').forEach((el) => {
          const target = parseInt(el.dataset.target || '0', 10);
          const suffix = el.dataset.suffix || '';
          const obj = { val: 0 };
          gsap.to(obj, {
            val: target,
            duration: 1.35,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
            onUpdate() {
              el.textContent = `${Math.round(obj.val)}${suffix}`;
            },
          });
        });

        // 5. AI Curated Picks Initial Scroll Reveal
        gsap.from('.gsap-ai-card', {
          y: 26,
          opacity: 0,
          duration: 0.65,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#ai-picks',
            start: 'top 82%',
            once: true,
          },
        });

        // 6. Spec Sheet & Testimonials Staggered Reveals
        gsap.utils.toArray<HTMLElement>('.gsap-reveal-group').forEach((group) => {
          const items = group.querySelectorAll('.gsap-reveal-item');
          const icons = group.querySelectorAll('.gsap-spec-icon');
          if (items.length === 0) return;

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: group,
              start: 'top 84%',
              once: true,
            },
          });

          tl.from(items, {
            y: 24,
            opacity: 0,
            duration: 0.62,
            stagger: 0.1,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          });

          if (icons.length > 0) {
            tl.from(
              icons,
              {
                scale: 0.82,
                opacity: 0,
                duration: 0.45,
                stagger: 0.1,
                ease: 'back.out(1.5)',
                clearProps: 'transform,opacity',
              },
              0.08
            );
          }
        });

        // 7. Solution Checklist + 3D Floating Phone Preview & Wallet Count-Up
        gsap.from('.gsap-solution-item', {
          x: -16,
          opacity: 0,
          duration: 0.55,
          stagger: 0.085,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.gsap-solution-list',
            start: 'top 84%',
            once: true,
          },
        });

        if (phoneStageRef.current) {
          const phoneEl = phoneStageRef.current.querySelector('.gsap-phone-device');
          if (phoneEl) {
            gsap.fromTo(
              phoneEl,
              { y: 20 },
              {
                y: -16,
                ease: 'none',
                scrollTrigger: {
                  trigger: phoneStageRef.current,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 1.1,
                },
              }
            );

            const rotXTo = gsap.quickTo(phoneEl, 'rotationX', { duration: 0.55, ease: 'power3.out' });
            const rotYTo = gsap.quickTo(phoneEl, 'rotationY', { duration: 0.55, ease: 'power3.out' });
            gsap.set(phoneEl, { transformPerspective: 900, transformStyle: 'preserve-3d' });

            Observer.create({
              target: phoneStageRef.current,
              type: 'pointer',
              onMove(self) {
                const rect = phoneStageRef.current?.getBoundingClientRect();
                if (!rect || self.x === undefined || self.y === undefined) return;
                const nx = (self.x - rect.left) / rect.width - 0.5;
                const ny = (self.y - rect.top) / rect.height - 0.5;
                rotYTo(nx * 9);
                rotXTo(-ny * 7);
              },
              onHoverEnd() {
                rotXTo(0);
                rotYTo(0);
              },
            });
          }

          const walletEl = phoneStageRef.current.querySelector<HTMLElement>('.gsap-wallet-counter');
          if (walletEl) {
            const walletObj = { val: 0 };
            gsap.to(walletObj, {
              val: 1250,
              duration: 1.4,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: phoneStageRef.current,
                start: 'top 82%',
                once: true,
              },
              onUpdate() {
                walletEl.textContent = `₹${Math.round(walletObj.val).toLocaleString('en-IN')}.00`;
              },
            });
          }
        }

        // 8. Bottom CTA Banner Entrance
        gsap.from('.gsap-cta-banner', {
          y: 26,
          opacity: 0,
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.gsap-cta-banner',
            start: 'top 86%',
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: rootRef }
  );

  // Flip + Stagger transition whenever customer switches vehicle type (Car / Bike / SUV) or City
  useGSAP(
    () => {
      if (!hasSwitchedFilterRef.current) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (flipStateRef.current) {
          Flip.from(flipStateRef.current, {
            duration: 0.48,
            ease: 'power3.inOut',
            stagger: 0.04,
            simple: true,
          });
          flipStateRef.current = null;
        } else {
          gsap.fromTo(
            '.gsap-ai-card',
            { y: 14, opacity: 0.4 },
            {
              y: 0,
              opacity: 1,
              duration: 0.42,
              stagger: 0.06,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            }
          );
        }
      });
      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [selectedVehicleType, selectedCity] }
  );

  void ScrambleTextPlugin;

  const handleVehicleSwitch = (type: VehicleType) => {
    hasSwitchedFilterRef.current = true;
    flipStateRef.current = Flip.getState('.gsap-ai-card');
    setSelectedVehicleType(type);
  };

  const landingAiPicks = useMemo(() => {
    const preset = GLOBAL_CITY_PRESETS.find((c) => c.name === selectedCity);
    const center: [number, number] = preset
      ? [preset.lat, preset.lng]
      : [12.9716, 77.5946];
    const pool =
      selectedCity === 'All'
        ? MOCK_PARKING_LOCATIONS
        : selectedCity === 'Bengaluru' || selectedCity === 'Pune'
          ? MOCK_PARKING_LOCATIONS.filter((l) => l.city === selectedCity)
          : buildRegionalSmartHubs(center[0], center[1], selectedCity);
    return getAirbnbParkingRecommendations(
      pool,
      center,
      { type: selectedVehicleType },
      slots,
      demandWeights
    ).slice(0, 3);
  }, [selectedCity, selectedVehicleType, slots, demandWeights]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set('city', selectedCity);
    params.set('vehicle', selectedVehicleType);
    if (searchQuery.trim()) {
      params.set('q', searchQuery.trim());
    }
    navigate(`/find-parking?${params.toString()}`);
  };

  return (
    <div ref={rootRef} className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground transition-colors duration-200">
      {/* GSAP ScrollTrigger Top Progress Bar */}
      <div
        aria-hidden="true"
        className="gsap-scroll-bar fixed top-0 left-0 right-0 h-[3px] bg-blue-500 origin-left scale-x-0 z-[100] pointer-events-none"
      />

      {/* Architectural Top Bar */}
      <header
        className={`nav-bottom-beam sticky top-0 z-50 border-b transition-all duration-300 ${isHeaderScrolled
          ? 'bg-background/95 backdrop-blur-xl border-border shadow-sm'
          : 'bg-background/85 backdrop-blur-md border-border'
          }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => gsapScrollTo('#top', 0)}
            className="flex items-center text-left rounded-lg"
          >
            <BrandLogo size="md" />
          </button>

          <nav
            aria-label="Primary"
            className="card-border-beam card-border-beam-slow hidden md:flex items-center gap-1 bg-muted/70 p-1 rounded-full border border-border"
          >
            <button
              type="button"
              onClick={() => gsapScrollTo('#top', 0)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${activeSection === 'top'
                ? 'bg-card text-foreground shadow-sm border border-border/60'
                : 'text-muted-foreground hover:text-foreground border border-transparent'
                }`}
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => gsapScrollTo('#ai-picks', 76)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${activeSection === 'ai-picks'
                ? 'bg-card text-foreground shadow-sm border border-border/60'
                : 'text-muted-foreground hover:text-foreground border border-transparent'
                }`}
            >
              Location
            </button>
            <button
              type="button"
              onClick={() => navigate('/find-parking')}
              className="px-4 py-1.5 rounded-full text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors border border-transparent"
            >
              Explore Map
            </button>
            <button
              type="button"
              onClick={() => gsapScrollTo('#specs', 76)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${activeSection === 'specs'
                ? 'bg-card text-foreground shadow-sm border border-border/60'
                : 'text-muted-foreground hover:text-foreground border border-transparent'
                }`}
            >
              Architecture
            </button>
            <button
              type="button"
              onClick={() => navigate('/rental-parking')}
              className="px-4 py-1.5 rounded-full text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors border border-transparent"
            >
              Rentals
            </button>
            <button
              type="button"
              onClick={() => gsapScrollTo('#reviews', 76)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${activeSection === 'reviews'
                ? 'bg-card text-foreground shadow-sm border border-border/60'
                : 'text-muted-foreground hover:text-foreground border border-transparent'
                }`}
            >
              Reviews
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            {user ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/home')}
                className="rounded-full px-4 h-9 font-semibold text-xs"
              >
                Dashboard
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/auth')}
                className="rounded-full px-4 h-9 font-semibold text-xs"
              >
                Log In
              </Button>
            )}
            <Button
              size="sm"
              onClick={() => navigate('/find-parking')}
              className="rounded-full px-5 h-9 font-semibold text-xs shadow-sm"
            >
              Explore Spots
            </Button>
          </div>
        </div>
      </header>

      <main id="top" className="space-y-12 sm:space-y-16 pb-16">
        {/* Hero Frame — Deep Dark-Blue-Black Gradient + Spec-Sheet Restraint */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7">
          <div
            ref={heroCardRef}
            className="card-border-beam card-border-beam-slow relative rounded-[1.75rem] gradient-midnight-blue text-white overflow-hidden border border-blue-950/60 dark:border-white/15 px-5 sm:px-10 pt-10 sm:pt-14 pb-10 sm:pb-12 shadow-2xl"
          >
            {/* Hairline Engineering Coordinate Grid */}
            <div
              aria-hidden="true"
              className="gsap-hero-grid absolute inset-0 opacity-30 pointer-events-none"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
                backgroundSize: '48px 48px',
              }}
            />
            <div
              aria-hidden="true"
              className="gsap-hero-glow absolute -top-28 left-1/2 -translate-x-1/2 w-[540px] h-[240px] bg-[#1668FF]/25 blur-[120px] rounded-full pointer-events-none"
            />

            {/* Top Technical Spec Telemetry Row */}
            <div className="gsap-hero-telemetry relative z-10 flex flex-wrap items-center justify-between gap-3 pb-8 mb-8 border-b border-white/15 font-spec text-[11px] uppercase tracking-[0.14em] text-neutral-300">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="gsap-telemetry-code">SYS.01 // WORLDWIDE SMARTPARK NETWORK</span>
              </div>
              <div className="flex items-center gap-4">
                <span>GLOBAL SATELLITE GRID</span>
                <span className="text-white font-semibold">190+ COUNTRIES · 24/7</span>
              </div>
            </div>

            <div className="relative z-10 max-w-3xl mx-auto text-center space-y-5">
              <h1 className="gsap-hero-title text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.06]">
                Parking just got{' '}
                <span className="font-editorial italic font-semibold text-[#F59E0B]">
                  a lot simpler
                </span>
              </h1>

              <p className="gsap-hero-sub text-sm sm:text-base text-neutral-300 max-w-xl mx-auto leading-relaxed">
                Explore live satellite parking hubs anywhere in the world — compare real-time bay
                availability, AI best routes, and sign in only when you are ready to reserve.
              </p>

              {/* Floating Search Bar Widget */}
              <form
                onSubmit={handleHeroSearch}
                className="gsap-hero-search mt-6 bg-card text-foreground rounded-2xl sm:rounded-full p-2 shadow-2xl border border-border flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-3xl mx-auto"
              >
                <div className="flex items-center gap-2 px-3.5 py-2 sm:py-0 sm:border-r border-border">
                  <MapPin className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                  <select
                    aria-label="Choose city"
                    value={selectedCity}
                    onChange={(e) => {
                      hasSwitchedFilterRef.current = true;
                      setSelectedCity(e.target.value);
                    }}
                    className="bg-transparent text-sm font-semibold text-foreground focus:outline-none cursor-pointer pr-2"
                  >
                    {GLOBAL_CITY_PRESETS.map((city) => (
                      <option key={city.id} value={city.name} className="bg-card text-foreground">
                        {city.name}
                      </option>
                    ))}
                    <option value="All" className="bg-card text-foreground">All Global Hubs</option>
                  </select>
                </div>

                <div className="flex-1 flex items-center gap-2 px-3.5">
                  <Search className="w-4 h-4 text-muted-foreground shrink-0" aria-hidden="true" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search any city, airport, mall, or landmark worldwide..."
                    aria-label="Search parking area or landmark"
                    className="border-0 bg-transparent shadow-none h-10 px-0 text-sm focus-visible:ring-0 focus-visible:outline-none placeholder:text-muted-foreground"
                  />
                </div>

                <Button
                  type="submit"
                  className="h-11 px-6 rounded-xl sm:rounded-full font-bold text-sm shrink-0 shadow-md"
                >
                  Search Parking Space
                </Button>
              </form>

              <div className="gsap-hero-links flex flex-wrap items-center justify-center gap-4 pt-2 text-xs text-neutral-300">
                <button
                  type="button"
                  onClick={() => navigate('/find-parking')}
                  className="inline-flex items-center gap-1.5 text-white hover:text-blue-300 font-semibold underline underline-offset-4"
                >
                  Open satellite &amp; dark map
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <span className="text-neutral-600">/</span>
                <button
                  type="button"
                  onClick={() => navigate('/rental-parking')}
                  className="inline-flex items-center gap-1.5 text-emerald-300 hover:text-emerald-200 font-semibold"
                >
                  <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Rent or list a private bay
                </button>
              </div>

              <div className="gsap-hero-links pt-3 flex justify-center">
                <MicrosoftForStartupsBadge />
              </div>
            </div>
          </div>
        </section>

        {/* Architectural Split Metrics Matrix (adapts smoothly to Light & Dark) */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="gsap-matrix-card card-border-beam card-border-beam-delay-1 grid md:grid-cols-12 border border-border rounded-3xl overflow-hidden bg-card shadow-sm">
            <div className="md:col-span-6 gradient-midnight-blue text-white p-7 sm:p-9 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <p className="font-spec text-[11px] uppercase tracking-[0.14em] text-blue-200">
                  01 // LIVE DISCOVERY
                </p>
                <p className="text-xl sm:text-2xl font-bold leading-snug">
                  Nearby parking bays with transparent hourly, daily, and monthly pricing.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Button
                  onClick={() => navigate('/find-parking')}
                  className="rounded-full bg-white text-[#0f365c] hover:bg-slate-100 font-bold text-xs px-5 h-9"
                >
                  Explore Live Map
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => navigate('/rental-parking/search')}
                  className="rounded-full text-white hover:bg-white/15 hover:text-white font-semibold text-xs px-4 h-9 border border-white/25"
                >
                  Browse Rental Bays
                </Button>
              </div>
            </div>

            <div className="md:col-span-6 bg-muted/60 grid grid-cols-2 divide-x divide-border">
              <div className="p-7 sm:p-9 flex flex-col justify-between gap-3">
                <span className="font-spec text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                  TELEMETRY ACCURACY
                </span>
                <div>
                  <p
                    className="gsap-stat-counter text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight tabular-nums"
                    data-target="99"
                    data-suffix="%"
                  >
                    99%
                  </p>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                    Real-time bay availability &amp; floor status
                  </p>
                </div>
              </div>
              <div className="p-7 sm:p-9 flex flex-col justify-between gap-3">
                <span className="font-spec text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                  VERIFIED NODES
                </span>
                <div>
                  <p
                    className="gsap-stat-counter text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight tabular-nums"
                    data-target="300"
                    data-suffix="+"
                  >
                    300+
                  </p>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                    Verified hubs across India &amp; global cities
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Airbnb-Style AI Top Picks Showcase */}
        <section id="ai-picks" className="max-w-6xl mx-auto px-4 sm:px-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-border">
            <div>
              <p className="font-spec text-[11px] uppercase tracking-[0.14em] text-primary font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                AI CURATED PICKS · {selectedCity.toUpperCase()}
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground mt-1">
                Best parking place, route &amp; slot for your ride
              </h2>
            </div>

            <div className="inline-flex items-center p-1 rounded-full bg-muted border border-border self-start sm:self-auto">
              {[
                { id: 'car' as VehicleType, label: 'Car', icon: Car },
                { id: 'bike' as VehicleType, label: 'Bike', icon: Bike },
                { id: 'truck' as VehicleType, label: 'SUV / Van', icon: Truck },
              ].map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => handleVehicleSwitch(v.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all ${selectedVehicleType === v.id
                    ? 'bg-card text-foreground shadow-sm border border-border'
                    : 'text-muted-foreground hover:text-foreground'
                    }`}
                >
                  <v.icon className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                  {v.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {landingAiPicks.map((rec, idx) => (
              <div
                key={rec.location.id}
                data-flip-id={`ai-pick-${rec.location.id}`}
                onClick={() => {
                  sessionStorage.setItem('pending_booking_location_id', rec.location.id);
                  navigate(`/find-parking?city=${selectedCity}&vehicle=${selectedVehicleType}`);
                }}
                className={`gsap-ai-card card-border-beam card-border-beam-delay-${(idx % 3) + 1} group rounded-3xl border border-border bg-card overflow-hidden shadow-sm hover:shadow-card-hover transition-all cursor-pointer flex flex-col justify-between`}
              >
                <div>
                  <div className="relative h-44 bg-muted overflow-hidden">
                    <img
                      src={rec.location.image || FALLBACK_SPOT_IMAGE}
                      alt={rec.location.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = FALLBACK_SPOT_IMAGE;
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-white text-slate-900 text-[11px] font-extrabold shadow-md inline-flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-[#1668FF]" aria-hidden="true" />
                        {rec.badge}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-900/85 text-white text-[11px] font-bold">
                        {rec.matchScore}% Match
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-white">
                      <span className="text-xs font-bold inline-flex items-center gap-1 bg-black/55 backdrop-blur-sm px-2.5 py-1 rounded-full">
                        <Navigation className="w-3 h-3 text-blue-300" aria-hidden="true" />
                        {rec.route.routeKm} km • {rec.route.etaMinutes} min
                      </span>
                      <span className="text-xs font-bold inline-flex items-center gap-1 bg-black/55 backdrop-blur-sm px-2 py-1 rounded-full">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" aria-hidden="true" />
                        {rec.location.rating.toFixed(1)}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-extrabold text-base text-foreground truncate">{rec.location.name}</h3>
                        <p className="text-xs text-muted-foreground truncate mt-0.5">{rec.location.address}</p>
                      </div>
                      <p className="text-base font-extrabold text-primary shrink-0">
                        ₹{rec.location.pricing.hourly}
                        <span className="text-[11px] font-medium text-muted-foreground">/hr</span>
                      </p>
                    </div>

                    <p className="text-xs text-muted-foreground leading-relaxed">{rec.reason}</p>

                    {rec.bestSlot && (
                      <div className="p-2.5 rounded-xl bg-primary/[0.06] border border-primary/20 flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-foreground inline-flex items-center gap-1.5 truncate">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" aria-hidden="true" />
                          Best Slot: <strong className="text-primary">{rec.bestSlot.slot.name}</strong>
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-card border border-border text-foreground shrink-0">
                          {rec.bestSlot.badges[0] || 'Optimal'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-5 pb-5">
                  <Button className="w-full h-10 rounded-xl font-bold text-xs">
                    Inspect Route &amp; Reserve {rec.bestSlot ? `Slot ${rec.bestSlot.slot.name}` : 'Bay'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Focus Industries-Inspired Hairline Spec-Sheet Grid */}
        <section id="specs" className="max-w-6xl mx-auto px-4 sm:px-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-border">
            <div>
              <p className="font-spec text-[11px] uppercase tracking-[0.14em] text-primary font-semibold">
                02 // SYSTEM CAPABILITIES
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground mt-1">
                Engineered for frictionless urban parking
              </h2>
            </div>
            <p className="font-spec text-xs text-muted-foreground">
              LIGHT &amp; DARK READY · ZERO LOGIN TO BROWSE
            </p>
          </div>

          <div className="gsap-reveal-group card-border-beam card-border-beam-slow card-border-beam-delay-2 grid md:grid-cols-3 border border-border rounded-3xl overflow-hidden divide-y md:divide-y-0 md:divide-x divide-border bg-card shadow-sm">
            {[
              {
                index: '01',
                icon: Wallet,
                title: 'Affordable city parking',
                desc: 'Compare hourly, daily, and monthly rates upfront starting from ₹20/hr.',
                bullets: ['Real-time availability & prices', 'No hidden gate surcharges'],
              },
              {
                index: '02',
                icon: ShieldCheck,
                title: 'Contactless QR entry',
                desc: 'No paper tickets or key handovers—scan at the gate and keep your keys.',
                bullets: ['Instant QR digital permit', '24/7 CCTV & security specs'],
              },
              {
                index: '03',
                icon: Clock,
                title: '24-hour smart access',
                desc: 'Reserve ahead for malls, airports, or events and extend anytime on mobile.',
                bullets: ['Immediate booking confirmation', 'AR guide to your parked bay'],
              },
            ].map((feature) => (
              <div key={feature.index} className="gsap-reveal-item p-6 sm:p-7 space-y-5 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="gsap-spec-icon w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                      <feature.icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="font-spec text-xs font-semibold text-muted-foreground">
                      SPEC // {feature.index}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-lg font-extrabold text-foreground">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
                  </div>
                </div>

                <ul className="space-y-2 pt-3 border-t border-border text-xs font-medium text-muted-foreground">
                  {feature.bullets.map((b) => (
                    <li key={b} className="flex items-center gap-2 text-foreground/90">
                      <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Split Solution + Mobile Preview */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-2">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="font-spec text-[11px] uppercase tracking-[0.14em] text-primary font-semibold">
                03 // DRIVER WORKFLOW
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight leading-tight">
                The solution to your parking problems
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-lg">
                Browse freely on satellite, street, or dark maps, filter for EV chargers or covered
                bays, and sign in with Google or email only when you’re ready to book.
              </p>

              <ul className="gsap-solution-list space-y-3 text-sm font-medium text-foreground/90">
                <li className="gsap-solution-item flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                  Satellite, Street Map &amp; Dark Map layers built in
                </li>
                <li className="gsap-solution-item flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                  360° gate previews &amp; indoor floor availability
                </li>
                <li className="gsap-solution-item flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                  Instant checkout via Card, UPI, Wallet, or Cash
                </li>
              </ul>

              <div className="flex flex-wrap gap-3 pt-2">
                <Button
                  variant="outline"
                  onClick={() => navigate('/find-parking')}
                  className="rounded-full px-6 h-11 font-semibold"
                >
                  Explore Live Map
                </Button>
                <Button
                  onClick={() => navigate('/rental-parking')}
                  className="rounded-full px-6 h-11 font-semibold"
                >
                  Host or Rent a Bay
                </Button>
              </div>
            </div>

            {/* Mobile App Preview on Theme-Adaptive Ice-Slate / Raised Dark Container */}
            <div ref={phoneStageRef} className="gsap-phone-stage lg:col-span-6 flex justify-center">
              <div className="card-border-beam card-border-beam-delay-1 w-full max-w-md rounded-3xl bg-muted border border-border p-6 sm:p-8 flex justify-center">
                <div className="gsap-phone-device w-[290px] bg-card text-foreground rounded-[2.2rem] border-4 border-foreground/80 p-4 shadow-xl space-y-4 will-change-transform">
                  <div className="card-border-beam card-border-beam-emerald rounded-2xl gradient-midnight-blue text-white p-4 space-y-2 shadow-md">
                    <div className="flex items-center justify-between text-[11px] text-blue-200">
                      <span>Smart Park Balance</span>
                      <span className="bg-white/20 px-2 py-0.5 rounded-full font-semibold">Active</span>
                    </div>
                    <p className="gsap-wallet-counter text-2xl font-extrabold tabular-nums">₹1,250.00</p>
                  </div>

                  <div className="grid grid-cols-4 gap-2 text-center">
                    {[
                      { icon: Car, label: 'Car', active: true },
                      { icon: Bike, label: 'Bike', active: false },
                      { icon: Truck, label: 'SUV', active: false },
                      { icon: Zap, label: 'EV', active: false },
                    ].map((v) => (
                      <div
                        key={v.label}
                        className={`p-2 rounded-xl border text-[11px] font-semibold flex flex-col items-center gap-1 ${v.active
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-muted text-muted-foreground border-border'
                          }`}
                      >
                        <v.icon className="w-4 h-4" aria-hidden="true" />
                        <span>{v.label}</span>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-2xl bg-primary/10 h-28 p-3 relative overflow-hidden border border-primary/20 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-foreground bg-card px-2.5 py-0.5 rounded-full shadow-sm border border-border">
                        Indiranagar Hub
                      </span>
                      <span className="text-[11px] font-bold text-primary-foreground bg-primary px-2 py-0.5 rounded-full">
                        ₹40/hr
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-foreground font-semibold">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                        0.6 km away
                      </span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                        18 slots free
                      </span>
                    </div>
                  </div>

                  <Button
                    size="sm"
                    onClick={() => navigate('/find-parking')}
                    className="w-full h-9 rounded-xl text-xs font-semibold gap-1.5"
                  >
                    <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                    Preview Live Map
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section id="reviews" className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="text-center space-y-2">
            <p className="font-spec text-[11px] uppercase tracking-[0.14em] text-primary font-semibold">
              04 // DRIVER FEEDBACK
            </p>
            <h2 className="text-3xl font-extrabold text-foreground tracking-tight">
              What our drivers say
            </h2>
          </div>

          <div className="gsap-reveal-group card-border-beam card-border-beam-slow card-border-beam-delay-2 grid md:grid-cols-3 border border-border rounded-3xl overflow-hidden divide-y md:divide-y-0 md:divide-x divide-border bg-card shadow-sm">
            {[
              {
                name: 'Rohan Kulkarni',
                role: 'Daily Commuter, Bengaluru',
                quote:
                  'Seeing exact available spots before leaving home saves me 20 minutes every morning near Indiranagar.',
              },
              {
                name: 'Ananya Deshmukh',
                role: 'Weekend Shopper, Pune',
                quote:
                  'The QR gate entry and automatic UPI receipt made mall parking completely effortless.',
              },
              {
                name: 'Vikram Nair',
                role: 'Driveway Host',
                quote:
                  'Listing my unused apartment bay took five minutes and covers my monthly maintenance.',
              },
            ].map((review) => (
              <div key={review.name} className="gsap-reveal-item p-6 sm:p-7 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                    <Quote className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{review.quote}</p>
                </div>

                <div className="pt-3 border-t border-border flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-foreground">{review.name}</p>
                    <p className="text-xs text-muted-foreground">{review.role}</p>
                  </div>
                  <div className="flex items-center gap-0.5 text-amber-400" aria-label="5 out of 5 stars">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Dark Blue Black Gradient Bottom CTA Banner */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="gsap-cta-banner card-border-beam card-border-beam-delay-2 rounded-3xl gradient-midnight-blue border border-blue-950/60 overflow-hidden text-white p-8 sm:p-12 grid md:grid-cols-12 gap-8 items-center shadow-xl">
            <div className="md:col-span-7 space-y-4">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                Be part of the future of smart parking today
              </h2>
              <p className="text-sm sm:text-base text-blue-100 max-w-lg">
                Explore live satellite parking hubs right now, or sign in with Google to reserve
                your bay in one click.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const trimmed = quickEmail.trim();
                  navigate(
                    trimmed
                      ? `/auth?redirect=/find-parking&email=${encodeURIComponent(trimmed)}`
                      : '/find-parking'
                  );
                }}
                className="flex flex-col sm:flex-row gap-2.5 max-w-md pt-1"
              >
                <Input
                  type="email"
                  value={quickEmail}
                  onChange={(e) => setQuickEmail(e.target.value)}
                  placeholder="Enter your email to get started"
                  aria-label="Email address"
                  className="h-11 rounded-full bg-white text-slate-900 border-0 px-5 placeholder:text-slate-500"
                />
                <Button
                  type="submit"
                  className="h-11 px-6 rounded-full bg-[#1b4b72] hover:bg-[#235e8f] text-white font-semibold shrink-0"
                >
                  Get Started
                </Button>
              </form>
            </div>

            <div className="md:col-span-5 flex md:justify-end">
              <div className="bg-white/10 border border-white/20 rounded-2xl p-5 w-full max-w-xs space-y-3 backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <span className="font-spec text-[11px] font-bold uppercase tracking-wider text-blue-200">
                    Instant Access
                  </span>
                  <span className="text-xs font-bold bg-emerald-400/20 text-emerald-100 px-2.5 py-0.5 rounded-full">
                    Free to Explore
                  </span>
                </div>
                <p className="text-sm font-medium text-white">
                  Browse global satellite parking maps anywhere in the world before creating an account.
                </p>
                <Button
                  onClick={() => navigate('/find-parking')}
                  className="w-full h-10 rounded-xl bg-white text-[#0f365c] hover:bg-slate-100 font-bold text-xs"
                >
                  Open Interactive Map
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Architectural Dark Footer */}
      <footer className="bg-[#0C0C0C] text-neutral-300 py-12 px-4 sm:px-6 border-t border-white/10">
        <div className="max-w-6xl mx-auto grid sm:grid-cols-2 md:grid-cols-4 gap-8 pb-10 border-b border-white/10">
          <div className="space-y-3">
            <BrandLogo size="md" textClassName="text-white" />
            <p className="text-xs text-neutral-400 leading-relaxed max-w-xs">
              Smart urban parking discovery, instant slot booking, and peer-to-peer space rentals.
            </p>
            <div className="pt-1">
              <MicrosoftForStartupsBadge compact />
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-spec text-[11px] font-bold uppercase tracking-wider text-white">
              Explore
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <button type="button" onClick={() => navigate('/find-parking')} className="hover:text-white">
                  Live Parking Map
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/search')} className="hover:text-white">
                  Filter Parking Hubs
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/rental-parking')} className="hover:text-white">
                  Rental Marketplace
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-spec text-[11px] font-bold uppercase tracking-wider text-white">
              Rentals
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <button type="button" onClick={() => navigate('/rental-parking/events')} className="hover:text-white">
                  Event Parking
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/rental-parking/monthly')} className="hover:text-white">
                  Monthly Subscriptions
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/rental-parking/host/create')} className="hover:text-white">
                  List Your Space
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-spec text-[11px] font-bold uppercase tracking-wider text-white">
              Account
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <button type="button" onClick={() => navigate('/auth')} className="hover:text-white">
                  Driver Sign In
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/rental-parking/auth')} className="hover:text-white">
                  Host Portal
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/admin/login')} className="hover:text-white">
                  Operator Login
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-6xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-400">
          <p>© {new Date().getFullYear()} Smart Park. All rights reserved.</p>
          <p className="font-spec text-[11px]">SYS.STATUS // OPERATIONAL</p>
        </div>
      </footer>
    </div>
  );
}
