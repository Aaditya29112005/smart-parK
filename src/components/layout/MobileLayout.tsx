import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Home, MapPin, Building2, History, Settings, QrCode, LogIn, SlidersHorizontal } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useParking } from '@/contexts/ParkingContext';
import { Button } from '@/components/ui/button';
import { BrandLogo } from '@/components/BrandLogo';
import { ThemeToggle } from '@/components/ThemeToggle';

interface MobileLayoutProps {
  children: ReactNode;
  showNav?: boolean;
}

const authenticatedNavItems = [
  { icon: Home, label: 'Home', mobileLabel: 'Home', path: '/home' },
  { icon: MapPin, label: 'Find Parking', mobileLabel: 'Explore', path: '/find-parking' },
  { icon: Building2, label: 'Rentals', mobileLabel: 'Rentals', path: '/rental-parking' },
  { icon: History, label: 'History', mobileLabel: 'History', path: '/history' },
  { icon: Settings, label: 'Settings', mobileLabel: 'Settings', path: '/settings' },
];

const guestNavItems = [
  { icon: MapPin, label: 'Explore Map', mobileLabel: 'Explore', path: '/find-parking' },
  { icon: SlidersHorizontal, label: 'Filter Hubs', mobileLabel: 'Filter', path: '/search' },
  { icon: Building2, label: 'Rentals', mobileLabel: 'Rentals', path: '/rental-parking' },
  { icon: LogIn, label: 'Sign In', mobileLabel: 'Sign In', path: '/auth' },
];

export function MobileLayout({ children, showNav = true }: MobileLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, activeSession } = useParking();

  const navItems = user ? authenticatedNavItems : guestNavItems;

  const isRouteActive = (path: string) => {
    if (path === '/rental-parking') {
      return location.pathname.startsWith('/rental-parking');
    }
    if (path === '/settings') {
      return location.pathname.startsWith('/settings') || location.pathname === '/wallet';
    }
    if (path === '/find-parking' && user) {
      return location.pathname === '/find-parking' || location.pathname === '/search';
    }
    return location.pathname === path;
  };

  const handleNavClick = (path: string) => {
    if (path === '/auth') {
      const currentRedirect = encodeURIComponent(`${location.pathname}${location.search}`);
      navigate(`/auth?redirect=${currentRedirect}`);
      return;
    }
    navigate(path);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Desktop Top Navigation */}
      {showNav && (
        <header className="nav-bottom-beam hidden md:block sticky top-0 z-50 bg-card/90 backdrop-blur-md border-b border-border">
          <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => navigate(user ? '/home' : '/')}
              className="flex items-center text-left rounded-lg focus-visible:outline-none"
            >
              <BrandLogo size="sm" />
            </button>

            <nav
              aria-label="Primary"
              className="card-border-beam card-border-beam-slow flex items-center gap-1 bg-muted/60 p-1 rounded-full border border-border"
            >
              {navItems
                .filter((item) => item.path !== '/auth')
                .map((item) => {
                  const isActive = isRouteActive(item.path);
                  return (
                    <button
                      key={item.path}
                      type="button"
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => handleNavClick(item.path)}
                      className={cn(
                        "flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all min-h-[34px]",
                        isActive
                          ? "bg-card text-primary shadow-sm border border-border/60"
                          : "text-muted-foreground hover:text-foreground border border-transparent"
                      )}
                    >
                      <item.icon className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
            </nav>

            <div className="flex items-center gap-2">
              <ThemeToggle />
              {!user ? (
                <Button
                  size="sm"
                  onClick={() => handleNavClick('/auth')}
                  className="rounded-lg text-xs font-semibold gap-1.5"
                >
                  <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                  Sign In to Book
                </Button>
              ) : activeSession ? (
                <Button
                  size="sm"
                  onClick={() => navigate('/parking')}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold gap-1.5"
                >
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  Active: {activeSession.slot?.name || 'Session'}
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => navigate('/smart-scan')}
                  className="rounded-lg text-xs font-semibold gap-1.5"
                >
                  <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                  Scan &amp; Park
                </Button>
              )}
            </div>
          </div>
        </header>
      )}

      {/* Main Content */}
      <main className={cn("flex-1", showNav && "pb-20 md:pb-0")}>
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      {showNav && (
        <nav
          aria-label="Mobile navigation"
          className="nav-top-beam md:hidden fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-lg border-t border-border shadow-[0_-4px_20px_rgba(0,0,0,0.06)] z-50 pb-[env(safe-area-inset-bottom,0px)]"
        >
          <div className="flex justify-around items-center h-16 max-w-md mx-auto px-2">
            {navItems.map((item) => {
              const isActive = isRouteActive(item.path);
              return (
                <button
                  key={item.path}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleNavClick(item.path)}
                  className={cn(
                    "flex flex-col items-center justify-center gap-1 min-w-[56px] min-h-[44px] px-2 py-1.5 rounded-xl transition-colors",
                    isActive
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <motion.div whileTap={{ scale: 0.92 }} className="relative flex items-center justify-center">
                    {isActive && (
                      <motion.div
                        layoutId="mobile-nav-indicator"
                        className="absolute -inset-x-3 -inset-y-1 bg-primary/10 rounded-xl"
                        transition={{ type: "spring", stiffness: 500, damping: 35 }}
                      />
                    )}
                    <item.icon className="w-5 h-5 relative z-10" aria-hidden="true" />
                  </motion.div>
                  <span className="text-[11px] font-semibold leading-none">{item.mobileLabel}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
