import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Building, Home, Car, Calendar, ShieldCheck, Zap, Sparkles, MapPin, 
  TrendingUp, CheckCircle, ArrowRight, DollarSign, Award, Users, Globe, Lock, Clock, Music, Briefcase, ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { INITIAL_RENTAL_LISTINGS } from '@/data/rentalData';

export default function RentalLanding() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 overflow-x-hidden selection:bg-primary selection:text-white pb-20">
      {/* Navigation Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200 shadow-sm">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <div 
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => navigate('/home')}
          >
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white font-black shadow-md group-hover:rotate-12 transition-transform">
              SP
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black tracking-tight text-slate-900">
                  Smart Park
                </span>
                <Badge className="bg-indigo-50 text-indigo-700 border-indigo-200 text-[10px] uppercase font-bold tracking-widest">
                  Rental Marketplace
                </Badge>
              </div>
              <p className="text-[10px] text-slate-500 font-medium">Turn Empty Parking Into Opportunity</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              onClick={() => navigate('/rental-parking/search')}
              className="text-slate-600 hover:text-slate-900 text-xs font-bold"
            >
              Explore Parking Spaces
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate('/rental-parking/auth')}
              className="border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-xl"
            >
              Host Portal Login
            </Button>
            <Button 
              onClick={() => navigate('/rental-parking/host/create')}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md"
            >
              <Home className="w-4 h-4 mr-2" /> List My Space
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-16 pb-24 px-6 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-indigo-500/10 rounded-full blur-[140px] pointer-events-none" />

        <div className="container mx-auto max-w-5xl text-center relative z-10 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-700 shadow-sm"
          >
            <Sparkles className="w-4 h-4 text-emerald-600 animate-pulse" />
            <span>The Airbnb for Parking Spaces — Park Smart. Earn Smart.</span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-6xl font-black text-slate-900 leading-tight tracking-tight max-w-4xl mx-auto"
          >
            Monetize Unused Parking or Rent Spaces Near You.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto font-medium"
          >
            Smart Park connects property owners, businesses, and homeowners with drivers needing reliable short-term, monthly, or event parking.
          </motion.p>

          {/* Primary Dual CTA Action Cards */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto pt-6"
          >
            {/* CTA Card 1: List My Parking */}
            <div 
              onClick={() => navigate('/rental-parking/host/create')}
              className="group relative bg-white border border-slate-200 hover:border-emerald-500 p-8 rounded-3xl text-left cursor-pointer transition-all duration-300 shadow-sm hover:shadow-xl hover:-translate-y-1"
            >
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mb-6 group-hover:scale-110 transition-transform">
                <Home className="w-7 h-7" />
              </div>
              <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] font-bold uppercase tracking-widest mb-2">
                For Parking Hosts
              </Badge>
              <h3 className="text-2xl font-black text-slate-900 group-hover:text-emerald-600 transition-colors">
                🏠 List My Parking
              </h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed font-medium">
                Rent your empty driveway, basement, garage, or office lot. Set availability, pricing, and earn up to ₹25,000/month.
              </p>
              <div className="mt-6 inline-flex items-center text-xs font-bold text-emerald-600 group-hover:translate-x-1 transition-transform">
                Start Listing Space <ArrowRight className="w-4 h-4 ml-1.5" />
              </div>
            </div>

            {/* CTA Card 2: Find Rental Parking */}
            <div 
              onClick={() => navigate('/rental-parking/search')}
              className="group relative bg-white border border-slate-200 hover:border-indigo-500 p-8 rounded-3xl text-left cursor-pointer transition-all duration-300 shadow-sm hover:shadow-xl hover:-translate-y-1"
            >
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600 mb-6 group-hover:scale-110 transition-transform">
                <Car className="w-7 h-7" />
              </div>
              <Badge className="bg-indigo-50 text-indigo-700 border-indigo-200 text-[10px] font-bold uppercase tracking-widest mb-2">
                For Drivers & Commuters
              </Badge>
              <h3 className="text-2xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors">
                🚗 Find Rental Parking
              </h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed font-medium">
                Discover verified parking spaces near work, airport, or events. Book hourly, daily, or monthly with instant Digital Pass.
              </p>
              <div className="mt-6 inline-flex items-center text-xs font-bold text-indigo-600 group-hover:translate-x-1 transition-transform">
                Explore Marketplace <ArrowRight className="w-4 h-4 ml-1.5" />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Live Marketplace Statistics Banner */}
      <section className="container mx-auto px-6 max-w-5xl">
        <Card className="bg-white border border-slate-200 p-6 rounded-3xl grid grid-cols-2 md:grid-cols-4 gap-6 text-center shadow-sm">
          <div>
            <p className="text-2xl sm:text-3xl font-black text-slate-900">1,480+</p>
            <p className="text-xs text-slate-500 font-medium mt-1">Active Rental Listings</p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-emerald-600">₹4.2M+</p>
            <p className="text-xs text-slate-500 font-medium mt-1">Host Payouts Delivered</p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-indigo-600">99.4%</p>
            <p className="text-xs text-slate-500 font-medium mt-1">Verified Host Rating</p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-amber-600">4 Cities</p>
            <p className="text-xs text-slate-500 font-medium mt-1">Bengaluru, Pune, Mumbai, Delhi</p>
          </div>
        </Card>
      </section>

      {/* Marketplace Use Cases / Hubs */}
      <section className="container mx-auto px-6 max-w-5xl pt-20">
        <div className="text-center space-y-3 mb-12">
          <Badge className="bg-indigo-50 text-indigo-700 border-indigo-200 text-[10px] uppercase font-bold tracking-widest">
            Specialized Rental Categories
          </Badge>
          <h2 className="text-3xl font-black text-slate-900">Tailored Parking for Every Need</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Event Parking Box */}
          <Card 
            onClick={() => navigate('/rental-parking/events')}
            className="p-8 rounded-3xl bg-white border border-slate-200 hover:border-purple-400 cursor-pointer transition-all duration-300 group shadow-sm hover:shadow-md"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <Music className="w-6 h-6" />
              </div>
              <Badge className="bg-purple-50 text-purple-700 border-purple-200 text-[10px] font-bold">
                Concerts & Sports
              </Badge>
            </div>
            <h3 className="text-xl font-bold text-slate-900 group-hover:text-purple-600 transition-colors">
              🎵 Event Parking Marketplace
            </h3>
            <p className="text-xs text-slate-600 mt-2 font-medium">
              Near stadiums, concert arenas, and festivals. Landowners list temporary event parking for high-demand event dates.
            </p>
          </Card>

          {/* Monthly Parking Box */}
          <Card 
            onClick={() => navigate('/rental-parking/monthly')}
            className="p-8 rounded-3xl bg-white border border-slate-200 hover:border-emerald-400 cursor-pointer transition-all duration-300 group shadow-sm hover:shadow-md"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Briefcase className="w-6 h-6" />
              </div>
              <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] font-bold">
                Save up to 25%
              </Badge>
            </div>
            <h3 className="text-xl font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">
              🏢 Monthly Parking Subscriptions
            </h3>
            <p className="text-xs text-slate-600 mt-2 font-medium">
              1, 3, 6, or 12-month long-term rentals near tech parks, offices, metro stations, and residential complexes.
            </p>
          </Card>
        </div>
      </section>

      {/* Featured Rental Spaces */}
      <section className="container mx-auto px-6 max-w-5xl pt-24">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-black text-slate-900">Featured Available Rental Spaces</h2>
            <p className="text-xs text-slate-500 font-medium">Top-rated verified parking spots ready for instant reservation.</p>
          </div>
          <Button 
            variant="outline" 
            onClick={() => navigate('/rental-parking/search')}
            className="border-slate-200 bg-white text-xs font-bold text-slate-700"
          >
            View All Listings <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {INITIAL_RENTAL_LISTINGS.slice(0, 2).map((item) => (
            <Card 
              key={item.id}
              onClick={() => navigate(`/rental-parking/listing/${item.id}`)}
              className="bg-white border border-slate-200 rounded-3xl overflow-hidden hover:border-indigo-400 transition-all cursor-pointer group shadow-sm hover:shadow-lg"
            >
              <div className="relative h-48 overflow-hidden">
                <img 
                  src={item.images[0]} 
                  alt={item.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                />
                <div className="absolute top-3 left-3 flex gap-2">
                  <Badge className="bg-emerald-600 text-white font-black text-[10px] uppercase">
                    Verified Host
                  </Badge>
                  {item.isSmartParkRecommended && (
                    <Badge className="bg-indigo-600 text-white font-black text-[10px] uppercase">
                      Smart Park Recommended
                    </Badge>
                  )}
                </div>
                <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-md px-3 py-1 rounded-xl text-slate-900 font-black text-sm border border-slate-200 shadow-md">
                  ₹{item.pricing.hourlyRate}/hr
                </div>
              </div>

              <div className="p-5 space-y-3">
                <h3 className="text-base font-black text-slate-900 group-hover:text-indigo-600 transition-colors">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-600 line-clamp-2 font-medium">{item.description}</p>
                <div className="flex items-center justify-between text-xs text-slate-600 pt-2 border-t border-slate-100 font-medium">
                  <span className="flex items-center gap-1 text-amber-600 font-bold">
                    ⭐ {item.host.rating} ({item.host.reviewsCount} reviews)
                  </span>
                  <span className="text-slate-500 font-bold">{item.city}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
