import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Home, Car, ArrowRight, Loader2, User, Sparkles, Shield, Phone, Building, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useParking } from '@/contexts/ParkingContext';

export default function RentalAuth() {
  const [role, setRole] = useState<'host' | 'driver'>('host');
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [propertyType, setPropertyType] = useState('homeowner');
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  const { toast } = useToast();
  const { setUser } = useParking();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast({ title: 'Missing details', description: 'Please fill in email and password.', variant: 'destructive' });
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setUser({
        id: 'usr-rental-1',
        email: email,
        name: fullName || (role === 'host' ? 'Rajesh Sharma' : 'Driver User'),
        role: role === 'host' ? 'admin' : 'driver',
        is_admin: role === 'host'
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
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden selection:bg-primary selection:text-white">
      {/* Main Glassmorphism Light Card */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-8 shadow-xl relative z-10 space-y-6"
      >
        {/* Brand Logo & Header */}
        <div className="text-center space-y-2">
          <div
            className="inline-flex items-center gap-3 cursor-pointer group mb-2"
            onClick={() => navigate('/rental-parking')}
          >
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white font-black shadow-md shadow-indigo-200 group-hover:rotate-12 transition-transform">
              SP
            </div>
          </div>

          <div className="flex items-center justify-center gap-2">
            <span className="text-2xl font-black tracking-tight text-slate-900">
              Smart Park
            </span>
            <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] uppercase font-bold tracking-widest">
              Rental Portal
            </Badge>
          </div>

          <p className="text-xs text-slate-500 font-medium">
            {role === 'host' ? 'Monetize your unused parking capacity' : 'Find & rent verified parking spots nearby'}
          </p>
        </div>

        {/* Dual Role Selector: Host vs Driver */}
        <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
          <button
            type="button"
            onClick={() => setRole('host')}
            className={`py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              role === 'host'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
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
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Car className="w-3.5 h-3.5" />
            <span>Driver / Renter</span>
          </button>
        </div>

        {/* Form Header Info */}
        <div className="flex items-center justify-between pt-1">
          <h2 className="text-lg font-black text-slate-900">
            {isLogin ? (role === 'host' ? 'Host Sign In' : 'Driver Sign In') : (role === 'host' ? 'Register as Host' : 'Driver Sign Up')}
          </h2>
          <button
            type="button"
            onClick={() => setIsLogin(!isLogin)}
            className="text-xs font-bold text-indigo-600 hover:underline"
          >
            {isLogin ? 'Create Account' : 'Existing User?'}
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-700">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Rajesh Sharma"
                  className="pl-10 h-11 bg-slate-50 border-slate-200 text-xs text-slate-900 rounded-xl"
                  required
                />
              </div>
            </div>
          )}

          {!isLogin && role === 'host' && (
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-700">Property / Parking Type</label>
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 font-medium"
              >
                <option value="homeowner">🏡 Homeowner (Villa Driveway / Garage)</option>
                <option value="apartment">🏬 Apartment / Gated Complex Resident</option>
                <option value="shop">🏪 Shop / Store Owner</option>
                <option value="commercial">🏢 Commercial Lot / Office Operator</option>
              </select>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-700">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="pl-10 h-11 bg-slate-50 border-slate-200 text-xs text-slate-900 rounded-xl"
                required
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-700">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="pl-10 h-11 bg-slate-50 border-slate-200 text-xs text-slate-900 rounded-xl"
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
                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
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
        <div className="pt-2 border-t border-slate-100 text-center">
          <button
            type="button"
            onClick={() => {
              setEmail('host@smartpark.com');
              setPassword('password123');
              setFullName('Rajesh Sharma');
            }}
            className="text-[11px] font-bold text-slate-500 hover:text-indigo-600 transition-colors"
          >
            ⚡ Click to Fill Demo Host Credentials
          </button>
        </div>
      </motion.div>
    </div>
  );
}
