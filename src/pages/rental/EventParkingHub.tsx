import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Music, Trophy, Ticket, MapPin, Calendar, ArrowRight, ShieldCheck, Zap, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { INITIAL_RENTAL_LISTINGS } from '@/data/rentalData';

export default function EventParkingHub() {
  const navigate = useNavigate();

  const eventListings = INITIAL_RENTAL_LISTINGS.filter(item => item.isEventParking || item.pricing.eventFlatRate);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 selection:bg-primary selection:text-white pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200 shadow-sm">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/rental-parking')}>
            <div className="w-10 h-10 rounded-2xl bg-purple-600 flex items-center justify-center text-white font-black shadow-md">
              <Music className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-black text-slate-900">Event Parking Marketplace</span>
              <p className="text-[10px] text-slate-500 font-medium">Concerts • Stadiums • Festivals</p>
            </div>
          </div>

          <Button
            variant="outline"
            onClick={() => navigate('/rental-parking/search')}
            className="border-slate-200 bg-white text-xs font-bold text-slate-700"
          >
            All Rental Spaces
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-6 max-w-5xl pt-10 space-y-10">
        {/* Banner */}
        <Card className="p-8 rounded-3xl bg-white border border-slate-200 space-y-4 shadow-sm">
          <Badge className="bg-purple-50 text-purple-700 border-purple-200 text-xs font-bold uppercase">
            Special Event Guarantee
          </Badge>
          <h1 className="text-3xl font-black text-slate-900">Reserve Parking Near Concerts & Stadiums</h1>
          <p className="text-xs text-slate-600 max-w-2xl font-medium">
            Nearby property owners list temporary event parking spaces for major concerts, cricket matches, and festivals. Guaranteed space within walking distance of the venue.
          </p>
        </Card>

        {/* Featured Events Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {eventListings.map((item) => (
            <Card
              key={item.id}
              onClick={() => navigate(`/rental-parking/listing/${item.id}`)}
              className="bg-white border border-slate-200 rounded-3xl overflow-hidden hover:border-purple-400 transition-all cursor-pointer group shadow-sm hover:shadow-md"
            >
              <div className="relative h-48 overflow-hidden">
                <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute top-3 left-3 bg-purple-600 text-white text-[10px] font-black px-2.5 py-1 rounded-xl">
                  {item.eventName || 'Concert Parking'}
                </div>
                <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-md px-3 py-1 rounded-xl text-slate-900 font-black text-sm border border-slate-200 shadow-sm">
                  Flat ₹{item.pricing.eventFlatRate || 300}/event
                </div>
              </div>

              <div className="p-5 space-y-3">
                <h3 className="text-base font-black text-slate-900 group-hover:text-purple-600 transition-colors">
                  {item.title}
                </h3>
                <p className="text-xs text-purple-700 font-bold flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {item.eventVenueDistanceMeters || 250}m walk to venue main gate
                </p>
                <p className="text-xs text-slate-500 font-medium">{item.address}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
