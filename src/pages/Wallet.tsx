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

  const handleAddMoney = () => {
    if (isToppingUp) return;
    setIsToppingUp(true);
    toast({
      title: 'Processing top-up...',
      description: 'Adding ₹500 to your Smart Park wallet',
    });
    timerRef.current = window.setTimeout(() => {
      topUpWallet(500, 'Wallet Top-up');
      setIsToppingUp(false);
      toast({
        title: 'Wallet Updated',
        description: '₹500 added to your persistent balance.',
      });
    }, 600);
  };

  return (
    <MobileLayout>
      <div className="min-h-screen bg-background">
        <div className="gradient-hero px-4 sm:px-6 pt-6 pb-12 text-white">
          <div className="max-w-2xl mx-auto">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Go back"
              onClick={() => navigate(-1)}
              className="mb-3 text-white hover:bg-white/15 hover:text-white"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-2xl font-extrabold tracking-tight">My Wallet</h1>
              <div className="p-2.5 bg-white/15 rounded-xl">
                <WalletIcon className="w-5 h-5" aria-hidden="true" />
              </div>
            </div>

            <div className="text-center py-2">
              <p className="text-white/75 text-xs font-semibold uppercase tracking-wider">Available Balance</p>
              <h2 className="text-4xl font-extrabold mt-1">₹{walletBalance.toFixed(2)}</h2>
            </div>
          </div>
        </div>

        <div className="max-w-2xl mx-auto px-4 sm:px-6 -mt-6 pb-12">
          <div className="grid grid-cols-2 gap-3 mb-7">
            <Button
              size="lg"
              disabled={isToppingUp}
              className="h-12 rounded-xl shadow-md bg-card text-foreground hover:bg-secondary border border-border font-semibold"
              onClick={handleAddMoney}
            >
              {isToppingUp ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin text-primary" aria-hidden="true" />
              ) : (
                <Plus className="w-4 h-4 mr-2 text-primary" aria-hidden="true" />
              )}
              {isToppingUp ? 'Adding...' : 'Add ₹500'}
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-12 rounded-xl shadow-md bg-card text-foreground hover:bg-secondary font-semibold"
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
              Withdraw
            </Button>
          </div>

          <h3 className="font-bold text-base mb-3 flex items-center gap-2 text-foreground">
            <History className="w-4 h-4 text-primary" aria-hidden="true" />
            Recent Transactions
          </h3>

          <div className="space-y-3">
            {walletTransactions.map((tx) => {
              const isCredit = tx.type === 'credit';
              return (
                <Card key={tx.id} className="p-4 flex items-center justify-between rounded-2xl">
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
                    className={`font-bold text-sm ${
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
    </MobileLayout>
  );
}
