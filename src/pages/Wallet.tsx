import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Wallet as WalletIcon, Plus, ArrowUpRight, History, Car, Loader2 } from 'lucide-react';
import { MobileLayout } from '@/components/layout/MobileLayout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useParking } from '@/contexts/ParkingContext';

export default function WalletPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { walletBalance, walletTransactions, topUpWallet } = useParking();
  const [isToppingUp, setIsToppingUp] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleAddMoney = (amount = 500) => {
    if (isToppingUp) return;
    setIsToppingUp(true);
    toast({
      title: 'Processing top-up...',
      description: `Adding ₹${amount} to your Smart Park wallet`,
    });
    timerRef.current = window.setTimeout(() => {
      topUpWallet(amount, 'Wallet Top-up');
      setIsToppingUp(false);
      toast({
        title: 'Wallet Updated',
        description: `₹${amount} added to your persistent balance.`,
      });
    }, 600);
  };

  const progressRatio = Math.min(1, Math.max(0.15, walletBalance / 2500));
  const activeBars = Math.max(2, Math.round(progressRatio * 18));

  return (
    <MobileLayout>
      <div className="min-h-screen bg-background max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-14 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              aria-label="Go back"
              onClick={() => navigate(-1)}
              className="rounded-xl"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-foreground">My Wallet</h1>
              <p className="text-xs text-muted-foreground">Instant auto-pay balance &amp; transaction ledger</p>
            </div>
          </div>
          <div className="p-2.5 bg-primary/10 text-primary rounded-xl">
            <WalletIcon className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Left: Dark-Blue Wallet Balance Card + Top-Up Controls */}
          <div className="lg:col-span-5 space-y-4">
            <Card className="card-border-beam card-border-beam-emerald overflow-hidden rounded-3xl gradient-midnight-blue border border-blue-950/60 text-white p-6 shadow-xl space-y-5">
              <div>
                <p className="font-spec text-[11px] uppercase tracking-[0.14em] text-blue-200">
                  Available Balance
                </p>
                <h2 className="text-4xl font-extrabold tabular-nums mt-1">₹{walletBalance.toFixed(2)}</h2>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-spec text-blue-200/80">
                  <span>₹0</span>
                  <span>₹1,250</span>
                  <span>₹2,500+</span>
                </div>
                <div className="grid gap-1 h-7" style={{ gridTemplateColumns: 'repeat(18, minmax(0, 1fr))' }}>
                  {Array.from({ length: 18 }).map((_, i) => (
                    <span
                      key={i}
                      className={`rounded-sm ${
                        i < activeBars
                          ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.45)]'
                          : 'bg-white/15'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-center text-xs font-semibold text-emerald-300">
                  {Math.round(progressRatio * 100)}% Fast-Exit Ready
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[250, 500, 1000].map((amt) => (
                  <Button
                    key={amt}
                    size="sm"
                    disabled={isToppingUp}
                    onClick={() => handleAddMoney(amt)}
                    className="h-10 rounded-xl bg-white text-[#0b2447] hover:bg-slate-100 font-bold text-xs"
                  >
                    {isToppingUp ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : `+ ₹${amt}`}
                  </Button>
                ))}
              </div>
            </Card>

            <Button
              size="lg"
              variant="outline"
              className="w-full h-12 rounded-2xl shadow-sm bg-card text-foreground hover:bg-secondary font-semibold"
              onClick={() =>
                toast({
                  title: walletBalance >= 1000 ? 'Withdrawal Requested' : 'Minimum ₹1,000 Required',
                  description:
                    walletBalance >= 1000
                      ? 'Bank transfer initiated. Expect funds within 24 hours.'
                      : 'Minimum ₹1,000 balance required for bank withdrawal.',
                })
              }
            >
              <ArrowUpRight className="w-4 h-4 mr-2" aria-hidden="true" />
              Withdraw to Bank
            </Button>
          </div>

          {/* Right: Transaction Ledger */}
          <div className="lg:col-span-7 space-y-3">
            <h3 className="font-bold text-base flex items-center gap-2 text-foreground">
              <History className="w-4 h-4 text-primary" aria-hidden="true" />
              Recent Transactions
            </h3>

            <div className="space-y-3">
              {walletTransactions.map((tx) => {
                const isCredit = tx.type === 'credit';
                return (
                  <Card key={tx.id} className="card-border-beam p-4 flex items-center justify-between rounded-2xl">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          isCredit
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : 'bg-red-500/15 text-red-600 dark:text-red-400'
                        }`}
                      >
                        {isCredit ? <Plus className="w-4 h-4" aria-hidden="true" /> : <Car className="w-4 h-4" aria-hidden="true" />}
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-foreground">{tx.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(tx.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                        </p>
                      </div>
                    </div>
                    <p
                      className={`font-bold text-sm tabular-nums ${
                        isCredit ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {isCredit ? '+' : '-'} ₹{tx.amount.toFixed(2)}
                    </p>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </MobileLayout>
  );
}
