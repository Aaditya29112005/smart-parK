import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Search, MapPin, Filter, Car, Shield, Zap, Star, Globe, Eye, 
  Sparkles, CheckCircle2, ArrowRight, Layers, SlidersHorizontal, Compass 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { RentalVehicleType } from '@/types/rental';
import { BrandLogo } from '@/components/BrandLogo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useParking } from '@/contexts/ParkingContext';

export default function RentalSearch() {
  const navigate = useNavigate();
  const { rentalListings } = useParking();
  const [searchQuery, setSearchQuery] = useState('');
  const [cityFilter, setCityFilter] = useState<'All' | 'Bengaluru' | 'Pune'>('Bengaluru');
  const [selectedVehicle, setSelectedVehicle] = useState<RentalVehicleType | 'all'>('all');
  const [onlyEV, setOnlyEV] = useState(false);
  const [onlyVerified, setOnlyVerified] = useState(false);

  const filteredListings = rentalListings.filter(item => {
    if (cityFilter !== 'All' && item.city !== cityFilter) return false;
    if (selectedVehicle !== 'all' && !item.vehicleTypes.includes(selectedVehicle)) return false;
    if (onlyEV && !item.features.includes('ev_charging')) return false;
    if (onlyVerified && item.host.verificationStatus !== 'verified') return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return item.title.toLowerCase().includes(q) || 
             item.address.toLowerCase().includes(q) || 
             item.landmark.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-white flex flex-col h-screen overflow-hidden">
      {/* Top Search & Filter Navbar */}
      <header className="bg-card border-b border-border p-4 shrink-0 z-30 shadow-sm">
        <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/rental-parking')}>
            <BrandLogo size="md" showText={false} />
            <span className="text-base font-extrabold text-foreground tracking-tight hidden sm:inline">
              Rental Marketplace
            </span>
          </div>

          {/* Search Query Bar */}
          <div className="relative w-full max-w-xl">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search 'Parking near Bangalore Airport', 'Indiranagar', 'Phoenix Mall'..."
              className="pl-10 pr-4 h-11 bg-muted/40 border-border text-xs text-foreground placeholder:text-muted-foreground rounded-2xl"
            />
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button
              variant="outline"
              onClick={() => navigate('/rental-parking/host/create')}
              className="text-xs font-bold rounded-xl"
            >
              List Space
            </Button>
          </div>
        </div>

        {/* Secondary Filter Pills */}
        <div className="container mx-auto flex items-center gap-2 pt-3 overflow-x-auto text-xs">
          <div className="flex items-center gap-1 bg-muted p-1 rounded-xl border border-border">
            {['Bengaluru', 'Pune', 'All'].map(city => (
              <button
                key={city}
                onClick={() => setCityFilter(city as any)}
                className={`px-3 py-1 rounded-lg font-bold transition-all ${
                  cityFilter === city ? 'bg-primary text-white shadow-sm' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {city}
              </button>
            ))}
          </div>

          <button
            onClick={() => setOnlyEV(!onlyEV)}
            className={`px-3 py-1.5 rounded-xl border font-bold transition-all flex items-center gap-1.5 ${
              onlyEV ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/40' : 'bg-card border-border text-muted-foreground hover:text-foreground'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-amber-500" /> EV Charging Only
          </button>

          <button
            onClick={() => setOnlyVerified(!onlyVerified)}
            className={`px-3 py-1.5 rounded-xl border font-bold transition-all flex items-center gap-1.5 ${
              onlyVerified ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/40' : 'bg-card border-border text-muted-foreground hover:text-foreground'
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-emerald-500" /> Verified Hosts Only
          </button>
        </div>
      </header>

      {/* Main Split Layout: Cards on Left, Map on Right */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Side: Listing Cards Scrollable Column */}
        <div className="w-full lg:w-[540px] xl:w-[600px] border-r border-border overflow-y-auto p-4 space-y-4 shrink-0 bg-background">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-muted-foreground">
              Showing {filteredListings.length} Available Rental Spaces
            </span>
          </div>

          {filteredListings.map(item => (
            <Card
              key={item.id}
              onClick={() => navigate(`/rental-parking/listing/${item.id}`)}
              className="bg-card border border-border hover:border-primary/50 rounded-3xl overflow-hidden cursor-pointer transition-all duration-300 group shadow-sm hover:shadow-md"
            >
              <div className="relative h-44 overflow-hidden">
                <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                
                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <Badge className="bg-emerald-600 text-white text-[10px] font-bold">
                    Verified Host
                  </Badge>
                  {item.isSmartParkRecommended && (
                    <Badge className="bg-primary text-white text-[10px] font-bold flex items-center gap-1">
                      <Sparkles className="w-3 h-3" aria-hidden="true" /> Recommended
                    </Badge>
                  )}
                </div>

                <div className="absolute bottom-3 right-3 bg-card/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-border text-foreground font-black text-sm shadow-sm">
                  ₹{item.pricing.hourlyRate}<span className="text-[10px] text-muted-foreground font-medium">/hr</span>
                </div>
              </div>

              <div className="p-5 space-y-3">
                <h3 className="text-base font-black text-foreground group-hover:text-primary transition-colors leading-tight">
                  {item.title}
                </h3>

                <p className="text-xs text-muted-foreground font-medium truncate flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                  {item.address}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {item.features.slice(0, 3).map((feat, idx) => (
                    <span key={idx} className="bg-muted text-foreground/80 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-border">
                      {feat.replace('_', ' ')}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-border text-xs">
                  <div className="flex items-center gap-1 text-amber-500 font-bold">
                    ⭐ {item.host.rating} ({item.host.reviewsCount} reviews)
                  </div>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold text-[11px]">
                    Daily ₹{item.pricing.dailyRate} • Monthly ₹{item.pricing.monthlyRate}
                  </span>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Right Side: Interactive Map Simulation */}
        <div className="hidden lg:block flex-1 relative bg-muted overflow-hidden">
          <iframe
            title="Rental Parking Map View"
            src="https://maps.google.com/maps?q=12.9784,77.6408&t=m&z=13&ie=UTF8&iwloc=&output=embed"
            className="w-full h-full border-0"
            loading="lazy"
          />

          {/* Map Overlay Markers Box */}
          <div className="absolute top-4 left-4 z-20 bg-card/90 backdrop-blur-md p-3 rounded-2xl border border-border text-xs font-bold text-foreground shadow-md flex items-center gap-2">
            <Compass className="w-4 h-4 text-emerald-500 animate-pulse" />
            <span>Interactive GPS Rental Grid — {filteredListings.length} Pins</span>
          </div>
        </div>
      </div>
    </div>
  );
}
