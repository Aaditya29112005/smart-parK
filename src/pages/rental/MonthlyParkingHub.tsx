import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Calendar, CheckCircle2, ShieldCheck, MapPin, ArrowRight, Percent } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { INITIAL_RENTAL_LISTINGS } from '@/data/rentalData';

export default function MonthlyParkingHub() {
  const navigate = useNavigate();
  const [selectedTenure, setSelectedTenure] = useState<1 | 3 | 6 | 12>(1);

  const monthlyListings = INITIAL_RENTAL_LISTINGS.filter(item => item.isMonthlyEligible);
  const tenureDiscounts = { 1: 0, 3: 10, 6: 15, 12: 25 };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 selection:bg-primary selection:text-white pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200 shadow-sm">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/rental-parking')}>
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center text-white font-black shadow-md">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-black text-slate-900">Monthly Parking Subscriptions</span>
              <p className="text-[10px] text-slate-500 font-medium">Save up to 25% on Long-Term Passes</p>
            </div>
          </div>

          <Button
            variant="outline"
            onClick={() => navigate('/rental-parking/search')}
            className="border-slate-200 bg-white text-xs font-bold text-slate-700"
          >
            Explore All Spaces
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-6 max-w-5xl pt-10 space-y-10">
        {/* Banner */}
        <Card className="p-8 rounded-3xl bg-white border border-slate-200 space-y-4 shadow-sm">
          <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-xs font-bold uppercase">
            Commuter Preferred
          </Badge>
          <h1 className="text-3xl font-black text-slate-900">Long-Term Parking Near Work & Metro</h1>
          <p className="text-xs text-slate-600 max-w-2xl font-medium">
            Never worry about daily parking hunting. Secure a dedicated reserved bay near your office, college, or residence with automated monthly renewal.
          </p>

          {/* Tenure Selector */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {[
              { months: 1, discount: 'Standard' },
              { months: 3, discount: '10% OFF' },
              { months: 6, discount: '15% OFF' },
              { months: 12, discount: '25% OFF' }
            ].map(t => (
              <button
                key={t.months}
                onClick={() => setSelectedTenure(t.months as any)}
                className={`px-4 py-2 rounded-2xl text-xs font-bold border transition-all flex items-center gap-2 ${
                  selectedTenure === t.months
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>{t.months} Month{t.months > 1 ? 's' : ''}</span>
                <span className="text-[10px] opacity-80">({t.discount})</span>
              </button>
            ))}
          </div>
        </Card>

        {/* Listings Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {monthlyListings.map((item) => {
            const rawMonthly = item.pricing.monthlyRate;
            const discountPercent = tenureDiscounts[selectedTenure];
            const finalMonthly = Math.round(rawMonthly * (1 - discountPercent / 100));

            return (
              <Card
                key={item.id}
                onClick={() => navigate(`/rental-parking/listing/${item.id}`)}
                className="bg-white border border-slate-200 rounded-3xl overflow-hidden hover:border-emerald-400 transition-all cursor-pointer group shadow-sm hover:shadow-md p-5 space-y-4"
              >
                <div className="flex items-center gap-4">
                  <img src={item.images[0]} alt={item.title} className="w-24 h-24 rounded-2xl object-cover border border-slate-200" />
                  <div>
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 font-medium">{item.address}</p>
                    <div className="mt-2">
                      <span className="text-lg font-black text-emerald-600">₹{finalMonthly}</span>
                      <span className="text-xs text-slate-500 font-medium"> / month</span>
                      {discountPercent > 0 && (
                        <span className="ml-2 text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                          {discountPercent}% Saved
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500 font-medium">
                  <span>Reserved Slot Dedicated to You</span>
                  <span className="text-emerald-600 font-bold">Reserve Monthly Pass →</span>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
