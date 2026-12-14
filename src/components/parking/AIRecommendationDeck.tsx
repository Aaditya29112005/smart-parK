import { useRef } from 'react';
import { Sparkles, Navigation, Star, MapPin, Car, Bike, Truck, ExternalLink, CheckCircle2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AIRecommendation } from '@/lib/aiRecommendation';
import { VehicleType } from '@/types/parking';
import { cn } from '@/lib/utils';
import { gsap, useGSAP } from '@/lib/gsapSetup';

const FALLBACK_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'%3E%3Crect width='200' height='200' fill='%23EDF2FA'/%3E%3Ccircle cx='100' cy='100' r='44' fill='%231668FF' opacity='0.14'/%3E%3Ctext x='100' y='115' font-family='sans-serif' font-size='44' font-weight='800' text-anchor='middle' fill='%231668FF'%3EP%3C/text%3E%3C/svg%3E";

interface AIRecommendationDeckProps {
  recommendations: AIRecommendation[];
  selectedVehicleType: VehicleType;
  onVehicleTypeChange: (type: VehicleType) => void;
  selectedLocationId: string | null;
  onSelectRoute: (rec: AIRecommendation) => void;
  onBookBestSlot: (rec: AIRecommendation) => void;
  compact?: boolean;
}

const VEHICLE_OPTIONS: { id: VehicleType; label: string; icon: typeof Car }[] = [
  { id: 'car', label: 'Car', icon: Car },
  { id: 'bike', label: 'Bike', icon: Bike },
  { id: 'truck', label: 'SUV/Van', icon: Truck },
];

