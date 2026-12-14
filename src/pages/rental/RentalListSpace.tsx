import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Home, MapPin, Upload, Camera, DollarSign, Calendar, ShieldCheck, 
  Check, ArrowRight, ArrowLeft, Car, Zap, Eye, Sparkles, Layers, Info 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { MapPolygonDrawer } from '@/components/rental/MapPolygonDrawer';
import { RentalVehicleType, RentalParkingType, RentalFeature, PolygonPoint, RentalListing } from '@/types/rental';
import { useParking } from '@/contexts/ParkingContext';
import { useToast } from '@/hooks/use-toast';

export default function RentalListSpace() {
  const navigate = useNavigate();
  const { user, addRentalListing } = useParking();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Step 1 State: Location
  const [locationForm, setLocationForm] = useState({
    address: '100ft Road, HAL 2nd Stage, Indiranagar',
    buildingName: 'Sharma Residence Bay',
    city: 'Bengaluru' as 'Bengaluru' | 'Pune' | 'Mumbai' | 'Delhi',
    pincode: '560038',
    landmark: 'Opposite Toit Pub',
    lat: 12.9784,
    lng: 77.6408
  });

  // Step 2 State: Layout & Area
  const [layoutMode, setLayoutMode] = useState<'blueprint' | 'polygon'>('polygon');
  const [polygonPoints, setPolygonPoints] = useState<PolygonPoint[]>([]);
  const [calculatedArea, setCalculatedArea] = useState<number>(450);
  const [estimatedCapacity, setEstimatedCapacity] = useState<number>(2);

  // Step 3 State: Details
  const [selectedVehicles, setSelectedVehicles] = useState<RentalVehicleType[]>(['car', 'suv', 'ev']);
  const [parkingType, setParkingType] = useState<RentalParkingType>('private_driveway');
  const [selectedFeatures, setSelectedFeatures] = useState<RentalFeature[]>(['cctv', 'ev_charging', 'lighting', 'access_24_7']);

  // Step 4 State: Photos
  const [imageUrls, setImageUrls] = useState<string[]>([
    'https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=800&auto=format&fit=crop&q=80'
  ]);
  const [panorama360Url, setPanorama360Url] = useState<string>('https://cdn.pannellum.org/2.5/pannellum.htm#panorama=https%3A%2F%2Fpannellum.org%2Fimages%2Falma.jpg&autoLoad=true');

  // Step 5 State: Pricing Engine
  const [pricing, setPricing] = useState({
    hourlyRate: 40,
    dailyRate: 250,
    weeklyRate: 1500,
    monthlyRate: 4500,
    weekendMultiplier: 1.2,
    peakHourMultiplier: 1.3,
    longTermDiscountPercent: 15
  });

  // Step 6 State: Availability & Rules
  const [cancellationPolicy, setCancellationPolicy] = useState<'flexible' | 'moderate' | 'strict'>('flexible');

  const toggleVehicle = (v: RentalVehicleType) => {
    setSelectedVehicles(prev => prev.includes(v) ? prev.filter(item => item !== v) : [...prev, v]);
  };

  const toggleFeature = (f: RentalFeature) => {
    setSelectedFeatures(prev => prev.includes(f) ? prev.filter(item => item !== f) : [...prev, f]);
  };

  const handleFinishListing = () => {
    const newListing: RentalListing = {
      id: `rent-${Date.now()}`,
      hostId: user?.id || 'hst-curr',
      host: {
        id: user?.id || 'hst-curr',
        name: user?.name || 'Smart Park Host',
        email: user?.email || 'host@smartpark.com',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
        phone: '+91 98765 43210',
        hostType: 'homeowner',
        verificationStatus: 'verified',
        rating: 5.0,
        reviewsCount: 1,
        totalRentalsCompleted: 0,
        subscriptionTier: 'free',
        bankDetailsConfigured: true,
        joinedDate: new Date().toISOString().slice(0, 10),
        responseRatePercent: 100,
        responseTimeText: 'Within 10 mins',
      },
      title: locationForm.buildingName || 'Private Parking Space',
      description: `Verified ${parkingType.replace(/_/g, ' ')} near ${locationForm.landmark}.`,
      address: locationForm.address,
      buildingName: locationForm.buildingName,
      city: locationForm.city,
      pincode: locationForm.pincode,
      landmark: locationForm.landmark,
      coordinates: { lat: locationForm.lat, lng: locationForm.lng },
      boundaryPoints: polygonPoints.length >= 3 ? polygonPoints : undefined,
      calculatedAreaSqFt: calculatedArea,
      estimatedCapacity,
      parkingType,
      vehicleTypes: selectedVehicles.length > 0 ? selectedVehicles : ['car'],
      images: imageUrls,
      panorama360Url,
      pricing,
      features: selectedFeatures,
      availability: {
        availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        availableHoursStart: '00:00',
        availableHoursEnd: '23:59',
        minDurationHours: 1,
        maxDurationDays: 30,
        advanceBookingDaysWindow: 30,
        cancellationPolicy,
      },
      isMonthlyEligible: true,
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    addRentalListing(newListing);
    toast({
      title: 'Parking Space Published!',
      description: `${newListing.title} is now listed on Smart Park Marketplace.`,
    });
    navigate('/rental-parking/host/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 selection:bg-primary selection:text-white pb-24">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200 shadow-sm">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/rental-parking')}>
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white font-black shadow-md">
              SP
            </div>
            <div>
              <span className="text-lg font-black text-slate-900">List Your Parking Space</span>
              <p className="text-[10px] text-slate-500 font-medium">Step {currentStep} of 6</p>
            </div>
          </div>

          <Button
            variant="ghost"
            onClick={() => navigate('/rental-parking')}
            className="text-xs text-slate-600 hover:text-slate-900 font-bold"
          >
            Save Draft & Exit
          </Button>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="w-full bg-slate-200 h-1.5">
        <motion.div
          className="bg-emerald-500 h-full"
          animate={{ width: `${(currentStep / 6) * 100}%` }}
        />
      </div>

      <div className="container mx-auto px-6 max-w-3xl pt-10">
        {/* Step Indicator Pills */}
        <div className="flex items-center justify-between mb-8 overflow-x-auto py-2 gap-2">
          {[
            '1. Location',
            '2. Area Boundary',
            '3. Space Details',
            '4. Photos & 360',
            '5. Pricing Engine',
            '6. Availability'
          ].map((title, idx) => (
            <span
              key={idx}
              className={`text-xs font-bold px-3 py-1.5 rounded-full shrink-0 ${
                currentStep === idx + 1
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : currentStep > idx + 1
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-white text-slate-500 border border-slate-200'
              }`}
            >
              {title}
            </span>
          ))}
        </div>

        {/* STEP 1: Location Details */}
        {currentStep === 1 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div>
              <h2 className="text-2xl font-black text-slate-900">Where is your parking space located?</h2>
              <p className="text-xs text-slate-500 font-medium mt-1">Provide exact address details for accurate map placement.</p>
            </div>

            <Card className="space-y-4 bg-white border-slate-200 p-6 rounded-3xl shadow-sm">
              <div>
                <label className="text-xs font-bold text-slate-700">Street Address</label>
                <Input
                  value={locationForm.address}
                  onChange={e => setLocationForm({ ...locationForm, address: e.target.value })}
                  className="mt-1 bg-slate-50 border-slate-200 text-xs text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700">Building / Residence Name</label>
                  <Input
                    value={locationForm.buildingName}
                    onChange={e => setLocationForm({ ...locationForm, buildingName: e.target.value })}
                    className="mt-1 bg-slate-50 border-slate-200 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700">City</label>
                  <select
                    value={locationForm.city}
                    onChange={e => setLocationForm({ ...locationForm, city: e.target.value as any })}
                    className="mt-1 w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900"
                  >
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="Pune">Pune</option>
                    <option value="Mumbai">Mumbai</option>
                    <option value="Delhi">Delhi</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700">Pincode</label>
                  <Input
                    value={locationForm.pincode}
                    onChange={e => setLocationForm({ ...locationForm, pincode: e.target.value })}
                    className="mt-1 bg-slate-50 border-slate-200 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700">Nearby Landmark</label>
                  <Input
                    value={locationForm.landmark}
                    onChange={e => setLocationForm({ ...locationForm, landmark: e.target.value })}
                    className="mt-1 bg-slate-50 border-slate-200 text-xs text-slate-900"
                  />
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {/* STEP 2: Define Parking Area */}
        {currentStep === 2 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div>
              <h2 className="text-2xl font-black text-slate-900">Define Your Parking Area</h2>
              <p className="text-xs text-slate-500 font-medium mt-1">Upload a layout floor plan or draw interactive polygon boundaries on the map.</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setLayoutMode('polygon')}
                className={`p-4 rounded-2xl border text-left transition-all ${
                  layoutMode === 'polygon'
                    ? 'bg-indigo-50 border-indigo-300 text-slate-900'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                <Layers className="w-6 h-6 text-emerald-600 mb-2" />
                <h4 className="text-sm font-bold text-slate-900">Option B — Draw Polygon on Map</h4>
                <p className="text-[11px] text-slate-500 mt-1">Plot points on GPS map to calculate area and slot capacity.</p>
              </button>

              <button
                type="button"
                onClick={() => setLayoutMode('blueprint')}
                className={`p-4 rounded-2xl border text-left transition-all ${
                  layoutMode === 'blueprint'
                    ? 'bg-indigo-50 border-indigo-300 text-slate-900'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                <Upload className="w-6 h-6 text-indigo-600 mb-2" />
                <h4 className="text-sm font-bold text-slate-900">Option A — Upload Architectural Blueprint</h4>
                <p className="text-[11px] text-slate-500 mt-1">Upload layout photo, CAD, or floor plan image.</p>
              </button>
            </div>

            {layoutMode === 'polygon' ? (
              <MapPolygonDrawer
                onPointsChange={(pts, area, cap) => {
                  setPolygonPoints(pts);
                  setCalculatedArea(area);
                  setEstimatedCapacity(cap);
                }}
              />
            ) : (
              <Card className="p-8 border-2 border-dashed border-slate-300 rounded-3xl bg-white text-center space-y-3">
                <Upload className="w-10 h-10 text-slate-400 mx-auto" />
                <p className="text-xs font-bold text-slate-900">Upload Blueprint / Layout Image</p>
                <p className="text-[11px] text-slate-500">Supports PNG, JPG, CAD drawings up to 15MB</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const preview = URL.createObjectURL(file);
                      setImageUrls((prev) => [preview, ...prev]);
                      toast({ title: 'Blueprint Attached', description: file.name });
                    }
                  }}
                />
                <Button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-bold rounded-xl"
                >
                  Choose Image File
                </Button>
              </Card>
            )}
          </motion.div>
        )}

        {/* STEP 3: Details */}
        {currentStep === 3 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div>
              <h2 className="text-2xl font-black text-slate-900">Vehicle Compatibility & Features</h2>
              <p className="text-xs text-slate-500 font-medium mt-1">Specify supported vehicle types and available security features.</p>
            </div>

            <Card className="space-y-6 bg-white border-slate-200 p-6 rounded-3xl shadow-sm">
              <div>
                <label className="text-xs font-bold text-slate-700">Supported Vehicle Types</label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {[
                    { id: 'car', label: '🚗 Car' },
                    { id: 'bike', label: '🏍️ Bike' },
                    { id: 'suv', label: '🚐 SUV' },
                    { id: 'ev', label: '⚡ EV' },
                    { id: 'truck', label: '🚚 Commercial Truck' }
                  ].map(v => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => toggleVehicle(v.id as any)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                        selectedVehicles.includes(v.id as any)
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300 font-bold'
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Parking Type</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
                  {[
                    { id: 'covered', label: '☂️ Covered Bay' },
                    { id: 'open', label: '☀️ Open Air' },
                    { id: 'basement', label: '🏬 Underground Basement' },
                    { id: 'garage', label: '🏠 Private Garage' },
                    { id: 'private_driveway', label: '🏡 Villa Driveway' },
                    { id: 'commercial', label: '🏢 Commercial Lot' }
                  ].map(pt => (
                    <button
                      key={pt.id}
                      type="button"
                      onClick={() => setParkingType(pt.id as any)}
                      className={`p-3 rounded-xl text-xs font-bold border text-left transition-all ${
                        parkingType === pt.id
                          ? 'bg-indigo-50 text-indigo-700 border-indigo-300 font-bold'
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}
                    >
                      {pt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Security & Amenities Checklist</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
                  {[
                    { id: 'cctv', label: '📹 24/7 CCTV' },
                    { id: 'security_guard', label: '👮 Security Guard' },
                    { id: 'ev_charging', label: '⚡ EV Charging' },
                    { id: 'covered_parking', label: '🛡️ Covered' },
                    { id: 'lighting', label: '💡 Night Lighting' },
                    { id: 'access_24_7', label: '🔑 24/7 Access' },
                    { id: 'valet', label: '🚗 Valet Service' },
                    { id: 'car_wash', label: '🧽 Car Wash' },
                    { id: 'wheelchair', label: '♿ Wheelchair Accessible' }
                  ].map(f => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => toggleFeature(f.id as any)}
                      className={`p-2.5 rounded-xl text-xs font-medium border text-left transition-all ${
                        selectedFeatures.includes(f.id as any)
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300 font-bold'
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {/* STEP 4: Photos */}
        {currentStep === 4 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div>
              <h2 className="text-2xl font-black text-slate-900">Photos & 360° Virtual View</h2>
              <p className="text-xs text-slate-500 font-medium mt-1">Visually rich listings get 3x higher booking rates.</p>
            </div>

            <Card className="space-y-4 bg-white border-slate-200 p-6 rounded-3xl shadow-sm">
              <div>
                <label className="text-xs font-bold text-slate-700">Parking Space Photos</label>
                <div className="grid grid-cols-2 gap-4 mt-2">
                  {imageUrls.map((url, idx) => (
                    <div key={idx} className="relative h-32 rounded-2xl overflow-hidden border border-slate-200">
                      <img src={url} alt="Parking" className="w-full h-full object-cover" />
                      <span className="absolute bottom-2 left-2 bg-white/90 px-2 py-0.5 rounded text-[10px] text-slate-900 font-bold border border-slate-200">
                        Photo #{idx + 1}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <label className="text-xs font-bold text-slate-700">360° Photo Sphere Viewer Link</label>
                <Input
                  value={panorama360Url}
                  onChange={e => setPanorama360Url(e.target.value)}
                  className="mt-1 bg-slate-50 border-slate-200 text-xs text-slate-900"
                />
              </div>
            </Card>
          </motion.div>
        )}

        {/* STEP 5: Pricing Engine */}
        {currentStep === 5 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div>
              <h2 className="text-2xl font-black text-slate-900">Pricing Engine & Discounts</h2>
              <p className="text-xs text-slate-500 font-medium mt-1">Set hourly, daily, weekly, monthly rates and peak multipliers.</p>
            </div>

            <Card className="space-y-4 bg-white border-slate-200 p-6 rounded-3xl shadow-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700">Hourly Rate (₹/hr)</label>
                  <Input
                    type="number"
                    value={pricing.hourlyRate}
                    onChange={e => setPricing({ ...pricing, hourlyRate: Number(e.target.value) })}
                    className="mt-1 bg-slate-50 border-slate-200 text-xs text-slate-900 font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700">Daily Rate (₹/day)</label>
                  <Input
                    type="number"
                    value={pricing.dailyRate}
                    onChange={e => setPricing({ ...pricing, dailyRate: Number(e.target.value) })}
                    className="mt-1 bg-slate-50 border-slate-200 text-xs text-slate-900 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700">Weekly Rate (₹/wk)</label>
                  <Input
                    type="number"
                    value={pricing.weeklyRate}
                    onChange={e => setPricing({ ...pricing, weeklyRate: Number(e.target.value) })}
                    className="mt-1 bg-slate-50 border-slate-200 text-xs text-slate-900 font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700">Monthly Subscription (₹/mo)</label>
                  <Input
                    type="number"
                    value={pricing.monthlyRate}
                    onChange={e => setPricing({ ...pricing, monthlyRate: Number(e.target.value) })}
                    className="mt-1 bg-slate-50 border-slate-200 text-xs text-slate-900 font-bold"
                  />
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {/* STEP 6: Availability & Rules */}
        {currentStep === 6 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div>
              <h2 className="text-2xl font-black text-slate-900">Availability & Rules</h2>
              <p className="text-xs text-slate-500 font-medium mt-1">Configure cancellation policies and booking windows.</p>
            </div>

            <Card className="space-y-6 bg-white border-slate-200 p-6 rounded-3xl shadow-sm">
              <div>
                <label className="text-xs font-bold text-slate-700">Cancellation Policy</label>
                <div className="grid grid-cols-3 gap-3 mt-2">
                  {[
                    { id: 'flexible', title: 'Flexible', desc: 'Full refund up to 1hr before start' },
                    { id: 'moderate', title: 'Moderate', desc: 'Full refund up to 24hrs before start' },
                    { id: 'strict', title: 'Strict', desc: '50% refund up to 48hrs before start' }
                  ].map(cp => (
                    <button
                      key={cp.id}
                      type="button"
                      onClick={() => setCancellationPolicy(cp.id as any)}
                      className={`p-3 rounded-2xl border text-left transition-all ${
                        cancellationPolicy === cp.id
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300 font-bold'
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}
                    >
                      <h4 className="text-xs font-bold text-slate-900">{cp.title}</h4>
                      <p className="text-[10px] text-slate-500 mt-1 font-medium">{cp.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3">
                <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0" />
                <p className="text-xs text-slate-700 font-medium">
                  By clicking Submit, your listing will be submitted to the Super Admin host verification queue. Once verified, it will instantly become publicly bookable.
                </p>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Wizard Controls Navigation */}
        <div className="flex items-center justify-between pt-8">
          <Button
            variant="outline"
            disabled={currentStep === 1}
            onClick={() => setCurrentStep(prev => prev - 1)}
            className="border-slate-200 bg-white text-xs font-bold text-slate-700 rounded-xl"
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Previous Step
          </Button>

          {currentStep < 6 ? (
            <Button
              onClick={() => setCurrentStep(prev => prev + 1)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md"
            >
              Continue to Step {currentStep + 1} <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          ) : (
            <Button
              onClick={handleFinishListing}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl shadow-md px-6"
            >
              🚀 Submit Listing for Verification
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
