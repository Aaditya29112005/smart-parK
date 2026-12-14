import { Navigate, useLocation } from 'react-router-dom';
import { useParking } from '@/contexts/ParkingContext';
import { Loader2 } from 'lucide-react';

export default function DriverProtectedRoute({ children }: { children: React.ReactNode }) {
    const { user, isLoading } = useParking();
    const location = useLocation();

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    const isDriver = Boolean(user) && (user?.role === 'driver' || user?.is_valet || user?.role === 'admin' || user?.role === 'super-admin');

    if (!isDriver) {
        const redirect = encodeURIComponent(`${location.pathname}${location.search}`);
        return <Navigate to={`/driver/auth?redirect=${redirect}`} replace />;
    }

    return <>{children}</>;
}
