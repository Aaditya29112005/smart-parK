import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Car, Loader2, AlertCircle, Ticket, CheckCircle2, Compass, Navigation } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ParkingTimer } from '@/components/parking/ParkingTimer';
import { useParking } from '@/contexts/ParkingContext';
import { useToast } from '@/hooks/use-toast';
import { VEHICLE_RATES, VEHICLE_ICONS } from '@/types/parking';
import { DigitalTicket } from '@/components/parking/DigitalTicket';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { ARTerminal } from '@/components/parking/ARTerminal';
import { STORAGE_KEYS, safeWriteJSON } from '@/lib/storage';

export default function ActiveParkingPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const {
    user,
    activeSession,
    setActiveSession,
    setSlots,
    valetAssignments,
  } = useParking();
  const [isLoading, setIsLoading] = useState(false);
  const [currentAmount, setCurrentAmount] = useState(0);
  const [isTicketOpen, setIsTicketOpen] = useState(false);
  const [isAROpen, setIsAROpen] = useState(false);
  const [userCoords, setUserCoords] = useState<{ lat: number, lng: number } | null>(null);
  const stopTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (stopTimerRef.current !== null) {
        window.clearTimeout(stopTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!activeSession) {
      navigate('/home');
      return;
    }

    if ('geolocation' in navigator) {
      const watchId = navigator.geolocation.watchPosition(
        (pos) => setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => console.error(err),
        { enableHighAccuracy: true }
      );
      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, [activeSession, navigate]);

  useEffect(() => {
    if (!activeSession) return;

    const interval = window.setInterval(() => {
      const start = new Date(activeSession.start_time).getTime();
      const now = Date.now();
      const diffInSeconds = Math.max(0, Math.floor((now - start) / 1000));
      const rate = VEHICLE_RATES[activeSession.vehicle?.type || 'car'];
      const amount = (diffInSeconds / 3600) * rate;
      setCurrentAmount(amount);
    }, 1000);

    return () => window.clearInterval(interval);
  }, [activeSession]);

  const handleStopParking = async () => {
    if (!activeSession || isLoading) return;

    setIsLoading(true);

    const endTime = new Date().toISOString();
    const start = new Date(activeSession.start_time).getTime();
    const end = new Date(endTime).getTime();
    const diffInSeconds = Math.max(0, Math.floor((end - start) / 1000));
    const rate = VEHICLE_RATES[activeSession.vehicle?.type || 'car'];
    const finalAmount = Math.max(rate * 0.5, (diffInSeconds / 3600) * rate);

    const completedSession = {
      ...activeSession,
      end_time: endTime,
      amount: Math.round(finalAmount * 100) / 100,
      status: 'completed' as const,
    };

    // Free up the slot cleanly in shared context
    setSlots((prev) =>
      prev.map((s) => (s.id === activeSession.slot_id ? { ...s, is_available: true } : s))
    );

    // Persist pending checkout bill so refreshing /bill never loses checkout state
    safeWriteJSON(STORAGE_KEYS.PENDING_BILL, completedSession);
    setActiveSession(null);

    stopTimerRef.current = window.setTimeout(() => {
      setIsLoading(false);
      navigate('/bill', { state: { session: completedSession } });
    }, 350);
  };

  const activeValet = valetAssignments.find(a => a.customer_id === user?.id && a.status !== 'completed' && a.status !== 'parked');
  const parkedValet = valetAssignments.find(a => a.customer_id === user?.id && a.status === 'parked');

  if (!activeSession) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-32">
      {/* Header */}
      <div className="gradient-hero text-primary-foreground px-6 pt-6 pb-6 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.1 }}
            className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-primary-foreground"
          />
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.05 }}
            className="absolute top-40 -left-32 w-96 h-96 rounded-full bg-primary-foreground"
          />
        </div>

        <div className="relative z-10 max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Back to home"
              onClick={() => navigate('/home')}
              className="text-primary-foreground hover:bg-white/15 hover:text-primary-foreground"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <Button
              variant="glass"
              size="sm"
              onClick={() => setIsTicketOpen(true)}
              className="bg-white/15 hover:bg-white/25 text-white border-white/25 font-semibold text-xs gap-2 rounded-xl"
            >
              <Ticket className="w-4 h-4" aria-hidden="true" />
              Digital Ticket
            </Button>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center pb-4"
          >
            <div className="inline-flex items-center justify-center gap-2 mb-1.5 px-3 py-1 rounded-full bg-white/15">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-semibold text-white">
                Active Session
              </span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Parking in Progress</h1>
          </motion.div>
        </div>
      </div>

      <Dialog open={isTicketOpen} onOpenChange={setIsTicketOpen}>
        <DialogContent className="p-0 border-0 bg-transparent shadow-none max-w-sm sm:max-w-sm">
          {activeSession && <DigitalTicket session={activeSession} />}
        </DialogContent>
      </Dialog>

      {/* Timer */}
      <div className="max-w-2xl mx-auto px-4 flex justify-center -mt-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, type: 'spring' }}
        >
          <ParkingTimer startTime={activeSession.start_time} />
        </motion.div>
      </div>

      {/* Valet Status HUD */}
      <AnimatePresence>
        {(activeValet || parkedValet) && (
          <div className="max-w-2xl mx-auto px-4 mt-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <Card className={`p-5 border ${parkedValet ? 'border-emerald-500/30 bg-emerald-500/10' : 'border-primary/30 bg-primary/5'} relative overflow-hidden rounded-2xl`}>
                <div className={`absolute top-0 right-0 w-32 h-32 ${parkedValet ? 'bg-emerald-500/10' : 'bg-primary/10'} rounded-full -mr-16 -mt-16 blur-2xl`} />

                <div className="flex justify-between items-start mb-4 relative z-10">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${parkedValet ? 'bg-emerald-500' : 'bg-primary'} animate-pulse`} />
                    <span className={`text-xs font-bold ${parkedValet ? 'text-emerald-600 dark:text-emerald-400' : 'text-primary'} uppercase tracking-wider`}>
                      {parkedValet ? 'Parked' : 'Valet Active'}
                    </span>
                  </div>
                  <Badge variant="outline" className={`${parkedValet ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30' : 'bg-primary/10 text-primary border-primary/20'} text-[10px] font-bold uppercase`}>
                    {(activeValet || parkedValet)?.status}
                  </Badge>
                </div>

                <div className="flex items-center gap-4 relative z-10">
                  <div className={`w-12 h-12 rounded-2xl bg-card border border-border shadow-sm flex items-center justify-center ${parkedValet ? 'text-emerald-600 dark:text-emerald-400' : 'text-primary'}`}>
                    {parkedValet ? <CheckCircle2 className="w-6 h-6" /> : <Navigation className="w-6 h-6 animate-pulse" />}
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground text-sm">
                      {parkedValet ? 'Vehicle Parked Successfully' :
                        activeValet?.status === 'pending' ? 'Assigning Valet Driver...' :
                          activeValet?.status === 'accepted' ? 'Valet En Route' :
                            activeValet?.status === 'in-progress' ? 'Parking Vehicle' : 'Vehicle Parked'}
                    </h3>
                    <p className="text-xs font-medium text-muted-foreground mt-0.5">
                      {(activeValet || parkedValet)?.driver_id ? 'Driver: Rajesh Kumar' : 'Finding nearest valet'}
                    </p>
                  </div>
                </div>

                {parkedValet && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-4 p-3 bg-emerald-600 rounded-xl flex items-center justify-between text-white shadow-sm"
                  >
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      <span className="text-xs font-bold">Parked at {parkedValet.slot_name}</span>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        toast({
                          title: `Slot ${parkedValet.slot_name} Verified`,
                          description: `Your vehicle photo & parking log at ${parkedValet.location} are attached to your digital ticket.`,
                        })
                      }
                      className="text-white hover:bg-white/15 hover:text-white h-8 text-xs font-semibold"
                    >
                      View Photo
                    </Button>
                  </motion.div>
                )}
              </Card>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Info Cards */}
      <div className="max-w-2xl mx-auto px-4 mt-6 space-y-4">
        {/* Vehicle & Slot Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-3xl">
                {VEHICLE_ICONS[activeSession.vehicle?.type || 'car']}
              </div>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">Vehicle</p>
                <p className="text-lg font-bold text-foreground">
                  {activeSession.vehicle?.number}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Slot</p>
                <p className="text-lg font-bold text-primary">
                  {activeSession.slot?.name}
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Current Amount */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="p-4 bg-success/5 border-success/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Current Charges</p>
                <p className="text-3xl font-bold text-success">
                  ₹{currentAmount.toFixed(2)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Rate</p>
                <p className="text-lg font-semibold text-foreground">
                  ₹{VEHICLE_RATES[activeSession.vehicle?.type || 'car']}/hr
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Warning */}
        {!parkedValet && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="p-4 bg-warning/5 border-warning/20">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Remember your slot
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Your vehicle is parked at slot {activeSession.slot?.name}. Make sure
                    to stop parking before leaving.
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {/* AR Guide Button */}
        <div>
          <Button
            onClick={() => setIsAROpen(true)}
            className="w-full h-13 rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold flex items-center justify-center gap-2.5 shadow-md"
          >
            <Compass className="w-5 h-5" aria-hidden="true" />
            Find My Car (AR Guide)
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {isAROpen && activeSession && (
          <ARTerminal
            targetCoords={{
              lat: activeSession.slot?.lat || 18.5622,
              lng: activeSession.slot?.lng || 73.9167
            }}
            userCoords={userCoords}
            onClose={() => setIsAROpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Stop Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 pb-[max(1rem,env(safe-area-inset-bottom,0px))] bg-card/95 backdrop-blur-lg border-t border-border">
        <div className="max-w-2xl mx-auto">
          <Button
            variant="destructive"
            size="lg"
            className="w-full h-12 rounded-xl font-bold shadow-md"
            onClick={handleStopParking}
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              'Stop Parking & Checkout'
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
