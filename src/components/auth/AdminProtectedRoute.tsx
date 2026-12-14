import { Navigate, useLocation } from 'react-router-dom';
import { useParking } from '@/contexts/ParkingContext';
import { Loader2 } from 'lucide-react';

export default function AdminProtectedRoute({
    children,
    requireSuperAdmin = false,
}: {
    children: React.ReactNode;
    requireSuperAdmin?: boolean;
}) {
    const { user, isLoading } = useParking();
    const location = useLocation();

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    // Require an active authenticated admin/super-admin user; never trust dangling flags when user is null
    const isSuperAdmin =
        Boolean(user) &&
        (user?.role === 'super-admin' || localStorage.getItem('is_super_admin') === 'true');
    const isAdmin =
        Boolean(user) &&
        (user?.role === 'admin' ||
            user?.role === 'super-admin' ||
            (user?.role !== 'host' && user?.role !== 'driver' && localStorage.getItem('is_admin') === 'true'));

    if (!isAdmin) {
        const redirect = encodeURIComponent(`${location.pathname}${location.search}`);
        return <Navigate to={`/admin/login?redirect=${redirect}`} replace />;
    }

    if (requireSuperAdmin && !isSuperAdmin) {
        return <Navigate to="/admin" replace />;
    }

    return <>{children}</>;
}
