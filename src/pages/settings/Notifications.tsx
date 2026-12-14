import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell, Calendar, Percent, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Card } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

export default function NotificationsPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [settings, setSettings] = useState({
    parkingReminders: true,
    paymentAlerts: true,
    promotions: false,
    securityAlerts: true,
  });

  const handleToggle = (key: keyof typeof settings) => {
    setSettings((prev) => {
      const newState = { ...prev, [key]: !prev[key] };
      toast({
        title: 'Preferences Saved',
        description: 'Notification settings updated.',
        duration: 1500,
      });
      return newState;
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="gradient-hero text-white px-4 sm:px-6 pt-6 pb-8">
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
          <h1 className="text-2xl font-extrabold tracking-tight">Notifications &amp; Privacy</h1>
          <p className="text-white/80 text-sm mt-1">Choose which alerts you receive</p>
        </div>
      </div>

      <div className="max-w-xl mx-auto px-4 sm:px-6 -mt-4 pb-12">
        <Card className="p-0 overflow-hidden divide-y divide-border rounded-2xl shadow-card">
          {[
            {
              key: 'parkingReminders' as const,
              icon: Calendar,
              color: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
              title: 'Parking Reminders',
              desc: 'Alert 15 mins before scheduled time expires',
            },
            {
              key: 'paymentAlerts' as const,
              icon: Bell,
              color: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
              title: 'Payment Alerts',
              desc: 'Instant receipts and checkout confirmations',
            },
            {
              key: 'promotions' as const,
              icon: Percent,
              color: 'bg-purple-500/15 text-purple-600 dark:text-purple-400',
              title: 'Offers & Discounts',
              desc: 'Monthly pass savings and event parking alerts',
            },
            {
              key: 'securityAlerts' as const,
              icon: Shield,
              color: 'bg-red-500/15 text-red-600 dark:text-red-400',
              title: 'Security Alerts',
              desc: 'New sign-ins and account activity notifications',
            },
          ].map((item) => (
            <div key={item.key} className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${item.color}`}>
                  <item.icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-foreground">{item.title}</h3>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
              </div>
              <Switch
                aria-label={item.title}
                checked={settings[item.key]}
                onCheckedChange={() => handleToggle(item.key)}
              />
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
