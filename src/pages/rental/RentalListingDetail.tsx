import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  MapPin, ShieldCheck, Star, Calendar, Clock, Car, Zap, 
  PhoneCall, MessageSquare, Compass, Eye, CheckCircle2, ChevronLeft, Lock, ArrowRight 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { INITIAL_REVIEWS } from '@/data/rentalData';
import { DigitalPassModal } from '@/components/rental/DigitalPassModal';
import { HostMessagingModal } from '@/components/rental/HostMessagingModal';
import { RentalBooking } from '@/types/rental';
import { useParking } from '@/contexts/ParkingContext';
import { useToast } from '@/hooks/use-toast';

export default function RentalListingDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, vehicles, rentalListings, addRentalBooking } = useParking();
  const { toast } = useToast();

  const listing = rentalListings.find(item => item.id === id);

  // Booking Widget State
  const [durationHours, setDurationHours] = useState<number>(4);
  const [vehicleNumber, setVehicleNumber] = useState<string>(vehicles[0]?.number || 'KA-01-MJ-9920');
  const [showPassModal, setShowPassModal] = useState<boolean>(false);
  const [showChatModal, setShowChatModal] = useState<boolean>(false);
  const [activeBooking, setActiveBooking] = useState<RentalBooking | null>(null);

  if (!listing) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
        <Card className="max-w-md w-full p-8 text-center rounded-3xl border-border space-y-4">
          <h2 className="text-xl font-extrabold text-foreground">Listing Not Found</h2>
          <p className="text-sm text-muted-foreground">This rental parking space is unavailable or has been removed.</p>
          <Button onClick={() => navigate('/rental-parking/search')} className="w-full rounded-xl font-bold">
            Browse Available Spaces
          </Button>
        </Card>
      </div>
    );
  }

  // Price Calculation
  const basePrice = listing.pricing.hourlyRate * durationHours;
  const platformFee = Math.round(basePrice * 0.1);
  const tax = Math.round(basePrice * 0.05);
  const totalPrice = basePrice + platformFee + tax;

  const promptSignIn = (actionLabel: string) => {
    toast({
      title: `Sign in to ${actionLabel}`,
      description: 'Sign in quickly with Google or email to continue.',
    });
    navigate(`/auth?redirect=${encodeURIComponent(`/rental-parking/listing/${listing.id}`)}`);
  };

  const handleReserveBooking = () => {
    if (!user) {
      promptSignIn('reserve this space');
      return;
    }
    const cleanedPlate = vehicleNumber.trim().toUpperCase() || vehicles[0]?.number || 'KA-01-MJ-9920';
    const bookingCode = `SP-RENT-${Math.floor(1000 + Math.random() * 9000)}`;
    const newBooking: RentalBooking = {
      id: `bk-${Date.now()}`,
      bookingCode,
      listingId: listing.id,
      listing: listing,
      userId: user.id,
      userName: user.name || user.email?.split('@')[0] || 'Driver',
      userPhone: '+91 99887 76655',
      userEmail: user.email,
      vehicleNumber: cleanedPlate,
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
      qrCodeValue: JSON.stringify({
        type: 'SMARTPARK_RENTAL_PASS',
        bookingCode,
        listingId: listing.id,
        vehicle: cleanedPlate,
      }),
      createdAt: new Date().toISOString()
    };

    addRentalBooking(newBooking);
    setActiveBooking(newBooking);
    setShowPassModal(true);
    toast({
      title: 'Space Reserved!',
      description: `Booking ${bookingCode} saved. Show your QR or Gate OTP on arrival.`,
    });
  };

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-white pb-24">
      {/* Top Header Navigation */}
      <header className="sticky top-0 z-50 bg-background/85 backdrop-blur-xl border-b border-border shadow-sm">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => navigate('/rental-parking/search')}
            className="text-xs text-muted-foreground hover:text-foreground font-bold"
          >
            <ChevronLeft className="w-4 h-4 mr-1" /> Back to Search Results
          </Button>

          <div className="flex items-center gap-2">
            <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25 text-xs font-bold">
              Verified Listing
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
              <Badge className="bg-primary/15 text-primary border-primary/25 text-xs font-bold">
                Smart Park Recommended
              </Badge>
            )}
            <Badge variant="outline" className="text-xs text-muted-foreground border-border">
              {listing.city} • {listing.parkingType.replace('_', ' ').toUpperCase()}
            </Badge>
          </div>

          <h1 className="text-3xl font-black text-foreground leading-tight">{listing.title}</h1>
          <p className="text-xs text-muted-foreground font-medium flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-primary shrink-0" />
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
            <Card className="p-6 bg-card border-border rounded-3xl shadow-sm space-y-3">
              <h3 className="text-lg font-black text-foreground">About this Parking Space</h3>
              <p className="text-xs text-muted-foreground leading-relaxed font-medium">{listing.description}</p>
            </Card>

            {/* Features & Security Checklist */}
            <Card className="p-6 bg-card border-border rounded-3xl shadow-sm space-y-4">
              <h3 className="text-lg font-black text-foreground">Security & Features Included</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {listing.features.map((feat, idx) => (
                  <div key={idx} className="p-3 rounded-2xl bg-muted/50 border border-border flex items-center gap-2 text-xs font-bold text-foreground">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{feat.replace('_', ' ').toUpperCase()}</span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Host Profile Card */}
            <Card className="p-6 bg-card border-border rounded-3xl shadow-sm flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-14 w-14 border-2 border-emerald-500">
                  <AvatarImage src={listing.host.avatar} />
                  <AvatarFallback>{listing.host.name[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-foreground">{listing.host.name}</h3>
                    <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                      Verified Host
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 font-medium">
                    Response Rate: {listing.host.responseRatePercent}% • {listing.host.totalRentalsCompleted} completed rentals
                  </p>
                </div>
              </div>

              <Button
                variant="outline"
                onClick={() => {
                  if (!user) {
                    promptSignIn('message the host');
                    return;
                  }
                  setShowChatModal(true);
                }}
                className="text-xs font-bold rounded-xl"
              >
                <MessageSquare className="w-4 h-4 mr-1.5" /> Message Host
              </Button>
            </Card>

            {/* Reviews Section */}
            <Card className="p-6 bg-card border-border rounded-3xl shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black text-foreground">Customer Reviews</h3>
                <span className="text-amber-500 font-bold text-sm">⭐ 4.9 ({listing.host.reviewsCount} reviews)</span>
              </div>

              <div className="space-y-3">
                {INITIAL_REVIEWS.map((rev) => (
                  <div key={rev.id} className="p-4 bg-muted/50 border border-border rounded-2xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-foreground">{rev.userName}</span>
                      <span className="text-amber-500 text-xs font-bold">⭐ {rev.rating}</span>
                    </div>
                    <p className="text-xs text-muted-foreground font-medium">{rev.comment}</p>
                    <p className="text-[10px] text-muted-foreground font-medium">{rev.date}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Right Column: Interactive Booking Widget */}
          <div>
            <Card className="sticky top-28 p-6 bg-card border-border rounded-3xl space-y-6 shadow-md">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-3xl font-black text-foreground">₹{listing.pricing.hourlyRate}</span>
                  <span className="text-xs text-muted-foreground font-medium"> / hour</span>
                </div>
                <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25 text-[10px] font-bold">
                  Instant Digital Pass
                </Badge>
              </div>

              {/* Vehicle Plate Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">Vehicle Registration Number</label>
                <Input
                  value={vehicleNumber}
                  onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                  placeholder="e.g. KA-01-MJ-9920"
                  className="font-mono uppercase text-xs h-10 rounded-xl"
                />
              </div>

              {/* Duration Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-foreground">Select Duration (Hours)</label>
                <div className="flex items-center gap-2">
                  {[2, 4, 8, 24].map(hrs => (
                    <button
                      key={hrs}
                      type="button"
                      onClick={() => setDurationHours(hrs)}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all ${
                        durationHours === hrs
                          ? 'bg-primary text-white border-primary shadow-sm'
                          : 'bg-muted/50 border-border text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {hrs} hrs
                    </button>
                  ))}
                </div>
              </div>

              {/* Transparent Price Breakdown */}
              <div className="space-y-2 pt-4 border-t border-border text-xs font-medium">
                <div className="flex items-center justify-between text-foreground">
                  <span>Parking Base Rate ({durationHours} hrs × ₹{listing.pricing.hourlyRate})</span>
                  <span>₹{basePrice}</span>
                </div>
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>Smart Park Marketplace Fee (10%)</span>
                  <span>₹{platformFee}</span>
                </div>
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>Taxes (5%)</span>
                  <span>₹{tax}</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border text-base font-black text-foreground">
                  <span>Total Amount</span>
                  <span className="text-emerald-600 dark:text-emerald-400">₹{totalPrice}</span>
                </div>
              </div>

              <Button
                onClick={handleReserveBooking}
                className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-2xl shadow-md gap-2"
              >
                <Lock className="w-4 h-4" aria-hidden="true" />
                {user ? 'Reserve Parking & Get Digital Pass' : 'Sign In to Reserve Space'}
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
