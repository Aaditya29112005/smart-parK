import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Car,
  CheckCircle2,
  Clock,
  Copy,
  Globe,
  MapPin,
  QrCode,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BrandLogo } from '@/components/BrandLogo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useToast } from '@/hooks/use-toast';
import { gsap, useGSAP } from '@/lib/gsapSetup';

const BUSINESS_SUMMARY_TEXT = `Smart Park — AI-Powered Urban Parking & Mobility Ecosystem
Website: https://smart-par-k.vercel.app
Service Regions: Bengaluru & Pune, India (24/7 Automated Access)
Solutions:
• Live Satellite & Dark Map Parking Discovery with AI Route & Slot Matching
• Contactless QR & OTP Gate Entry + Digital Wallet / UPI / Card Checkout
• Peer-to-Peer Driveway & Commercial Bay Rental Marketplace (Hourly, Event, Monthly)
• Enterprise Operator Dashboard & Valet Pro Fleet Console`;

export default function BusinessProfilePage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.gsap-biz-reveal', {
          y: 20,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      });
      return () => mm.revert();
    },
    { scope: rootRef }
  );

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(BUSINESS_SUMMARY_TEXT);
      toast({
        title: 'Business profile copied',
        description: 'Ready to paste into LinkedIn, Google Business, WhatsApp, or partner emails.',
      });
    } catch {
      toast({
        title: 'Copy unavailable',
        description: 'Please copy the text directly from the summary card.',
      });
    }
  };

  return (
    <div ref={rootRef} className="min-h-screen bg-background text-foreground">
      {/* Top Bar */}
      <header className="nav-bottom-beam sticky top-0 z-50 bg-background/90 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              aria-label="Back to home"
              onClick={() => navigate('/')}
              className="w-9 h-9 rounded-full"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <button type="button" onClick={() => navigate('/')} className="text-left">
              <BrandLogo size="md" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopySummary}
              className="rounded-full px-4 h-9 text-xs font-semibold gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              Copy Bio
            </Button>
            <Button
              size="sm"
              onClick={() => navigate('/find-parking')}
              className="rounded-full px-5 h-9 text-xs font-semibold"
            >
              Live Map
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-16 space-y-10">
        {/* Hero Company Profile Frame */}
        <section className="gsap-biz-reveal card-border-beam card-border-beam-slow relative rounded-[1.75rem] gradient-midnight-blue text-white overflow-hidden border border-blue-950/60 dark:border-white/15 p-6 sm:p-10 shadow-2xl">
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-25 pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
              backgroundSize: '44px 44px',
            }}
          />

          <div className="relative z-10 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-white/15 font-spec text-[11px] uppercase tracking-[0.14em] text-blue-200">
              <span>COMPANY PROFILE // URBAN MOBILITY &amp; PARKING OS</span>
              <span className="text-emerald-300 font-semibold">OPERATIONAL · 24/7 AUTOMATED</span>
            </div>

            <div className="grid lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <Badge className="bg-white/15 text-white border border-white/20 text-[11px] font-bold">
                  Smart Park Solutions
                </Badge>
                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">
                  Digital infrastructure for{' '}
                  <span className="font-editorial italic font-semibold text-[#F59E0B]">
                    frictionless city parking
                  </span>
                </h1>
                <p className="text-sm sm:text-base text-blue-100/85 leading-relaxed max-w-2xl">
                  Smart Park unifies real-time parking bay discovery, AI route and vehicle-slot
                  matching, contactless QR/OTP gate access, peer-to-peer space rentals, and
                  enterprise valet operations across Bengaluru and Pune.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <Button
                    onClick={() => navigate('/find-parking')}
                    className="rounded-full bg-white text-[#0b2447] hover:bg-slate-100 font-bold text-xs px-5 h-10"
                  >
                    Explore Live Platform
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => navigate('/rental-parking/host/create')}
                    className="rounded-full bg-white/10 hover:bg-white/20 text-white hover:text-white border border-white/20 font-semibold text-xs px-5 h-10"
                  >
                    Partner / List Parking Space
                  </Button>
                </div>
              </div>

              <div className="lg:col-span-5 grid grid-cols-2 gap-3 bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-5">
                <div className="space-y-1">
                  <p className="font-spec text-[10px] uppercase tracking-wider text-blue-200">
                    Active Hubs
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold">300+</p>
                  <p className="text-[11px] text-blue-100/75">Bengaluru &amp; Pune nodes</p>
                </div>
                <div className="space-y-1">
                  <p className="font-spec text-[10px] uppercase tracking-wider text-blue-200">
                    Telemetry
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold">99%</p>
                  <p className="text-[11px] text-blue-100/75">Real-time slot accuracy</p>
                </div>
                <div className="space-y-1 pt-2 border-t border-white/10">
                  <p className="font-spec text-[10px] uppercase tracking-wider text-blue-200">
                    Gate Entry
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold">&lt;15s</p>
                  <p className="text-[11px] text-blue-100/75">Contactless QR + OTP</p>
                </div>
                <div className="space-y-1 pt-2 border-t border-white/10">
                  <p className="font-spec text-[10px] uppercase tracking-wider text-blue-200">
                    Ecosystem
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold">4 Apps</p>
                  <p className="text-[11px] text-blue-100/75">Driver, Host, Valet, Admin</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core Product Pillars */}
        <section className="gsap-biz-reveal space-y-4">
          <div>
            <p className="font-spec text-[11px] uppercase tracking-[0.14em] text-primary font-semibold">
              01 // CORE OFFERINGS &amp; REVENUE MODEL
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground mt-1">
              Built for commuters, property hosts, and commercial operators
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {[
              {
                icon: Sparkles,
                tag: 'B2C MOBILITY',
                title: 'AI Discovery & Instant Booking',
                desc: 'Live satellite, street, and dark maps rank nearby hubs by distance, price, and vehicle dimensions (Bike, Car, SUV/Van) with turn-by-turn routing.',
                points: [
                  'Instant booking with real QR & OTP permits',
                  'Multi-mode checkout: UPI, Card, Wallet, Cash',
                  '360° gate previews & indoor floor status',
                ],
              },
              {
                icon: Building2,
                tag: 'P2P MARKETPLACE',
                title: 'Private Driveway & Event Rentals',
                desc: 'Homeowners, apartments, and commercial lots monetize idle bays on an hourly, match-day event, or monthly subscription basis.',
                points: [
                  'Self-serve space onboarding in 5 minutes',
                  'Verified host dashboard & automated payouts',
                  'High-demand coverage near IT parks & stadiums',
                ],
              },
              {
                icon: ShieldCheck,
                tag: 'B2B SAAS + VALET',
                title: 'Operator Telemetry & Valet Pro',
                desc: 'Malls, airports, and offices run contactless ANPR gate scanning, live occupancy heatmaps, dynamic surge rules, and elite valet dispatch.',
                points: [
                  'Dedicated Super Admin & Client revenue consoles',
                  'Live Valet Pro app for key handover & retrieval',
                  'Automated digital billing & audit logs',
                ],
              },
            ].map((item, idx) => (
              <Card
                key={item.title}
                className={`card-border-beam card-border-beam-delay-${idx + 1} p-6 rounded-3xl bg-card border border-border flex flex-col justify-between gap-5`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                      <item.icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="font-spec text-[10px] font-bold uppercase tracking-wider text-primary">
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-foreground">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <ul className="space-y-2 pt-3 border-t border-border text-xs text-foreground/90">
                  {item.points.map((pt) => (
                    <li key={pt} className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </section>

        {/* Official Directory & Business Fact Sheet */}
        <section className="gsap-biz-reveal grid lg:grid-cols-12 gap-6 items-start">
          <Card className="lg:col-span-7 card-border-beam p-6 sm:p-7 rounded-3xl bg-card border border-border space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="font-spec text-[10px] uppercase tracking-[0.14em] text-primary font-semibold">
                  02 // OFFICIAL BUSINESS FACT SHEET
                </p>
                <h2 className="text-xl font-extrabold text-foreground mt-1">
                  Company &amp; Directory Details
                </h2>
              </div>
              <Badge variant="secondary" className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-0">
                Verified Profile
              </Badge>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-2xl bg-muted/60 border border-border space-y-1">
                <p className="text-muted-foreground font-semibold flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                  Business Name
                </p>
                <p className="font-bold text-foreground text-sm">Smart Park</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-muted/60 border border-border space-y-1">
                <p className="text-muted-foreground font-semibold flex items-center gap-1.5">
                  <Car className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                  Industry Category
                </p>
                <p className="font-bold text-foreground text-sm">Smart Mobility &amp; Parking SaaS</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-muted/60 border border-border space-y-1">
                <p className="text-muted-foreground font-semibold flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                  Service Coverage
                </p>
                <p className="font-bold text-foreground text-sm">Bengaluru &amp; Pune, India</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-muted/60 border border-border space-y-1">
                <p className="text-muted-foreground font-semibold flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                  Operating Hours
                </p>
                <p className="font-bold text-foreground text-sm">Open 24/7 (Automated QR Access)</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-muted/60 border border-border space-y-1">
                <p className="text-muted-foreground font-semibold flex items-center gap-1.5">
                  <Wallet className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                  Starting Pricing
                </p>
                <p className="font-bold text-foreground text-sm">₹20/hr • Hourly, Event &amp; Monthly</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-muted/60 border border-border space-y-1">
                <p className="text-muted-foreground font-semibold flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                  Official Platform
                </p>
                <a
                  href="https://smart-par-k.vercel.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-primary text-sm hover:underline block truncate"
                >
                  smart-par-k.vercel.app
                </a>
              </div>
            </div>
          </Card>

          {/* Target Partner Segments */}
          <Card className="lg:col-span-5 card-border-beam card-border-beam-delay-2 p-6 sm:p-7 rounded-3xl bg-card border border-border space-y-4">
            <div>
              <p className="font-spec text-[10px] uppercase tracking-[0.14em] text-primary font-semibold">
                03 // WHO WE PARTNER WITH
              </p>
              <h2 className="text-xl font-extrabold text-foreground mt-1">
                Partner Portals
              </h2>
            </div>

            <div className="space-y-3 text-xs">
              {[
                {
                  icon: Users,
                  title: 'Property & Driveway Owners',
                  desc: 'Turn vacant residential or office slots into recurring monthly revenue.',
                  cta: 'Host Portal',
                  path: '/rental-parking/auth',
                },
                {
                  icon: QrCode,
                  title: 'Malls, Airports & Tech Parks',
                  desc: 'Deploy contactless QR/ANPR gates and live multi-floor telemetry.',
                  cta: 'Operator Login',
                  path: '/admin/login',
                },
                {
                  icon: Zap,
                  title: 'Valet & Fleet Teams',
                  desc: 'Coordinate lobby pickups, slot assignment, and fast key handovers.',
                  cta: 'Valet Pro',
                  path: '/driver/auth',
                },
              ].map((partner) => (
                <div
                  key={partner.title}
                  className="p-3.5 rounded-2xl bg-muted/50 border border-border flex items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <partner.icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-foreground truncate">{partner.title}</p>
                      <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">
                        {partner.desc}
                      </p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate(partner.path)}
                    className="h-8 px-3 rounded-xl text-[11px] font-bold shrink-0"
                  >
                    {partner.cta}
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        </section>
      </main>
    </div>
  );
}
