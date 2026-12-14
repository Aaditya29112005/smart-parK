import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Sparkles, Loader2, UserCheck, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { DigitalTwinHub } from '@/components/parking/DigitalTwinHub';
import { useParking } from '@/contexts/ParkingContext';
import { useToast } from '@/hooks/use-toast';
import { ParkingSlot, ParkingSession, VEHICLE_RATES } from '@/types/parking';
import { scoreBestSlotForVehicle } from '@/lib/aiRecommendation';

export default function SlotSelectionPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const {
    user,
    vehicles,
    slots,
    setSlots,
    selectedVehicle,
    setSelectedVehicle,
    setActiveSession,
    requestValet,
  } = useParking();

  const routeState = location.state as {
    location?: { name?: string; price?: number };
    preselectedSlotId?: string;
  } | null;
  const selectedLocation = routeState?.location;
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isValetLoading, setIsValetLoading] = useState(false);
  const [recommendedSlot, setRecommendedSlot] = useState<string>('');
  const [recommendedReason, setRecommendedReason] = useState<string>('');
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  useEffect(() => {
    if (!selectedVehicle && vehicles.length === 1) {
      setSelectedVehicle(vehicles[0]);
    }

    if (!selectedVehicle && vehicles.length > 1) {
      navigate('/home');
      return;
    }

    if (!selectedVehicle && vehicles.length === 0) {
      navigate('/add-vehicle', {
        state: {
          returnToBooking: true,
          location: selectedLocation,
          preselectedSlotId: routeState?.preselectedSlotId,
        },
      });
      return;
    }

    const bestMatch = scoreBestSlotForVehicle(slots, selectedVehicle?.type || 'car');
    if (bestMatch && !recommendedSlot) {
      const preselected = routeState?.preselectedSlotId
        ? slots.find((s) => s.id === routeState.preselectedSlotId && s.is_available)
        : undefined;
      const targetSlot = preselected || bestMatch.slot;

      const t = window.setTimeout(() => {
        setRecommendedSlot(targetSlot.id);
        setRecommendedReason(bestMatch.reason);
        setSelectedSlotId((curr) => curr || targetSlot.id);
        toast({
          title: `AI Best Slot for ${selectedVehicle?.type?.toUpperCase() || 'Vehicle'}: ${targetSlot.name}`,
          description: bestMatch.reason,
        });
      }, 350);
      timersRef.current.push(t);
    }
  }, [
    selectedVehicle,
    vehicles,
    slots,
    recommendedSlot,
    setSelectedVehicle,
    navigate,
    toast,
    selectedLocation,
    routeState?.preselectedSlotId,
  ]);

  const handleSlotSelect = (slot: ParkingSlot) => {
    setSelectedSlotId(slot.id);
  };

  const occupySlotAndStartSession = (slot: ParkingSlot): ParkingSession | null => {
    if (!selectedVehicle || !user) return null;

    const session: ParkingSession = {
      id: `session_${Date.now()}`,
      user_id: user.id,
      vehicle_id: selectedVehicle.id,
      slot_id: slot.id,
      location_name: selectedLocation?.name || 'Smart Park Hub',
      start_time: new Date().toISOString(),
      end_time: null,
      amount: null,
      status: 'active',
      created_at: new Date().toISOString(),
      vehicle: selectedVehicle,
      slot,
    };

    setSlots((prev) =>
      prev.map((s) => (s.id === slot.id ? { ...s, is_available: false } : s))
    );
    setActiveSession(session);
    return session;
  };

  const handleStartParking = async () => {
    if (!selectedSlotId || !selectedVehicle || !user) return;
    const targetSlot = slots.find((s) => s.id === selectedSlotId);
    if (!targetSlot) return;

    setIsLoading(true);
    occupySlotAndStartSession(targetSlot);

    const t = window.setTimeout(() => {
      toast({
        title: 'Parking started! 🚗',
        description: `Your vehicle is parked at slot ${targetSlot.name}`,
      });
      setIsLoading(false);
      navigate('/parking');
    }, 450);
    timersRef.current.push(t);
  };

  const handleRequestValet = async () => {
    if (!selectedSlotId || !selectedVehicle || !user) return;
    const targetSlot = slots.find((s) => s.id === selectedSlotId);
    if (!targetSlot) return;

    setIsValetLoading(true);
    occupySlotAndStartSession(targetSlot);

    requestValet({
      customer_id: user.id,
      customer_name: user.name || user.email?.split('@')[0] || 'Customer',
      vehicle_details: `${selectedVehicle.number} (${selectedVehicle.type})`,
      type: 'park',
      location: `${selectedLocation?.name || 'Smart Park'} — Zone ${targetSlot.name.charAt(0)} (${targetSlot.name})`,
      slot_id: selectedSlotId,
      slot_name: targetSlot.name,
    });

    const t = window.setTimeout(() => {
      toast({
        title: 'Valet Requested! 🏎️',
        description: 'An elite driver is being assigned to your location.',
      });
      setIsValetLoading(false);
      navigate('/parking');
    }, 900);
    timersRef.current.push(t);
  };

  const selectedSlot = slots.find((s) => s.id === selectedSlotId);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="gradient-hero text-primary-foreground px-6 pt-6 pb-6 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.1 }}
            className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-primary-foreground"
          />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Go back"
            onClick={() => navigate(-1)}
            className="text-primary-foreground hover:bg-white/15 hover:text-primary-foreground mb-3"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-2xl font-extrabold tracking-tight">Select Parking Slot</h1>
            <p className="text-primary-foreground/80 text-sm mt-1">
              {selectedLocation?.name ? `${selectedLocation.name} • ` : ''}
              {selectedVehicle?.number} • <span className="capitalize">{selectedVehicle?.type}</span>
            </p>
          </motion.div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-4 pt-5 pb-48 space-y-5">
        {/* AI Recommendation */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <Card className="p-4 border-accent bg-accent/5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-accent-foreground" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground">
                  {recommendedSlot
                    ? `AI Best Slot: ${slots.find((s) => s.id === recommendedSlot)?.name}`
                    : 'Analyzing Layout...'}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {recommendedSlot
                    ? recommendedReason || `Optimized for your ${selectedVehicle?.type}`
                    : 'Calculating optimal path and vehicle dimensions...'}
                </p>
              </div>
              {!recommendedSlot && <Loader2 className="w-5 h-5 text-accent animate-spin" />}
            </div>
          </Card>
        </motion.div>

        {/* Slots Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="p-6 overflow-hidden">
            <h2 className="text-lg font-bold text-foreground mb-4 text-center">
              Digital Twin Layout ({slots.length} slots)
            </h2>
            <DigitalTwinHub
              slots={slots}
              selectedSlot={selectedSlotId || undefined}
              onSelectSlot={handleSlotSelect}
              recommendedSlot={recommendedSlot}
            />
          </Card>
        </motion.div>
      </div>

      {/* Bottom Action */}
      {selectedSlot && (
        <motion.div
          initial={{ y: 80 }}
          animate={{ y: 0 }}
          className="fixed bottom-0 left-0 right-0 p-4 pb-[max(1rem,env(safe-area-inset-bottom,0px))] bg-card/95 backdrop-blur-lg border-t border-border shadow-[0_-6px_24px_rgba(0,0,0,0.08)] z-50"
        >
          <div className="max-w-3xl mx-auto space-y-3">
            <div className="flex items-center justify-between px-1">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Selected Slot</p>
                <p className="text-xl font-extrabold text-foreground">{selectedSlot.name}</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-medium text-muted-foreground">Rate</p>
                <p className="text-xl font-extrabold text-primary">
                  ₹{VEHICLE_RATES[selectedVehicle?.type || 'car']}/hr
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                size="lg"
                className="flex-1 h-12 rounded-xl font-semibold gap-2"
                onClick={handleRequestValet}
                disabled={isLoading || isValetLoading}
              >
                {isValetLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <UserCheck className="w-4 h-4" aria-hidden="true" />
                    <span>Request Valet</span>
                  </>
                )}
              </Button>
              <Button
                variant="gradient"
                size="lg"
                className="flex-[1.6] h-12 rounded-xl font-bold shadow-md"
                onClick={handleStartParking}
                disabled={isLoading || isValetLoading}
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <span className="flex items-center gap-2">
                    Start Parking
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  </span>
                )}
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </div >
  );
}
