import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Check,
  Clock,
  Receipt,
  Home,
  CreditCard,
  Smartphone,
  HandCoins,
  Download,
  Share2,
  Printer,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ParkingSession, VEHICLE_ICONS } from '@/types/parking';
import { format } from 'date-fns';
import { StripePayment } from '@/components/payments/StripePayment';
import { UPIPayment } from '@/components/payments/UPIPayment';
import { CashPayment } from '@/components/payments/CashPayment';
import { MobileLayout } from '@/components/layout/MobileLayout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FeedbackDialog } from '@/components/parking/FeedbackDialog';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useParking } from '@/contexts/ParkingContext';
import { STORAGE_KEYS, safeReadJSON } from '@/lib/storage';

function formatDuration(startTime: string, endTime: string): string {
  const start = new Date(startTime).getTime();
  const end = new Date(endTime).getTime();
  const diffInSeconds = Math.max(0, Math.floor((end - start) / 1000));

  const hours = Math.floor(diffInSeconds / 3600);
  const minutes = Math.floor((diffInSeconds % 3600) / 60);
  const seconds = diffInSeconds % 60;

  if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`;
  if (minutes > 0) return `${minutes}m ${seconds}s`;
  return `${seconds}s`;
}

export default function BillPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const { setHistory, walletBalance, payWithWallet } = useParking();

  const [session] = useState<ParkingSession | undefined>(() => {
    const stateSession = (location.state as { session?: ParkingSession } | null)?.session;
    if (stateSession) return stateSession;
    return safeReadJSON<ParkingSession | undefined>(STORAGE_KEYS.PENDING_BILL, undefined);
  });

  const [isPaid, setIsPaid] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'cash' | 'wallet'>('card');
  const feedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!session) {
      navigate('/home');
    }
  }, [session, navigate]);

  const handlePaymentSuccess = (method: 'card' | 'upi' | 'cash' | 'wallet') => {
    if (!session) return;
    setPaymentMethod(method);
    setIsPaid(true);
    localStorage.removeItem(STORAGE_KEYS.PENDING_BILL);

    const finalizedSession: ParkingSession = {
      ...session,
      status: 'completed',
      payment_method: method,
    };
    setHistory((prev) =>
      prev.some((item) => item.id === finalizedSession.id) ? prev : [finalizedSession, ...prev]
    );

    feedbackTimerRef.current = window.setTimeout(() => {
      setShowFeedback(true);
    }, 1500);
  };

  const handleWalletPay = () => {
    if (!session) return;
    const total = session.amount || 0;
    if (walletBalance < total) {
      toast({
        title: 'Insufficient Wallet Balance',
        description: `Need ₹${total.toFixed(2)} (Available: ₹${walletBalance.toFixed(2)}). Top up or use UPI/Card.`,
        variant: 'destructive',
      });
      return;
    }
    const ok = payWithWallet(total, `${session.location_name || 'Parking'} (Slot ${session.slot?.name || 'Bay'})`);
    if (ok) {
      toast({ title: 'Paid from Smart Park Wallet' });
      handlePaymentSuccess('wallet');
    }
  };

  const handleShareReceipt = async () => {
    if (!session) return;
    const summary = `Smart Park Receipt #${session.id.slice(-8).toUpperCase()} — ₹${(session.amount || 0).toFixed(2)} (${session.vehicle?.number}, Slot ${session.slot?.name})`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Smart Park Receipt', text: summary });
      } else {
        await navigator.clipboard.writeText(summary);
        toast({ title: 'Receipt copied to clipboard' });
      }
    } catch {
      toast({ title: 'Receipt summary ready', description: summary });
    }
  };

  if (!session) return null;

  const totalAmount = session.amount || 0;
  // Inclusive 18% GST breakdown: basePrice + 18% GST = totalAmount
  const basePrice = Math.round((totalAmount / 1.18) * 100) / 100;
  const gst = Math.round((totalAmount - basePrice) * 100) / 100;

  if (!isPaid) {
    return (
      <MobileLayout>
        <div className="min-h-screen bg-background">
          <div className="gradient-hero text-white px-4 sm:px-6 pt-8 pb-12">
            <div className="max-w-lg mx-auto text-center space-y-2">
              <p className="text-white/75 text-xs font-bold uppercase tracking-wider">Checkout</p>
              <h1 className="text-2xl font-extrabold">Payment Due</h1>
              <div className="py-2">
                <span className="text-5xl font-extrabold tracking-tight">₹{totalAmount.toFixed(2)}</span>
              </div>
              <div className="inline-flex items-center gap-2 text-xs bg-white/15 backdrop-blur-md px-3.5 py-1.5 rounded-full font-semibold">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                Duration: {formatDuration(session.start_time, session.end_time || new Date().toISOString())}
              </div>
            </div>
          </div>

          <div className="max-w-lg mx-auto px-4 -mt-6 pb-12 space-y-5">
            <Card className="p-5 rounded-3xl border-border shadow-card space-y-5">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-primary" aria-hidden="true" />
                <h2 className="text-base font-extrabold text-foreground">Choose Payment Method</h2>
              </div>

              <Tabs value={paymentMethod} onValueChange={(val) => setPaymentMethod(val as 'card' | 'upi' | 'cash' | 'wallet')}>
                <TabsList className="grid grid-cols-4 w-full h-11 rounded-xl">
                  <TabsTrigger value="card" className="gap-1 rounded-lg text-xs font-semibold">
                    <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                    Card
                  </TabsTrigger>
                  <TabsTrigger value="upi" className="gap-1 rounded-lg text-xs font-semibold">
                    <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                    UPI
                  </TabsTrigger>
                  <TabsTrigger value="wallet" className="gap-1 rounded-lg text-xs font-semibold">
                    <Wallet className="w-3.5 h-3.5" aria-hidden="true" />
                    Wallet
                  </TabsTrigger>
                  <TabsTrigger value="cash" className="gap-1 rounded-lg text-xs font-semibold">
                    <HandCoins className="w-3.5 h-3.5" aria-hidden="true" />
                    Cash
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="card" className="space-y-4 pt-3">
                  {/* Saved Card Quick Pay */}
                  <button
                    type="button"
                    onClick={() => handlePaymentSuccess('card')}
                    className="w-full text-left relative rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 p-5 text-white shadow-lg border border-white/10 group hover:opacity-95 transition-opacity"
                  >
                    <div className="flex justify-between items-start mb-6">
                      <span className="text-xs font-semibold bg-white/15 px-2.5 py-1 rounded-full">
                        Saved Card — Tap to Pay
                      </span>
                      <span className="font-bold italic text-lg">VISA</span>
                    </div>
                    <p className="text-base font-mono tracking-[0.2em]">•••• •••• •••• 4242</p>
                    <div className="flex justify-between items-end mt-2 text-xs text-white/60">
                      <span>Default Card</span>
                      <span>Exp 12/28</span>
                    </div>
                  </button>

                  <div className="relative py-1">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-border" />
                    </div>
                    <div className="relative flex justify-center text-xs">
                      <span className="bg-card px-2 text-muted-foreground font-medium">Or enter another card</span>
                    </div>
                  </div>

                  <StripePayment
                    amount={totalAmount}
                    onSuccess={() => handlePaymentSuccess('card')}
                  />
                </TabsContent>

                <TabsContent value="upi" className="pt-3">
                  <UPIPayment
                    amount={totalAmount}
                    onSuccess={() => handlePaymentSuccess('upi')}
                  />
                </TabsContent>

                <TabsContent value="wallet" className="pt-3">
                  <Card className="p-5 rounded-2xl border-border space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Smart Park Wallet</p>
                        <p className="text-2xl font-extrabold text-foreground mt-0.5">₹{walletBalance.toFixed(2)}</p>
                      </div>
                      <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                        <Wallet className="w-5 h-5" />
                      </div>
                    </div>
                    {walletBalance >= totalAmount ? (
                      <Button onClick={handleWalletPay} className="w-full h-11 font-bold rounded-xl">
                        Pay ₹{totalAmount.toFixed(2)} Instantly
                      </Button>
                    ) : (
                      <div className="space-y-2.5">
                        <p className="text-xs text-destructive font-medium">
                          Balance is ₹{(totalAmount - walletBalance).toFixed(2)} short for this receipt.
                        </p>
                        <Button variant="outline" onClick={() => navigate('/wallet')} className="w-full h-10 font-semibold rounded-xl">
                          Top Up Wallet
                        </Button>
                      </div>
                    )}
                  </Card>
                </TabsContent>

                <TabsContent value="cash" className="pt-3">
                  <CashPayment
                    amount={totalAmount}
                    onSuccess={() => handlePaymentSuccess('cash')}
                  />
                </TabsContent>
              </Tabs>
            </Card>

            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <ShieldCheck className="w-4 h-4 text-emerald-600" aria-hidden="true" />
              <span className="text-xs font-medium">Encrypted 256-bit SSL Checkout</span>
            </div>
          </div>
        </div>
      </MobileLayout>
    );
  }

  return (
    <MobileLayout>
      <div className="min-h-screen bg-background">
        <Dialog open={showFeedback} onOpenChange={setShowFeedback}>
          <DialogContent className="p-0 border-0 bg-transparent shadow-none max-w-sm">
            <FeedbackDialog
              onClose={() => setShowFeedback(false)}
              onSubmit={(rating, comment) => {
                console.log('Feedback submitted:', { rating, comment });
              }}
            />
          </DialogContent>
        </Dialog>

        <div className="max-w-md mx-auto px-4 py-8 space-y-5">
          <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}>
            <Card className="relative overflow-hidden border-border shadow-xl bg-card rounded-3xl">
              <div className="h-2 bg-gradient-to-r from-primary via-indigo-500 to-emerald-500" />

              <div className="p-6 sm:p-7 space-y-6">
                <div className="flex flex-col items-center text-center space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-md">
                    <Check className="w-7 h-7" strokeWidth={3} aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-xl font-extrabold text-foreground">Payment Confirmed</h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Paid via {paymentMethod.toUpperCase()}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-y-4 gap-x-6 py-4 border-y border-dashed border-border text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground">Receipt ID</p>
                    <p className="font-bold text-foreground">#{session.id.slice(-8).toUpperCase()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Date</p>
                    <p className="font-bold text-foreground">{format(new Date(), 'dd MMM yyyy')}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Vehicle</p>
                    <p className="font-bold text-foreground">
                      {VEHICLE_ICONS[session.vehicle?.type || 'car']} {session.vehicle?.number}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Slot</p>
                    <p className="font-bold text-foreground">{session.slot?.name}</p>
                  </div>
                </div>

                <div className="flex justify-between items-center bg-muted/50 p-3.5 rounded-2xl text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground">Duration</p>
                    <p className="font-bold text-foreground">
                      {session.end_time ? formatDuration(session.start_time, session.end_time) : 'N/A'}
                    </p>
                  </div>
                  <div className="text-right text-xs text-muted-foreground space-y-0.5">
                    <p>In: {format(new Date(session.start_time), 'h:mm a')}</p>
                    <p>Out: {session.end_time ? format(new Date(session.end_time), 'h:mm a') : 'N/A'}</p>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Base Parking Fee</span>
                    <span className="font-semibold">₹{basePrice.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">GST (18%)</span>
                    <span className="font-semibold">₹{gst.toFixed(2)}</span>
                  </div>
                  <div className="border-t border-border pt-2.5 flex justify-between items-center">
                    <span className="font-extrabold text-foreground">Total Paid</span>
                    <span className="text-2xl font-extrabold text-primary">₹{totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>

          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              className="h-11 rounded-xl font-semibold"
              onClick={() => window.print()}
            >
              <Download className="w-4 h-4 mr-2" aria-hidden="true" />
              Save PDF
            </Button>
            <Button
              variant="outline"
              className="h-11 rounded-xl font-semibold"
              onClick={handleShareReceipt}
            >
              <Share2 className="w-4 h-4 mr-2" aria-hidden="true" />
              Share
            </Button>
            <Button
              variant="gradient"
              size="lg"
              className="col-span-2 h-12 rounded-xl font-bold"
              onClick={() => navigate('/home')}
            >
              <Home className="w-4 h-4 mr-2" aria-hidden="true" />
              Back to Home
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="col-span-2 text-xs text-muted-foreground"
              onClick={() => window.print()}
            >
              <Printer className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
              Print Receipt
            </Button>
          </div>
        </div>
      </div>
    </MobileLayout>
  );
}
