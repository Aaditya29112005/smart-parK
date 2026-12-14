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
import { BrandLogo } from '@/components/BrandLogo';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useParking } from '@/contexts/ParkingContext';

export default function RentalLanding() {
  const navigate = useNavigate();
  const { user } = useParking();

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-primary selection:text-white pb-20">
      {/* Navigation Header */}
      <header className="sticky top-0 z-50 bg-background/90 backdrop-blur-lg border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div
            className="flex items-center gap-2.5 cursor-pointer"
            onClick={() => navigate(user ? '/home' : '/')}
          >
            <BrandLogo size="md" />
            <Badge className="hidden sm:inline-flex bg-primary/10 text-primary border-primary/20 text-[10px] uppercase font-bold tracking-wider">
              Rentals
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/rental-parking/search')}
              className="hidden sm:inline-flex text-muted-foreground hover:text-foreground text-xs font-semibold"
            >
              Browse Spaces
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/rental-parking/auth')}
              className="text-xs font-semibold rounded-xl"
            >
              Host Login
            </Button>
            <Button
              size="sm"
              onClick={() => navigate('/rental-parking/host/create')}
              className="bg-primary hover:bg-primary/90 text-white text-xs font-semibold rounded-xl shadow-sm"
            >
              <Home className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" /> List Space
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-16 pb-24 px-6 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-primary/10 rounded-full blur-[140px] pointer-events-none" />

        <div className="container mx-auto max-w-5xl text-center relative z-10 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-card border border-border text-xs font-bold text-foreground shadow-sm"
          >
            <Sparkles className="w-4 h-4 text-emerald-500" />
            <span>Peer-to-Peer Parking Spaces — Park Smart. Earn Smart.</span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-6xl font-black text-foreground leading-tight tracking-tight max-w-4xl mx-auto"
          >
            Monetize Unused Parking or Rent Spaces Near You.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto font-medium"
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
              className="group relative bg-card border border-border hover:border-emerald-500 p-8 rounded-3xl text-left cursor-pointer transition-all duration-300 shadow-sm hover:shadow-xl hover:-translate-y-1"
            >
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-6 group-hover:scale-110 transition-transform">
                <Home className="w-7 h-7" />
              </div>
              <Badge className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20 text-[10px] font-bold uppercase tracking-widest mb-2">
                For Parking Hosts
              </Badge>
              <h3 className="text-2xl font-black text-foreground group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                List My Parking
              </h3>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                Rent your empty driveway, basement, garage, or office lot. Set availability, pricing, and earn up to ₹25,000/month.
              </p>
              <div className="mt-6 inline-flex items-center text-xs font-bold text-emerald-600 dark:text-emerald-400 group-hover:translate-x-1 transition-transform">
                Start Listing Space <ArrowRight className="w-4 h-4 ml-1.5" />
              </div>
            </div>

            {/* CTA Card 2: Find Rental Parking */}
            <div 
              onClick={() => navigate('/rental-parking/search')}
              className="group relative bg-card border border-border hover:border-primary p-8 rounded-3xl text-left cursor-pointer transition-all duration-300 shadow-sm hover:shadow-xl hover:-translate-y-1"
            >
              <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
                <Car className="w-7 h-7" />
              </div>
              <Badge className="bg-primary/10 text-primary border-primary/20 text-[10px] font-bold uppercase tracking-widest mb-2">
                For Drivers & Commuters
              </Badge>
              <h3 className="text-2xl font-black text-foreground group-hover:text-primary transition-colors">
                Find Rental Parking
              </h3>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                Discover verified parking spaces near work, airport, or events. Book hourly, daily, or monthly with instant Digital Pass.
              </p>
              <div className="mt-6 inline-flex items-center text-xs font-bold text-primary group-hover:translate-x-1 transition-transform">
                Explore Marketplace <ArrowRight className="w-4 h-4 ml-1.5" />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Live Marketplace Statistics Banner */}
      <section className="container mx-auto px-6 max-w-5xl">
        <Card className="bg-card border border-border p-6 rounded-3xl grid grid-cols-2 md:grid-cols-4 gap-6 text-center shadow-sm">
          <div>
            <p className="text-2xl sm:text-3xl font-black text-foreground">1,480+</p>
            <p className="text-xs text-muted-foreground font-medium mt-1">Active Rental Listings</p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">₹4.2M+</p>
            <p className="text-xs text-muted-foreground font-medium mt-1">Host Payouts Delivered</p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-primary">99.4%</p>
            <p className="text-xs text-muted-foreground font-medium mt-1">Verified Host Rating</p>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-amber-500">4 Cities</p>
            <p className="text-xs text-muted-foreground font-medium mt-1">Bengaluru, Pune, Mumbai, Delhi</p>
          </div>
        </Card>
      </section>

      {/* Marketplace Use Cases / Hubs */}
      <section className="container mx-auto px-6 max-w-5xl pt-20">
        <div className="text-center space-y-3 mb-12">
          <Badge className="bg-primary/10 text-primary border-primary/20 text-[10px] uppercase font-bold tracking-widest">
            Specialized Rental Categories
          </Badge>
          <h2 className="text-3xl font-black text-foreground">Tailored Parking for Every Need</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Event Parking Box */}
          <Card 
            onClick={() => navigate('/rental-parking/events')}
            className="p-8 rounded-3xl bg-card border border-border hover:border-purple-400 cursor-pointer transition-all duration-300 group shadow-sm hover:shadow-md"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                <Music className="w-6 h-6" />
              </div>
              <Badge className="bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20 text-[10px] font-bold">
                Concerts & Sports
              </Badge>
            </div>
            <h3 className="text-xl font-bold text-foreground group-hover:text-purple-500 transition-colors">
              Event Parking Marketplace
            </h3>
            <p className="text-sm text-muted-foreground mt-2">
              Near stadiums, concert arenas, and festivals. Landowners list temporary event parking for high-demand event dates.
            </p>
          </Card>

          {/* Monthly Parking Box */}
          <Card 
            onClick={() => navigate('/rental-parking/monthly')}
            className="p-8 rounded-3xl bg-card border border-border hover:border-emerald-400 cursor-pointer transition-all duration-300 group shadow-sm hover:shadow-md"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Briefcase className="w-6 h-6" />
              </div>
              <Badge className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20 text-[10px] font-bold">
                Save up to 25%
              </Badge>
            </div>
            <h3 className="text-xl font-bold text-foreground group-hover:text-emerald-500 transition-colors">
              Monthly Parking Subscriptions
            </h3>
            <p className="text-sm text-muted-foreground mt-2">
              1, 3, 6, or 12-month long-term rentals near tech parks, offices, metro stations, and residential complexes.
            </p>
          </Card>
        </div>
      </section>

      {/* Featured Rental Spaces */}
      <section className="container mx-auto px-6 max-w-5xl pt-24">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-black text-foreground">Featured Available Rental Spaces</h2>
            <p className="text-xs text-muted-foreground font-medium">Top-rated verified parking spots ready for instant reservation.</p>
          </div>
          <Button 
            variant="outline" 
            onClick={() => navigate('/rental-parking/search')}
            className="text-xs font-bold"
          >
            View All Listings <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {INITIAL_RENTAL_LISTINGS.slice(0, 2).map((item) => (
            <Card 
              key={item.id}
              onClick={() => navigate(`/rental-parking/listing/${item.id}`)}
              className="bg-card border border-border rounded-3xl overflow-hidden hover:border-primary cursor-pointer group shadow-sm hover:shadow-lg"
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
                    <Badge className="bg-primary text-white font-black text-[10px] uppercase">
                      Smart Park Recommended
                    </Badge>
                  )}
                </div>
                <div className="absolute bottom-3 right-3 bg-card/90 backdrop-blur-md px-3 py-1 rounded-xl text-foreground font-black text-sm border border-border shadow-md">
                  ₹{item.pricing.hourlyRate}/hr
                </div>
              </div>

              <div className="p-5 space-y-3">
                <h3 className="text-base font-black text-foreground group-hover:text-primary transition-colors">
                  {item.title}
                </h3>
                <p className="text-xs text-muted-foreground line-clamp-2 font-medium">{item.description}</p>
                <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border font-medium">
                  <span className="flex items-center gap-1 text-amber-500 font-bold">
                    ⭐ {item.host.rating} ({item.host.reviewsCount} reviews)
                  </span>
                  <span className="font-bold">{item.city}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
