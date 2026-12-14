import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Home, Car, ArrowRight, Loader2, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useParking } from '@/contexts/ParkingContext';
import { signInWithGoogle } from '@/services/authService';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { BrandLogo } from '@/components/BrandLogo';

export default function RentalAuth() {
  const [role, setRole] = useState<'host' | 'driver'>('host');
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [propertyType, setPropertyType] = useState('homeowner');
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [googleSetupMessage, setGoogleSetupMessage] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, setUser } = useParking();

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    const pendingRole = sessionStorage.getItem('rental_oauth_role') as 'host' | 'driver' | null;
    if (user && pendingRole) {
      sessionStorage.removeItem('rental_oauth_role');
      setUser({
        ...user,
        role: pendingRole === 'host' ? 'host' : 'driver',
        is_admin: false,
      });
      navigate(pendingRole === 'host' ? '/rental-parking/host/dashboard' : '/rental-parking/search', { replace: true });
    }
  }, [user, setUser, navigate]);

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    setGoogleSetupMessage(null);
    sessionStorage.setItem('rental_oauth_role', role);
    try {
      await signInWithGoogle('/rental-parking/auth');
    } catch (error) {
      sessionStorage.removeItem('rental_oauth_role');
      setIsGoogleLoading(false);
      const message =
        error instanceof Error
          ? error.message
          : 'Make sure Google OAuth is enabled in your Supabase Auth settings.';
      setGoogleSetupMessage(message);
      toast({
        title: 'Google sign-in not enabled yet',
        description: message,
        variant: 'destructive',
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    if (!email || !password) {
      toast({ title: 'Missing details', description: 'Please fill in email and password.', variant: 'destructive' });
      return;
    }

    setIsLoading(true);
    timerRef.current = window.setTimeout(() => {
      setIsLoading(false);
      setUser({
        id: 'usr-rental-1',
        email: email,
        name: fullName || (role === 'host' ? 'Rajesh Sharma' : 'Driver User'),
        role: role === 'host' ? 'host' : 'driver',
        is_admin: false
      });

      toast({
        title: isLogin ? 'Welcome back to Smart Park!' : 'Account Created Successfully!',
        description: role === 'host' ? 'Redirecting to your Parking Host Console...' : 'Redirecting to Rental Marketplace Search...'
      });

      if (role === 'host') {
        navigate('/rental-parking/host/dashboard');
      } else {
        navigate('/rental-parking/search');
      }
    }, 600);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden selection:bg-primary selection:text-white">
      {/* Main Card */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-card border border-border rounded-3xl p-8 shadow-xl relative z-10 space-y-6"
      >
        {/* Brand Logo & Header */}
        <div className="text-center space-y-2">
          <div
            className="inline-flex items-center gap-2.5 cursor-pointer mb-1"
            onClick={() => navigate('/rental-parking')}
          >
            <BrandLogo size="lg" />
            <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25 text-[10px] uppercase font-bold tracking-widest">
              Rental Portal
            </Badge>
          </div>

          <p className="text-xs text-muted-foreground font-medium">
            {role === 'host' ? 'Monetize your unused parking capacity' : 'Find & rent verified parking spots nearby'}
          </p>
        </div>

        {/* Dual Role Selector: Host vs Driver */}
        <div className="grid grid-cols-2 gap-2 bg-muted p-1.5 rounded-2xl border border-border">
          <button
            type="button"
            onClick={() => setRole('host')}
            className={`py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              role === 'host'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>Parking Host</span>
          </button>

          <button
            type="button"
            onClick={() => setRole('driver')}
            className={`py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              role === 'driver'
                ? 'bg-primary text-white shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Car className="w-3.5 h-3.5" />
            <span>Driver / Renter</span>
          </button>
        </div>

        {/* Form Header Info */}
        <div className="flex items-center justify-between pt-1">
          <h2 className="text-lg font-black text-foreground">
            {isLogin ? (role === 'host' ? 'Host Sign In' : 'Driver Sign In') : (role === 'host' ? 'Register as Host' : 'Driver Sign Up')}
          </h2>
          <button
            type="button"
            onClick={() => setIsLogin(!isLogin)}
            className="text-xs font-bold text-primary hover:underline"
          >
            {isLogin ? 'Create Account' : 'Existing User?'}
          </button>
        </div>

        <GoogleSignInButton
          onClick={handleGoogleLogin}
          isLoading={isGoogleLoading}
          disabled={isLoading}
          label={`Continue with Google as ${role === 'host' ? 'Host' : 'Driver'}`}
        />

        {googleSetupMessage && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
            Enable <strong>Google</strong> in{' '}
            <a
              href="https://supabase.com/dashboard/project/rnirwhikfmqmodukmbxr/auth/providers"
              target="_blank"
              rel="noreferrer"
              className="underline font-semibold"
            >
              Supabase Auth Providers
            </a>{' '}
            with your Google OAuth Client ID &amp; Secret to activate Google login.
          </div>
        )}

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-[11px] uppercase">
            <span className="bg-card px-2.5 text-muted-foreground font-semibold">or with email</span>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div className="space-y-1">
              <label htmlFor="rental-fullname" className="text-xs font-semibold text-foreground">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                <Input
                  id="rental-fullname"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Rajesh Sharma"
                  className="pl-10 h-11 bg-muted/40 border-border text-sm text-foreground rounded-xl"
                  required
                />
              </div>
            </div>
          )}

          {!isLogin && role === 'host' && (
            <div className="space-y-1">
              <label htmlFor="rental-property-type" className="text-xs font-semibold text-foreground">Property / Parking Type</label>
              <select
                id="rental-property-type"
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-muted/40 border border-border text-sm text-foreground font-medium"
              >
                <option value="homeowner">Homeowner (Villa Driveway / Garage)</option>
                <option value="apartment">Apartment / Gated Complex Resident</option>
                <option value="shop">Shop / Store Owner</option>
                <option value="commercial">Commercial Lot / Office Operator</option>
              </select>
            </div>
          )}

          <div className="space-y-1">
            <label htmlFor="rental-email" className="text-xs font-semibold text-foreground">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
              <Input
                id="rental-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="pl-10 h-11 bg-muted/40 border-border text-sm text-foreground rounded-xl"
                required
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="rental-password" className="text-xs font-semibold text-foreground">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
              <Input
                id="rental-password"
                type="password"
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="pl-10 h-11 bg-muted/40 border-border text-sm text-foreground rounded-xl"
                required
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className={`w-full h-12 text-xs font-black rounded-xl shadow-md transition-all ${
              role === 'host'
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-primary hover:bg-primary/90 text-white'
            }`}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin mx-auto" />
            ) : (
              <span className="flex items-center justify-center gap-2">
                {isLogin ? `Sign In as ${role === 'host' ? 'Host' : 'Driver'}` : `Create ${role === 'host' ? 'Host' : 'Driver'} Account`}
                <ArrowRight className="w-4 h-4" />
              </span>
            )}
          </Button>
        </form>

        {/* Demo Fast Login Trigger */}
        <div className="pt-2 border-t border-border text-center">
          <button
            type="button"
            onClick={() => {
              setEmail('host@smartpark.com');
              setPassword('password123');
              setFullName('Rajesh Sharma');
            }}
            className="text-[11px] font-bold text-muted-foreground hover:text-primary transition-colors"
          >
            ⚡ Click to Fill Demo Host Credentials
          </button>
        </div>
      </motion.div>
    </div>
  );
}