export function AIRecommendationDeck({
  recommendations,
  selectedVehicleType,
  onVehicleTypeChange,
  selectedLocationId,
  onSelectRoute,
  onBookBestSlot,
  compact = false,
}: AIRecommendationDeckProps) {
  const deckRef = useRef<HTMLDivElement>(null);
  const topLocationId = recommendations[0]?.location.id ?? '';

  useGSAP(
    () => {
      if (recommendations.length === 0) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '.gsap-deck-card',
          { y: 10, opacity: 0.45 },
          {
            y: 0,
            opacity: 1,
            duration: 0.4,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      });
      return () => mm.revert();
    },
    { scope: deckRef, dependencies: [selectedVehicleType, topLocationId] }
  );

  if (recommendations.length === 0) return null;

  const topPick = recommendations[0];
  const runnerUps = recommendations.slice(1, 3);

  return (
    <div ref={deckRef} className="space-y-3">
      {/* Section Header + Vehicle Selector */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <div className="w-6 h-6 rounded-lg bg-primary/15 text-primary flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          </div>
          <span className="text-xs font-extrabold tracking-tight text-foreground">
            AI Picks Like Airbnb
          </span>
        </div>

        <div className="inline-flex items-center p-0.5 rounded-lg bg-muted border border-border">
          {VEHICLE_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = selectedVehicleType === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onVehicleTypeChange(opt.id)}
                className={cn(
                  'px-2 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 transition-all',
                  active
                    ? 'bg-card text-foreground shadow-sm border border-border'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <Icon className="w-3 h-3 text-primary" aria-hidden="true" />
                {!compact && <span>{opt.label}</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Airbnb-Style Hero Pick Card */}
      <Card
        onClick={() => onSelectRoute(topPick)}
        className={cn(
          'gsap-deck-card card-border-beam overflow-hidden rounded-2xl border transition-all cursor-pointer group hover:shadow-card-hover bg-card',
          selectedLocationId === topPick.location.id
            ? 'border-primary ring-1 ring-primary/30'
            : 'border-border'
        )}
      >
        {/* Full-bleed Photo Header */}
        <div className="relative h-32 w-full bg-muted overflow-hidden">
          <img
            src={topPick.location.image || FALLBACK_IMAGE}
            alt={topPick.location.name}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = FALLBACK_IMAGE;
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

          {/* Floating Airbnb-style Top Pills */}
          <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
            <span className="px-2.5 py-1 rounded-full bg-white text-slate-900 text-[10px] font-extrabold shadow-md inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-[#1668FF]" aria-hidden="true" />
              {topPick.badge}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-slate-900/85 backdrop-blur-md text-white text-[10px] font-bold border border-white/15">
              {topPick.matchScore}% Match
            </span>
          </div>

          {/* Bottom Image Meta */}
          <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between text-white">
            <div className="min-w-0">
              <h3 className="font-extrabold text-sm leading-tight truncate">{topPick.location.name}</h3>
              <p className="text-[11px] text-white/80 truncate flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                {topPick.location.address}
              </p>
            </div>
            <div className="flex items-center gap-1 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" aria-hidden="true" />
              {topPick.location.rating.toFixed(1)}
            </div>
          </div>
        </div>

        {/* Body: Route + Best Slot + Quick Actions */}
        <div className="p-3.5 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-foreground inline-flex items-center gap-1.5">
              <Navigation className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              {topPick.route.routeKm} km • {topPick.route.etaMinutes} min drive
            </span>
            <span className="font-extrabold text-primary">
              ₹{topPick.location.pricing.hourly}
              <span className="text-[10px] font-medium text-muted-foreground">/hr</span>
            </span>
          </div>

          <p className="text-[11px] text-muted-foreground leading-snug">{topPick.reason}</p>

          {topPick.bestSlot && (
            <div className="p-2.5 rounded-xl bg-primary/[0.07] border border-primary/20 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-primary flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                  Best Slot: {topPick.bestSlot.slot.name}
                </p>
                <p className="text-[11px] text-foreground font-medium truncate mt-0.5">
                  {topPick.bestSlot.reason}
                </p>
              </div>
              <Badge className="bg-primary text-primary-foreground text-[10px] font-extrabold shrink-0">
                {topPick.bestSlot.badges[0] || 'Optimal'}
              </Badge>
            </div>
          )}

          <div className="flex gap-2 pt-0.5" onClick={(e) => e.stopPropagation()}>
            <Button
              type="button"
              size="sm"
              variant="outline"
              asChild
              className="flex-1 h-9 rounded-xl text-xs font-semibold gap-1.5"
            >
              <a
                href={topPick.route.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onSelectRoute(topPick)}
              >
                <Navigation className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                Best Route
                <ExternalLink className="w-3 h-3 opacity-60" aria-hidden="true" />
              </a>
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => onBookBestSlot(topPick)}
              className="flex-[1.35] h-9 rounded-xl text-xs font-bold"
            >
              Book {topPick.bestSlot ? `Slot ${topPick.bestSlot.slot.name}` : 'Now'}
            </Button>
          </div>
        </div>
      </Card>

      {/* Runner-Up Airbnb-Style Horizontal Strip */}
      {runnerUps.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          {runnerUps.map((rec, idx) => (
            <Card
              key={rec.location.id}
              onClick={() => onSelectRoute(rec)}
              className={cn(
                `gsap-deck-card card-border-beam card-border-beam-delay-${idx + 1} overflow-hidden p-2.5 rounded-xl border cursor-pointer transition-all hover:shadow-sm bg-card space-y-1.5`,
                selectedLocationId === rec.location.id
                  ? 'border-primary ring-1 ring-primary/30'
                  : 'border-border'
              )}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-[10px] font-bold text-primary truncate">{rec.badge}</span>
                <span className="text-[10px] font-bold text-muted-foreground shrink-0">★ {rec.location.rating.toFixed(1)}</span>
              </div>
              <p className="text-xs font-bold text-foreground truncate">{rec.location.name}</p>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-muted-foreground">{rec.route.etaMinutes}m • {rec.route.routeKm}km</span>
                <span className="font-extrabold text-foreground">₹{rec.location.pricing.hourly}/hr</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
