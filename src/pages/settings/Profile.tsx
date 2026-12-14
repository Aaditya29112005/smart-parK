import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Mail, Phone, Save, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useParking } from '@/contexts/ParkingContext';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, setUser } = useParking();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || user.email?.split('@')[0] || '',
        email: user.email || '',
        phone: '+91 98765 43210',
      });
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(() => {
      const updatedUser = { ...user, name: formData.name, email: formData.email, id: user?.id || '' };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));

      toast({
        title: 'Profile Updated',
        description: 'Your changes have been saved.',
      });
      setIsLoading(false);
    }, 500);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="gradient-hero text-white px-4 sm:px-6 pt-6 pb-10">
        <div className="max-w-xl mx-auto">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Go back"
            onClick={() => navigate(-1)}
            className="mb-3 text-white hover:bg-white/15 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-extrabold tracking-tight">Edit Profile</h1>
          <p className="text-white/80 text-sm mt-1">Keep your contact details up to date</p>
        </div>
      </div>

      <div className="max-w-xl mx-auto px-4 sm:px-6 -mt-5 pb-12">
        <Card className="p-6 rounded-3xl shadow-card">
          <div className="flex flex-col items-center mb-6">
            <div className="w-20 h-20 rounded-2xl gradient-primary flex items-center justify-center text-3xl font-extrabold text-white shadow-md">
              {(formData.name || 'U').charAt(0).toUpperCase()}
            </div>
            <p className="text-sm font-semibold text-foreground mt-3">{formData.name || 'Driver'}</p>
            <p className="text-xs text-muted-foreground">{formData.email}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="profile-name" className="text-xs font-semibold text-foreground">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                <Input
                  id="profile-name"
                  autoComplete="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="pl-10 h-11 rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-email" className="text-xs font-semibold text-foreground">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                <Input
                  id="profile-email"
                  type="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="pl-10 h-11 rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-phone" className="text-xs font-semibold text-foreground">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                <Input
                  id="profile-phone"
                  type="tel"
                  autoComplete="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="pl-10 h-11 rounded-xl"
                />
              </div>
            </div>

            <Button type="submit" className="w-full h-11 rounded-xl font-bold mt-2" disabled={isLoading}>
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 mr-2" aria-hidden="true" />}
              Save Changes
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
