import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, User, Car, Bike, Truck, Hash, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { useParking } from '@/contexts/ParkingContext';
import { useToast } from '@/hooks/use-toast';
import { Vehicle, VehicleType } from '@/types/parking';
import { cn } from '@/lib/utils';

const CAR_BRANDS = ['Tesla', 'BMW', 'Mercedes', 'Toyota', 'Honda', 'Hyundai', 'Tata', 'Mahindra'];
const CAR_MODELS: Record<string, string[]> = {
  Tesla: ['Model 3', 'Model S', 'Model X', 'Model Y'],
  BMW: ['X5', 'M3', 'Series 7', 'i4'],
  Mercedes: ['C-Class', 'E-Class', 'S-Class', 'G-Wagon'],
  Toyota: ['Camry', 'Fortuner', 'Innova', 'Glanza'],
  Honda: ['City', 'Civic', 'Elevate', 'Amaze'],
  Hyundai: ['Creta', 'Verna', 'Ioniq 5', 'Venue'],
  Tata: ['Nexon', 'Harrier', 'Safari', 'Punch'],
  Mahindra: ['XUV700', 'Scorpio-N', 'Thar', 'XUV300'],
};

export default function AddVehiclePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const { vehicles, setVehicles, setSelectedVehicle, user } = useParking();

  const [vehicleType, setVehicleType] = useState<VehicleType>('car');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const submitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current !== null) {
        window.clearTimeout(submitTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const state = location.state as { scannedData?: { number: string } };
    if (state?.scannedData) {
      setVehicleNumber(state.scannedData.number);
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setIsLoading(true);

    const formattedNumber = vehicleNumber.toUpperCase().replace(/\s+/g, ' ').trim();

    if (vehicles.some((v) => v.number === formattedNumber)) {
      toast({
        title: 'Vehicle already registered',
        description: 'This vehicle number is already in your fleet.',
        variant: 'destructive',
      });
      setIsLoading(false);
      return;
    }

    submitTimerRef.current = window.setTimeout(() => {
      const newVehicle: Vehicle = {
        id: `vehicle_${Date.now()}`,
        user_id: user?.id || 'demo',
        number: formattedNumber,
        type: vehicleType,
        first_name: firstName,
        last_name: lastName,
        brand: brand,
        model: model,
        mobile_number: mobileNumber,
        created_at: new Date().toISOString(),
      };

      setVehicles((prev) => [...prev, newVehicle]);

      toast({
        title: 'Vehicle Added',
        description: `${brand || 'Vehicle'} (${formattedNumber}) is ready for booking.`,
      });

      setIsLoading(false);

      const state = location.state as { location?: unknown; returnToBooking?: boolean; preselectedSlotId?: string };
      if (state?.returnToBooking) {
        setSelectedVehicle(newVehicle);
        navigate('/slots', { state: { location: state.location, preselectedSlotId: state.preselectedSlotId } });
      } else {
        navigate('/home');
      }
    }, 450);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="gradient-hero text-white px-4 sm:px-6 pt-8 pb-10">
        <div className="max-w-xl mx-auto">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Go back"
            onClick={() => navigate(-1)}
            className="text-white hover:bg-white/15 hover:text-white mb-3"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-extrabold tracking-tight">Add Vehicle</h1>
          <p className="mt-1 text-white/80 text-sm">
            Save your vehicle details for faster gate check-in and slot matching.
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="flex-1 max-w-xl w-full mx-auto px-4 -mt-5 pb-12">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="rounded-3xl p-6 shadow-card border-border">
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Vehicle Type Selector */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Vehicle Type
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'car' as VehicleType, label: 'Car (₹40/hr)', icon: Car },
                    { id: 'bike' as VehicleType, label: 'Bike (₹20/hr)', icon: Bike },
                    { id: 'truck' as VehicleType, label: 'SUV / Van (₹60/hr)', icon: Truck },
                  ].map((type) => (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setVehicleType(type.id)}
                      className={cn(
                        "p-3 rounded-xl border text-center flex flex-col items-center gap-1.5 transition-all",
                        vehicleType === type.id
                          ? "bg-primary/10 border-primary text-primary font-bold"
                          : "bg-card border-border text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <type.icon className="w-5 h-5" aria-hidden="true" />
                      <span className="text-xs leading-tight">{type.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Owner Name */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="veh-first-name" className="text-xs font-semibold text-foreground">
                    First Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                    <Input
                      id="veh-first-name"
                      autoComplete="given-name"
                      placeholder="Aaditya"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="pl-10 h-11 rounded-xl"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="veh-last-name" className="text-xs font-semibold text-foreground">
                    Last Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                    <Input
                      id="veh-last-name"
                      autoComplete="family-name"
                      placeholder="Sharma"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="pl-10 h-11 rounded-xl"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Number Plate */}
              <div className="space-y-1.5">
                <label htmlFor="veh-plate" className="text-xs font-semibold text-foreground">
                  License Plate Number
                </label>
                <div className="relative">
                  <Hash className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                  <Input
                    id="veh-plate"
                    placeholder="MH 12 AB 1234"
                    value={vehicleNumber}
                    onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                    className="pl-10 h-11 rounded-xl font-bold tracking-wider uppercase"
                    required
                  />
                </div>
              </div>

              {/* Brand */}
              <div className="space-y-2">
                <label htmlFor="veh-brand" className="text-xs font-semibold text-foreground">
                  Make / Brand
                </label>
                <div className="relative">
                  <Car className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                  <Input
                    id="veh-brand"
                    placeholder="Type or pick below"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="pl-10 h-11 rounded-xl"
                    required
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {CAR_BRANDS.map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setBrand(b)}
                      className={cn(
                        "px-3 py-1 rounded-full text-xs font-medium border transition-colors",
                        brand === b
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-muted/50 text-muted-foreground border-border hover:text-foreground"
                      )}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>

              {/* Model */}
              <div className="space-y-2">
                <label htmlFor="veh-model" className="text-xs font-semibold text-foreground">
                  Model
                </label>
                <div className="relative">
                  <Car className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                  <Input
                    id="veh-model"
                    placeholder="Type or pick below"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="pl-10 h-11 rounded-xl"
                    required
                  />
                </div>
                <AnimatePresence>
                  {brand && CAR_MODELS[brand] && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="flex flex-wrap gap-1.5 overflow-hidden"
                    >
                      {CAR_MODELS[brand].map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setModel(m)}
                          className={cn(
                            "px-3 py-1 rounded-full text-xs font-medium border transition-colors",
                            model === m
                              ? "bg-primary text-primary-foreground border-primary"
                              : "bg-muted/50 text-muted-foreground border-border hover:text-foreground"
                          )}
                        >
                          {m}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Mobile */}
              <div className="space-y-1.5">
                <label htmlFor="veh-phone" className="text-xs font-semibold text-foreground">
                  Mobile Number
                </label>
                <div className="relative">
                  <Smartphone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                  <Input
                    id="veh-phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+91 98765 43210"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    className="pl-10 h-11 rounded-xl"
                    required
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-12 rounded-xl font-bold text-sm"
                disabled={isLoading}
              >
                {isLoading ? 'Saving Vehicle...' : 'Save Vehicle'}
              </Button>
            </form>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
