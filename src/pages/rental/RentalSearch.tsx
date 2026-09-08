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
import { INITIAL_RENTAL_LISTINGS } from '@/data/rentalData';
import { RentalVehicleType } from '@/types/rental';

export default function RentalSearch() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('Indiranagar, Bengaluru');
  const [cityFilter, setCityFilter] = useState<'All' | 'Bengaluru' | 'Pune'>('Bengaluru');
  const [selectedVehicle, setSelectedVehicle] = useState<RentalVehicleType | 'all'>('all');
  const [onlyEV, setOnlyEV] = useState(false);
  const [onlyVerified, setOnlyVerified] = useState(false);

  const filteredListings = INITIAL_RENTAL_LISTINGS.filter(item => {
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
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 selection:bg-primary selection:text-white flex flex-col h-screen overflow-hidden">
      {/* Top Search & Filter Navbar */}
      <header className="bg-white border-b border-slate-200 p-4 shrink-0 z-30 shadow-sm">
        <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/rental-parking')}>
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black text-xs shadow-md">
              SP
            </div>
            <span className="text-base font-black text-slate-900 tracking-tight hidden sm:inline">
              Rental Marketplace
            </span>
          </div>

          {/* Search Query Bar */}
          <div className="relative w-full max-w-xl">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search 'Parking near Bangalore Airport', 'Indiranagar', 'Phoenix Mall'..."
              className="pl-10 pr-4 h-11 bg-slate-50 border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 rounded-2xl"
            />
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => navigate('/rental-parking/host/create')}
              className="border-slate-200 bg-white text-xs text-slate-700 hover:text-slate-900 font-bold rounded-xl"
            >
              List Space
            </Button>
          </div>
        </div>

        {/* Secondary Filter Pills */}
        <div className="container mx-auto flex items-center gap-2 pt-3 overflow-x-auto text-xs">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            {['Bengaluru', 'Pune', 'All'].map(city => (
              <button
                key={city}
                onClick={() => setCityFilter(city as any)}
                className={`px-3 py-1 rounded-lg font-bold transition-all ${
                  cityFilter === city ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {city}
              </button>
            ))}
          </div>

          <button
            onClick={() => setOnlyEV(!onlyEV)}
            className={`px-3 py-1.5 rounded-xl border font-bold transition-all flex items-center gap-1.5 ${
              onlyEV ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : 'bg-white border-slate-200 text-slate-600'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-amber-600" /> EV Charging Only
          </button>

          <button
            onClick={() => setOnlyVerified(!onlyVerified)}
            className={`px-3 py-1.5 rounded-xl border font-bold transition-all flex items-center gap-1.5 ${
              onlyVerified ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : 'bg-white border-slate-200 text-slate-600'
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-emerald-600" /> Verified Hosts Only
          </button>
        </div>
      </header>

      {/* Main Split Layout: Cards on Left, Map on Right */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Side: Listing Cards Scrollable Column */}
        <div className="w-full lg:w-[540px] xl:w-[600px] border-r border-slate-200 overflow-y-auto p-4 space-y-4 shrink-0 bg-[#f8fafc]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">
              Showing {filteredListings.length} Available Rental Spaces
            </span>
          </div>

          {filteredListings.map(item => (
            <Card
              key={item.id}
              onClick={() => navigate(`/rental-parking/listing/${item.id}`)}
              className="bg-white border border-slate-200 hover:border-indigo-300 rounded-3xl overflow-hidden cursor-pointer transition-all duration-300 group shadow-sm hover:shadow-md"
            >
              <div className="relative h-44 overflow-hidden">
                <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                
                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <Badge className="bg-emerald-600 text-white text-[10px] font-black">
                    🟢 Verified Host
                  </Badge>
                  {item.isSmartParkRecommended && (
                    <Badge className="bg-indigo-600 text-white text-[10px] font-black flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Smart Park Recommended
                    </Badge>
                  )}
                </div>

                <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-200 text-slate-900 font-black text-sm shadow-sm">
                  ₹{item.pricing.hourlyRate}<span className="text-[10px] text-slate-500 font-medium">/hr</span>
                </div>
              </div>

              <div className="p-5 space-y-3">
                <h3 className="text-base font-black text-slate-900 group-hover:text-indigo-600 transition-colors leading-tight">
                  {item.title}
                </h3>

                <p className="text-xs text-slate-600 font-medium truncate flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  {item.address}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {item.features.slice(0, 3).map((feat, idx) => (
                    <span key={idx} className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-slate-200">
                      {feat.replace('_', ' ')}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <div className="flex items-center gap-1 text-amber-600 font-bold">
                    ⭐ {item.host.rating} ({item.host.reviewsCount} reviews)
                  </div>
                  <span className="text-emerald-700 font-bold text-[11px]">
                    Daily ₹{item.pricing.dailyRate} • Monthly ₹{item.pricing.monthlyRate}
                  </span>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Right Side: Interactive Map Simulation */}
        <div className="hidden lg:block flex-1 relative bg-slate-100 overflow-hidden">
          <iframe
            title="Rental Parking Map View"
            src="https://maps.google.com/maps?q=12.9784,77.6408&t=m&z=13&ie=UTF8&iwloc=&output=embed"
            className="w-full h-full border-0"
            loading="lazy"
          />

          {/* Map Overlay Markers Box */}
          <div className="absolute top-4 left-4 z-20 bg-white/90 backdrop-blur-md p-3 rounded-2xl border border-slate-200 text-xs font-bold text-slate-900 shadow-md flex items-center gap-2">
            <Compass className="w-4 h-4 text-emerald-600 animate-pulse" />
            <span>Interactive GPS Rental Grid — {filteredListings.length} Pins</span>
          </div>
        </div>
      </div>
    </div>
  );
}
