import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Home, Plus, DollarSign, TrendingUp, Calendar, CheckCircle, Clock, 
  ShieldCheck, AlertCircle, Award, Settings, Download, UserCheck, Lock, Star, ChevronRight, RefreshCw, Layers
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { INITIAL_HOST_EARNINGS } from '@/data/rentalData';
import { useParking } from '@/contexts/ParkingContext';
import { useToast } from '@/hooks/use-toast';

export default function RentalHostDashboard() {
  const navigate = useNavigate();
  const { user, rentalListings, rentalBookings } = useParking();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'overview' | 'listings' | 'bookings' | 'earnings' | 'verification' | 'subscriptions'>('overview');
  const [earnings, setEarnings] = useState(INITIAL_HOST_EARNINGS);
  const [currentPlan, setCurrentPlan] = useState('Pro');

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 selection:bg-primary selection:text-white pb-20">
      {/* Top Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200 shadow-sm">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/rental-parking')}>
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white font-black shadow-md">
              HD
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black text-slate-900 tracking-tight">Parking Host Console</span>
                <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] uppercase font-bold">
                  🟢 Verified Host
                </Badge>
              </div>
              <p className="text-xs text-slate-500 font-medium">{user?.name || 'Rajesh Sharma'} • Host ID #HST-8841</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              onClick={() => navigate('/rental-parking/host/create')}
              className="bg-primary hover:bg-primary/90 text-white text-xs font-bold rounded-xl shadow-md"
            >
              <Plus className="w-4 h-4 mr-1.5" /> List New Parking Space
            </Button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="container mx-auto px-6 max-w-6xl pt-8 space-y-8">
        {/* Navigation Sub-Tabs */}
        <div className="flex flex-wrap items-center gap-2 bg-white border border-slate-200 p-1.5 rounded-2xl shadow-sm">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'listings', label: 'My Listings' },
            { id: 'bookings', label: 'Bookings' },
            { id: 'earnings', label: 'Earnings' },
            { id: 'verification', label: 'Verification' },
            { id: 'subscriptions', label: 'Plans' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === tab.id
                  ? 'bg-primary text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Dashboard Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Overview Stats Cards Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="p-5 bg-white border-slate-200 rounded-3xl shadow-sm space-y-1">
                <p className="text-[10px] uppercase font-bold text-slate-500">Total Gross Earnings</p>
                <p className="text-2xl font-black text-emerald-600">₹{earnings.grossEarnings.toLocaleString('en-IN')}</p>
                <p className="text-[11px] text-emerald-700 font-medium">Net ₹{earnings.netEarnings.toLocaleString('en-IN')}</p>
              </Card>

              <Card className="p-5 bg-white border-slate-200 rounded-3xl shadow-sm space-y-1">
                <p className="text-[10px] uppercase font-bold text-slate-500">This Month's Earnings</p>
                <p className="text-2xl font-black text-indigo-600">₹{earnings.thisMonthEarnings.toLocaleString('en-IN')}</p>
                <p className="text-[11px] text-indigo-600 font-bold">+18% vs last month</p>
              </Card>

              <Card className="p-5 bg-white border-slate-200 rounded-3xl shadow-sm space-y-1">
                <p className="text-[10px] uppercase font-bold text-slate-500">Active & Upcoming Rentals</p>
                <p className="text-2xl font-black text-purple-600">{earnings.activeRentalsCount + earnings.upcomingBookingsCount}</p>
                <p className="text-[11px] text-purple-700 font-medium">{earnings.activeRentalsCount} active now</p>
              </Card>

              <Card className="p-5 bg-white border-slate-200 rounded-3xl shadow-sm space-y-1">
                <p className="text-[10px] uppercase font-bold text-slate-500">Occupancy & Rating</p>
                <p className="text-2xl font-black text-amber-600">{earnings.occupancyRatePercent}%</p>
                <p className="text-[11px] text-amber-700 font-bold">⭐ 4.9 Rating (84 reviews)</p>
              </Card>
            </div>

            {/* Quick Actions & Pending Requests */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="md:col-span-2 p-6 bg-white border-slate-200 rounded-3xl shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-black text-slate-900">Recent Booking Requests & Active Drivers</h3>
                  <Badge className="bg-indigo-50 text-indigo-700 border-indigo-200 text-[10px]">
                    Live Updates
                  </Badge>
                </div>

                <div className="space-y-3">
                  {rentalBookings.map((bk) => (
                    <div key={bk.id} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-slate-900">{bk.userName}</span>
                          <Badge className="bg-emerald-100 text-emerald-800 font-bold text-[10px]">{bk.status}</Badge>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5">{bk.listing.title}</p>
                        <p className="text-[11px] text-slate-500">Vehicle: {bk.vehicleNumber} ({bk.vehicleType.toUpperCase()})</p>
                      </div>

                      <div className="text-right">
                        <p className="text-base font-black text-emerald-600">₹{bk.totalAmount}</p>
                        <p className="text-xs text-slate-500 font-medium">{bk.durationHours} hrs stay</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Host Quick Actions Card */}
              <Card className="p-6 bg-white border-slate-200 rounded-3xl shadow-sm space-y-4">
                <h3 className="text-base font-black text-slate-900">Host Quick Controls</h3>
                <div className="space-y-2">
                  <Button
                    onClick={() => navigate('/rental-parking/host/create')}
                    className="w-full justify-start bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl"
                  >
                    <Plus className="w-4 h-4 mr-2" /> Add New Parking Spot
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setActiveTab('earnings')}
                    className="w-full justify-start border-slate-200 bg-slate-50 text-slate-700 hover:text-slate-900 text-xs font-bold rounded-xl"
                  >
                    <Download className="w-4 h-4 mr-2" /> Download Earnings Statement
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setActiveTab('verification')}
                    className="w-full justify-start border-slate-200 bg-slate-50 text-slate-700 hover:text-slate-900 text-xs font-bold rounded-xl"
                  >
                    <ShieldCheck className="w-4 h-4 mr-2" /> Check Host Verification Status
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* Tab 2: My Parking Listings */}
        {activeTab === 'listings' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black text-slate-900">My Managed Rental Spaces</h3>
                <p className="text-xs text-slate-500 font-medium">Manage rates, availability, and active status for your parking spaces.</p>
              </div>
              <Button
                onClick={() => navigate('/rental-parking/host/create')}
                className="bg-indigo-600 text-white text-xs font-bold rounded-xl"
              >
                <Plus className="w-4 h-4 mr-1.5" /> List Another Space
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {rentalListings.map((item) => (
                <Card key={item.id} className="p-5 bg-white border-slate-200 rounded-3xl shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] font-bold">
                      ● Active Listing
                    </Badge>
                    <span className="text-xs font-mono font-bold text-slate-500">ID: {item.id}</span>
                  </div>

                  <div className="flex items-center gap-4">
                    <img src={item.images[0]} alt={item.title} className="w-20 h-20 rounded-2xl object-cover border border-slate-200" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 leading-snug">{item.title}</h4>
                      <p className="text-xs text-slate-500 mt-1">{item.address}</p>
                      <p className="text-xs font-black text-emerald-600 mt-1">₹{item.pricing.hourlyRate}/hr • ₹{item.pricing.dailyRate}/day</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/rental-parking/listing/${item.id}`)}
                      className="flex-1 border-slate-200 text-xs text-slate-700 hover:bg-slate-50 rounded-xl font-bold"
                    >
                      View Public Listing
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Bookings & Requests */}
        {activeTab === 'bookings' && (
          <Card className="p-6 bg-white border-slate-200 rounded-3xl shadow-sm space-y-4">
            <h3 className="text-lg font-black text-slate-900">All Bookings & Reservation Requests</h3>
            <div className="space-y-3">
              {rentalBookings.map((bk) => (
                <div key={bk.id} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{bk.userName}</span>
                      <Badge className="bg-indigo-50 text-indigo-700 text-[10px] font-bold">{bk.bookingCode}</Badge>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{bk.listing.title}</p>
                    <p className="text-[11px] text-slate-500">Timing: {new Date(bk.startTime).toLocaleString('en-IN')} to {new Date(bk.endTime).toLocaleString('en-IN')}</p>
                  </div>

                  <div className="text-right">
                    <p className="text-base font-black text-emerald-600">₹{bk.totalAmount}</p>
                    <p className="text-xs text-emerald-700 font-bold">Host Net ₹{bk.hostEarningsAmount}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Tab 4: Earnings & Payouts */}
        {activeTab === 'earnings' && (
          <div className="space-y-6">
            <Card className="p-6 bg-white border-slate-200 rounded-3xl shadow-sm space-y-6">
              <h3 className="text-xl font-black text-slate-900">Financial Breakdown & Platform Commission</h3>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                  <p className="text-[10px] uppercase font-bold text-slate-500">Gross Booking Value</p>
                  <p className="text-xl font-black text-slate-900">₹{earnings.grossEarnings.toLocaleString('en-IN')}</p>
                </div>
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                  <p className="text-[10px] uppercase font-bold text-slate-500">Smart Park Fee (10%)</p>
                  <p className="text-xl font-black text-amber-600">-₹{earnings.platformCommission.toLocaleString('en-IN')}</p>
                </div>
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                  <p className="text-[10px] uppercase font-bold text-slate-500">Net Host Income</p>
                  <p className="text-xl font-black text-emerald-600">₹{earnings.netEarnings.toLocaleString('en-IN')}</p>
                </div>
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                  <p className="text-[10px] uppercase font-bold text-slate-500">Settled Payouts</p>
                  <p className="text-xl font-black text-indigo-600">₹{earnings.paidEarnings.toLocaleString('en-IN')}</p>
                </div>
              </div>

              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-emerald-800">Pending Settlement (Next Auto-Payout on Monday)</p>
                  <p className="text-base font-black text-slate-900">₹{earnings.pendingSettlement.toLocaleString('en-IN')}</p>
                </div>
                <Button
                  onClick={() => {
                    if (earnings.pendingSettlement <= 0) {
                      toast({ title: 'No pending payout', description: 'All earnings have already been settled.' });
                      return;
                    }
                    setEarnings((prev) => ({
                      ...prev,
                      paidEarnings: prev.paidEarnings + prev.pendingSettlement,
                      pendingSettlement: 0,
                    }));
                    toast({
                      title: 'Instant Transfer Initiated',
                      description: `₹${earnings.pendingSettlement.toLocaleString('en-IN')} sent to your linked bank account.`,
                    });
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl"
                >
                  Request Instant Transfer
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* Tab 5: Host Verification */}
        {activeTab === 'verification' && (
          <Card className="p-6 bg-white border-slate-200 rounded-3xl shadow-sm space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900">Host Trust & Identity Verification</h3>
                <p className="text-xs text-slate-500 font-medium">Verification ensures your listings get public booking authorization & higher trust ranking.</p>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">Current Status</span>
                <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 text-xs font-bold">
                  🟢 Fully Verified Host
                </Badge>
              </div>
              <p className="text-xs text-slate-600">
                Aadhaar / Passport & Property Ownership Documents verified on April 2, 2024.
              </p>
            </div>
          </Card>
        )}

        {/* Tab 6: Host Subscriptions */}
        {activeTab === 'subscriptions' && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h3 className="text-2xl font-black text-slate-900">Host Subscription Tiers</h3>
              <p className="text-xs text-slate-500 font-medium">Scale your rental parking business with advanced analytics and priority listing placement.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[
                { name: 'Free', price: '₹0', fee: '10% fee', desc: 'Basic listings for individual hosts.', current: false },
                { name: 'Pro', price: '₹499/mo', fee: '7% fee', desc: 'Advanced analytics & instant payout.', current: true },
                { name: 'Business', price: '₹1,499/mo', fee: '5% fee', desc: 'Multiple parking spots & staff access.', current: false },
                { name: 'Enterprise', price: 'Custom', fee: 'Custom', desc: 'Multi-location commercial management.', current: false }
              ].map((tier, idx) => {
                const isActive = currentPlan === tier.name;
                return (
                <Card key={idx} className={`p-5 rounded-3xl border shadow-sm ${isActive ? 'bg-indigo-50/50 border-indigo-300' : 'bg-white border-slate-200'} space-y-4`}>
                  <div>
                    <h4 className="text-base font-bold text-slate-900">{tier.name}</h4>
                    <p className="text-xl font-black text-indigo-600 mt-1">{tier.price}</p>
                    <p className="text-[10px] text-slate-500 font-bold">{tier.fee}</p>
                  </div>
                  <p className="text-xs text-slate-600">{tier.desc}</p>
                  <Button
                    onClick={() => {
                      setCurrentPlan(tier.name);
                      toast({
                        title: `${tier.name} Plan Selected`,
                        description: `Your host account is now on the ${tier.name} tier.`,
                      });
                    }}
                    className={`w-full text-xs font-bold rounded-xl ${isActive ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                  >
                    {isActive ? 'Active Plan' : 'Select Plan'}
                  </Button>
                </Card>
              );})}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
