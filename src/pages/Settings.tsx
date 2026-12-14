import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { User, LogOut, Bell, Shield, HelpCircle, ChevronRight, Wallet } from 'lucide-react';
import { MobileLayout } from '@/components/layout/MobileLayout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useParking } from '@/contexts/ParkingContext';
import { useToast } from '@/hooks/use-toast';
import { signOut } from '@/services/authService';
import { ThemeSelector } from '@/components/ThemeToggle';

const settingsItems = [
  { icon: User, label: 'Profile', description: 'Manage your account', action: '/settings/profile' },
  { icon: Wallet, label: 'Wallet', description: 'Balance & Transactions', action: '/wallet' },
  { icon: Bell, label: 'Notifications', description: 'Parking reminders & updates', action: '/settings/notifications' },
  { icon: Shield, label: 'Privacy & Security', description: 'Password & permissions', action: '/settings/notifications' },
  { icon: HelpCircle, label: 'Help & Support', description: 'FAQs & contact us', action: '/settings/support' },
];

export default function SettingsPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, setUser } = useParking();

  // Removed local auth check in favor of ProtectedRoute

  const handleLogout = async () => {
    try {
      await signOut();
    } catch {
      // Ignore if session already cleared
    }
    setUser(null);
    toast({ title: 'Logged out successfully' });
    navigate('/auth');
  };

  const handleSettingClick = (action: string) => {
    navigate(action);
  };

  return (
    <MobileLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-14 space-y-6">
        <div className="card-border-beam rounded-3xl gradient-midnight-blue text-white p-6 sm:p-8 border border-blue-950/60 shadow-xl">
          <p className="font-spec text-[11px] uppercase tracking-[0.14em] text-blue-200">
            SYS.ACCOUNT // PREFERENCES
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">Settings</h1>
          <p className="text-blue-100/80 text-xs sm:text-sm mt-1">
            Manage your account profile, wallet access, appearance, and notifications
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Account Card & Appearance Selector */}
          <div className="lg:col-span-5 space-y-4">
            <Card className="card-border-beam p-5 rounded-2xl">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center text-xl text-primary-foreground font-bold shrink-0">
                  {user?.email?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-foreground capitalize truncate">
                    {user?.name || user?.email?.split('@')[0] || 'User'}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                </div>
                <div className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-semibold shrink-0">
                  Verified
                </div>
              </div>
            </Card>

            <Card className="card-border-beam p-5 rounded-2xl space-y-3">
              <div>
                <p className="font-semibold text-sm text-foreground">Appearance</p>
                <p className="text-xs text-muted-foreground">Choose Light, Dark, or System theme</p>
              </div>
              <ThemeSelector />
            </Card>

            <Button
              variant="outline"
              size="lg"
              className="w-full text-destructive border-destructive/30 hover:bg-destructive/10 rounded-2xl"
              onClick={handleLogout}
            >
              <LogOut className="w-5 h-5 mr-2" />
              Log Out
            </Button>

            <p className="text-center lg:text-left text-xs text-muted-foreground">
              Smart Parking v1.0.0
            </p>
          </div>

          {/* Right Column: Settings Navigation */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
            >
              <Card className="card-border-beam divide-y divide-border rounded-2xl overflow-hidden">
                {settingsItems.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleSettingClick(item.action)}
                    className="w-full flex items-center gap-4 p-4 sm:p-5 hover:bg-muted/50 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <item.icon className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="font-semibold text-foreground">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.description}</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </button>
                ))}
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </MobileLayout>
  );
}
