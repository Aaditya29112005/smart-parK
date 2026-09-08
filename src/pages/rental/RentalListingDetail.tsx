import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  MapPin, ShieldCheck, Star, Calendar, Clock, Car, Zap, 
  PhoneCall, MessageSquare, Compass, Eye, CheckCircle2, ChevronLeft, Lock, ArrowRight 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { INITIAL_RENTAL_LISTINGS, INITIAL_REVIEWS } from '@/data/rentalData';
import { DigitalPassModal } from '@/components/rental/DigitalPassModal';
import { HostMessagingModal } from '@/components/rental/HostMessagingModal';
import { RentalBooking } from '@/types/rental';

export default function RentalListingDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const listing = INITIAL_RENTAL_LISTINGS.find(item => item.id === id) || INITIAL_RENTAL_LISTINGS[0];

  // Booking Widget State
  const [durationHours, setDurationHours] = useState<number>(4);
  const [vehicleNumber, setVehicleNumber] = useState<string>('KA-01-MJ-9920');
  const [showPassModal, setShowPassModal] = useState<boolean>(false);
  const [showChatModal, setShowChatModal] = useState<boolean>(false);
  const [activeBooking, setActiveBooking] = useState<RentalBooking | null>(null);

  // Price Calculation
  const basePrice = listing.pricing.hourlyRate * durationHours;
  const platformFee = Math.round(basePrice * 0.1);
  const tax = Math.round(basePrice * 0.05);
  const totalPrice = basePrice + platformFee + tax;

  const handleReserveBooking = () => {
    const newBooking: RentalBooking = {
      id: `bk-${Date.now()}`,
      bookingCode: `SP-RENT-${Math.floor(1000 + Math.random() * 9000)}`,
      listingId: listing.id,
      listing: listing,
      userId: 'usr-curr',
      userName: 'Aaditya M.',
      userPhone: '+91 99887 76655',
      userEmail: 'user@smartpark.com',
      vehicleNumber: vehicleNumber || 'KA-01-MJ-9920',
      vehicleType: 'car',
      slotNumber: 'Bay #A1',
      startTime: new Date().toISOString(),
      endTime: new Date(Date.now() + durationHours * 3600000).toISOString(),
      durationHours: durationHours,
      parkingBaseAmount: basePrice,
      platformFeeAmount: platformFee,
      taxAmount: tax,
      totalAmount: totalPrice,
      hostEarningsAmount: basePrice - platformFee,
      status: 'confirmed',
      paymentStatus: 'paid',
      qrCodeValue: `SMARTPARK_RENT_${listing.id}_${vehicleNumber}`,
      createdAt: new Date().toISOString()
    };

    setActiveBooking(newBooking);
    setShowPassModal(true);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 selection:bg-primary selection:text-white pb-24">
      {/* Top Header Navigation */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200 shadow-sm">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => navigate('/rental-parking/search')}
            className="text-xs text-slate-700 hover:text-slate-900 font-bold"
          >
            <ChevronLeft className="w-4 h-4 mr-1" /> Back to Search Results
          </Button>

          <div className="flex items-center gap-2">
            <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-xs font-bold">
              🟢 Verified Listing
            </Badge>
          </div>
        </div>
      </header>

      {/* Main Listing Layout */}
      <div className="container mx-auto px-6 max-w-6xl pt-8 space-y-8">
        {/* Title Header */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {listing.isSmartParkRecommended && (
              <Badge className="bg-indigo-50 text-indigo-700 border-indigo-200 text-xs font-bold">
                Smart Park Recommended
              </Badge>
            )}
            <Badge variant="outline" className="text-xs text-slate-600 border-slate-300">
              {listing.city} • {listing.parkingType.replace('_', ' ').toUpperCase()}
            </Badge>
          </div>

          <h1 className="text-3xl font-black text-slate-900 leading-tight">{listing.title}</h1>
          <p className="text-xs text-slate-600 font-medium flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-indigo-600 shrink-0" />
            {listing.address} (Landmark: {listing.landmark})
          </p>
        </div>

        {/* Gallery & 360 Virtual View Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 h-[380px] rounded-3xl overflow-hidden border border-slate-200 relative group shadow-sm">
            <img src={listing.images[0]} alt="Main" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-xl text-xs font-bold text-slate-900 border border-slate-200 shadow-sm">
              HD Parking Photo
            </div>
          </div>

          {/* 360 Interactive Pannellum Frame */}
          <div className="h-[380px] rounded-3xl overflow-hidden border border-slate-200 relative bg-black shadow-sm">
            <iframe
              title="360 View"
              src={listing.panorama360Url}
              className="w-full h-full border-0"
              loading="lazy"
            />
            <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-xl text-[10px] font-bold text-amber-700 flex items-center gap-1 pointer-events-none border border-slate-200 shadow-sm">
              <Compass className="w-3.5 h-3.5" /> 360° Photo Sphere
            </div>
          </div>
        </div>

        {/* 2-Column Content: Left Details / Right Booking Widget */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Details, Features, Host, Reviews */}
          <div className="lg:col-span-2 space-y-8">
            {/* Description */}
            <Card className="p-6 bg-white border-slate-200 rounded-3xl shadow-sm space-y-3">
              <h3 className="text-lg font-black text-slate-900">About this Parking Space</h3>
              <p className="text-xs text-slate-600 leading-relaxed font-medium">{listing.description}</p>
            </Card>

            {/* Features & Security Checklist */}
            <Card className="p-6 bg-white border-slate-200 rounded-3xl shadow-sm space-y-4">
              <h3 className="text-lg font-black text-slate-900">Security & Features Included</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {listing.features.map((feat, idx) => (
                  <div key={idx} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-2 text-xs font-bold text-slate-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{feat.replace('_', ' ').toUpperCase()}</span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Host Profile Card */}
            <Card className="p-6 bg-white border-slate-200 rounded-3xl shadow-sm flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-14 w-14 border-2 border-emerald-500">
                  <AvatarImage src={listing.host.avatar} />
                  <AvatarFallback>{listing.host.name[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">{listing.host.name}</h3>
                    <Badge className="bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                      Verified Host
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 font-medium">
                    Response Rate: {listing.host.responseRatePercent}% • {listing.host.totalRentalsCompleted} completed rentals
                  </p>
                </div>
              </div>

              <Button
                variant="outline"
                onClick={() => setShowChatModal(true)}
                className="border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 hover:text-slate-900 rounded-xl"
              >
                <MessageSquare className="w-4 h-4 mr-1.5" /> Message Host
              </Button>
            </Card>

            {/* Reviews Section */}
            <Card className="p-6 bg-white border-slate-200 rounded-3xl shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black text-slate-900">Customer Reviews</h3>
                <span className="text-amber-600 font-bold text-sm">⭐ 4.9 ({listing.host.reviewsCount} reviews)</span>
              </div>

              <div className="space-y-3">
                {INITIAL_REVIEWS.map((rev) => (
                  <div key={rev.id} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">{rev.userName}</span>
                      <span className="text-amber-600 text-xs font-bold">⭐ {rev.rating}</span>
                    </div>
                    <p className="text-xs text-slate-600 font-medium">{rev.comment}</p>
                    <p className="text-[10px] text-slate-400 font-medium">{rev.date}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Right Column: Interactive Booking Widget */}
          <div>
            <Card className="sticky top-28 p-6 bg-white border-slate-200 rounded-3xl space-y-6 shadow-md">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-3xl font-black text-slate-900">₹{listing.pricing.hourlyRate}</span>
                  <span className="text-xs text-slate-500 font-medium"> / hour</span>
                </div>
                <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] font-bold">
                  Instant Digital Pass
                </Badge>
              </div>

              {/* Duration Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">Select Duration (Hours)</label>
                <div className="flex items-center gap-2">
                  {[2, 4, 8, 24].map(hrs => (
                    <button
                      key={hrs}
                      type="button"
                      onClick={() => setDurationHours(hrs)}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all ${
                        durationHours === hrs
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {hrs} hrs
                    </button>
                  ))}
                </div>
              </div>

              {/* Transparent Price Breakdown */}
              <div className="space-y-2 pt-4 border-t border-slate-100 text-xs font-medium">
                <div className="flex items-center justify-between text-slate-700">
                  <span>Parking Base Rate ({durationHours} hrs × ₹{listing.pricing.hourlyRate})</span>
                  <span>₹{basePrice}</span>
                </div>
                <div className="flex items-center justify-between text-slate-500">
                  <span>Smart Park Marketplace Fee (10%)</span>
                  <span>₹{platformFee}</span>
                </div>
                <div className="flex items-center justify-between text-slate-500">
                  <span>Taxes (5%)</span>
                  <span>₹{tax}</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-base font-black text-slate-900">
                  <span>Total Amount</span>
                  <span className="text-emerald-600">₹{totalPrice}</span>
                </div>
              </div>

              <Button
                onClick={handleReserveBooking}
                className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm rounded-2xl shadow-md"
              >
                🔒 Reserve Parking & Get Digital Pass
              </Button>

              <p className="text-[10px] text-center text-slate-500 font-medium">
                Protected by Smart Park Booking Shield & 100% Refund Policy
              </p>
            </Card>
          </div>
        </div>
      </div>

      {/* Digital Pass Modal */}
      <DigitalPassModal
        isOpen={showPassModal}
        onClose={() => setShowPassModal(false)}
        booking={activeBooking}
      />

      {/* Host Messaging Modal */}
      <HostMessagingModal
        isOpen={showChatModal}
        onClose={() => setShowChatModal(false)}
        host={listing.host}
        listingTitle={listing.title}
      />
    </div>
  );
}
