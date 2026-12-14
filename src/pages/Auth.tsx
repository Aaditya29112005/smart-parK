import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Mail,
  Lock,
  ArrowRight,
  Loader2,
  User,
  Shield,
  Building2,
  Eye,
  EyeOff,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useParking } from '@/contexts/ParkingContext';
import { signIn, signUp, signInWithGoogle } from '@/services/authService';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { BrandLogo } from '@/components/BrandLogo';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState(() => searchParams.get('email') || '');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [googleSetupMessage, setGoogleSetupMessage] = useState<string | null>(null);

  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, setUser } = useParking();

  const rawRedirect = searchParams.get('redirect');
  const safeRedirect =
    rawRedirect && rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')
      ? rawRedirect
      : '/home';

  useEffect(() => {
    if (user) {
      const pendingRedirect = sessionStorage.getItem('post_auth_redirect');
      sessionStorage.removeItem('post_auth_redirect');
      const target =
        pendingRedirect && pendingRedirect.startsWith('/') && !pendingRedirect.startsWith('//')
          ? pendingRedirect
          : safeRedirect;
      navigate(target, { replace: true });
    }
  }, [user, navigate, safeRedirect]);

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    setGoogleSetupMessage(null);
    sessionStorage.setItem('post_auth_redirect', safeRedirect);
    try {
      await signInWithGoogle('/auth');
    } catch (error) {
      sessionStorage.removeItem('post_auth_redirect');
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

  const handleDemoUserLogin = () => {
    const demoUser = {
      id: 'demo-user-1',
      email: 'driver@smartpark.com',
      name: 'Demo Driver',
    };
    localStorage.setItem('user', JSON.stringify(demoUser));
    setUser(demoUser);
    toast({
      title: 'Signed in as Demo Driver',
      description: 'You can explore all parking features right away.',
    });
    navigate(safeRedirect);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (isLogin) {
        const { user } = await signIn(email, password);
        setUser({ id: user.id, email: user.email! });
        toast({
          title: 'Welcome back!',
          description: `Signed in as ${email}`,
        });
        navigate(safeRedirect);
      } else {
        await signUp(email, password, fullName);
        toast({
          title: 'Account created',
          description: 'Welcome to Smart Park!',
        });
        const { user } = await signIn(email, password);
        setUser({ id: user.id, email: user.email! });
        navigate(safeRedirect);
      }
    } catch (error) {
      toast({
        title: 'Authentication failed',
        description: error instanceof Error ? error.message : 'Please check your credentials and try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center px-4 py-8 sm:px-6">
      <div className="max-w-5xl w-full mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to home
          </button>
          <ThemeToggle />
        </div>

        <div className="grid md:grid-cols-12 gap-6 items-stretch">
          {/* Left Brand Panel */}
          <div className="hidden md:flex md:col-span-5 rounded-3xl gradient-hero p-8 text-white flex-col justify-between shadow-lg">
            <div className="space-y-6">
              <BrandLogo size="lg" textClassName="text-white text-xl" />

              <div className="space-y-3 pt-4">
                <h1 className="text-3xl font-extrabold leading-tight">
                  Park faster, without the guesswork.
                </h1>
                <p className="text-sm text-white/80 leading-relaxed">
                  Manage your vehicles, view real-time spot availability, and pay automatically on exit.
                </p>
              </div>

              <ul className="space-y-3 text-sm text-white/90 pt-2">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
                  Live map &amp; instant bay reservation
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
                  Contactless QR &amp; plate scan entry
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
                  Transparent hourly &amp; monthly passes
                </li>
              </ul>
            </div>

            <p className="text-xs text-white/70">
              Trusted by drivers across Bengaluru and Pune.
            </p>
          </div>

          {/* Right Auth Form Card */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="md:col-span-7 flex flex-col gap-4"
          >
            <Card className="p-6 sm:p-8 rounded-3xl border-border shadow-card flex-1 flex flex-col justify-between">
              <div>
                {/* Mobile Brand Title */}
                <div className="mb-6 md:hidden">
                  <BrandLogo size="md" />
                </div>

                {/* Mode Switcher Tabs */}
                <div className="flex items-center justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-2xl font-extrabold text-foreground tracking-tight">
                      {isLogin ? 'Welcome back' : 'Create your account'}
                    </h2>
                    <p className="text-sm text-muted-foreground mt-1">
                      {isLogin
                        ? 'Sign in to access your dashboard and bookings.'
                        : 'Get started with Smart Park in under a minute.'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1 p-1 bg-muted rounded-xl mb-5">
                  <button
                    type="button"
                    onClick={() => setIsLogin(true)}
                    className={`py-2 rounded-lg text-sm font-semibold transition-all ${
                      isLogin
                        ? 'bg-card text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsLogin(false)}
                    className={`py-2 rounded-lg text-sm font-semibold transition-all ${
                      !isLogin
                        ? 'bg-card text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Sign Up
                  </button>
                </div>

                {/* Google OAuth Button */}
                <GoogleSignInButton
                  onClick={handleGoogleSignIn}
                  isLoading={isGoogleLoading}
                  disabled={isLoading}
                />

                {googleSetupMessage && (
                  <div className="mt-3 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-900 dark:text-amber-200 space-y-2">
                    <p className="font-bold">Supabase Google Provider Setup Needed</p>
                    <p className="leading-relaxed text-amber-800 dark:text-amber-200/90">
                      Enable <strong>Google</strong> in your Supabase Dashboard under{' '}
                      <a
                        href="https://supabase.com/dashboard/project/rnirwhikfmqmodukmbxr/auth/providers"
                        target="_blank"
                        rel="noreferrer"
                        className="underline font-semibold"
                      >
                        Authentication → Providers
                      </a>{' '}
                      with your Google Client ID &amp; Secret, or test immediately with Demo mode:
                    </p>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={handleDemoUserLogin}
                      className="h-8 text-xs font-semibold bg-card border-amber-500/40 text-foreground hover:bg-amber-500/15"
                    >
                      Continue as Demo Driver
                    </Button>
                  </div>
                )}

                <div className="relative my-5">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2.5 text-muted-foreground font-semibold">
                      or with email
                    </span>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {!isLogin && (
                    <div className="space-y-1.5">
                      <label htmlFor="auth-fullname" className="text-sm font-semibold text-foreground">
                        Full Name
                      </label>
                      <div className="relative">
                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                        <Input
                          id="auth-fullname"
                          type="text"
                          autoComplete="name"
                          placeholder="Aaditya Sharma"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="pl-10 h-11 rounded-xl"
                          required={!isLogin}
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label htmlFor="auth-email" className="text-sm font-semibold text-foreground">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                      <Input
                        id="auth-email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10 h-11 rounded-xl"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="auth-password" className="text-sm font-semibold text-foreground">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                      <Input
                        id="auth-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={isLogin ? 'current-password' : 'new-password'}
                        placeholder="At least 6 characters"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-10 pr-11 h-11 rounded-xl"
                        required
                        minLength={6}
                      />
                      <button
                        type="button"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-muted-foreground hover:text-foreground rounded-lg"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-12 rounded-xl font-bold text-sm mt-2"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        {isLogin ? 'Sign In' : 'Create Account'}
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </span>
                    )}
                  </Button>
                </form>
              </div>

              {/* Clean Secondary Portals */}
              <div className="mt-6 pt-5 border-t border-border grid sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/rental-parking/auth')}
                  className="flex items-center justify-between p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/15 text-left transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <Building2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-bold text-foreground">Rental Marketplace</p>
                      <p className="text-[11px] text-muted-foreground">Host or rent bays</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/admin/login')}
                  className="flex items-center justify-between p-3 rounded-xl border border-border bg-muted/40 hover:bg-muted text-left transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <Shield className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-bold text-foreground">Staff &amp; Operators</p>
                      <p className="text-[11px] text-muted-foreground">Admin &amp; valet login</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0" aria-hidden="true" />
                </button>
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
