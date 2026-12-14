import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useParking } from '@/contexts/ParkingContext';
import { useToast } from '@/hooks/use-toast';

/**
 * Handles Supabase OAuth callback hashes/queries globally inside BrowserRouter.
 * Ensures Google OAuth sign-in completes cleanly even if Supabase redirects back
 * to the root Site URL (`/`) instead of `/auth` or `/rental-parking/auth`.
 */
export function OAuthCallbackHandler() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, setUser, isLoading } = useParking();
  const { toast } = useToast();
  const handledRef = useRef(false);

  // Surface OAuth provider errors cleanly and strip error fragments from URL
  useEffect(() => {
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const queryParams = new URLSearchParams(location.search);
    const err = hashParams.get('error') || queryParams.get('error');
    const errDesc =
      hashParams.get('error_description') ||
      queryParams.get('error_description') ||
      err;

    if (errDesc) {
      sessionStorage.removeItem('post_auth_redirect');
      sessionStorage.removeItem('rental_oauth_role');
      toast({
        title: 'Google sign-in could not complete',
        description: decodeURIComponent(errDesc.replace(/\+/g, ' ')),
        variant: 'destructive',
      });
      window.history.replaceState({}, document.title, location.pathname);
    }
  }, [location.pathname, location.search, toast]);

  // Complete pending post-OAuth routing and scrub access_token fragments once session hydrates
  useEffect(() => {
    if (isLoading || !user) return;

    const hasOAuthHash =
      window.location.hash.includes('access_token=') ||
      window.location.hash.includes('refresh_token=');
    const hasOAuthCode = new URLSearchParams(location.search).has('code');
    const pendingRole = sessionStorage.getItem('rental_oauth_role') as 'host' | 'driver' | null;
    const pendingRedirect = sessionStorage.getItem('post_auth_redirect');

    if (hasOAuthHash || hasOAuthCode) {
      window.history.replaceState({}, document.title, location.pathname);
    }

    if (handledRef.current && !pendingRole && !pendingRedirect) return;

    if (pendingRole) {
      handledRef.current = true;
      sessionStorage.removeItem('rental_oauth_role');
      sessionStorage.removeItem('post_auth_redirect');
      const nextRole = pendingRole === 'host' ? 'host' : 'driver';
      if (user.role !== nextRole) {
        setUser({ ...user, role: nextRole, is_admin: false });
      }
      const target =
        nextRole === 'host' ? '/rental-parking/host/dashboard' : '/rental-parking/search';
      if (location.pathname !== target) {
        navigate(target, { replace: true });
      }
      return;
    }

    if (pendingRedirect) {
      handledRef.current = true;
      sessionStorage.removeItem('post_auth_redirect');
      const safeTarget =
        pendingRedirect.startsWith('/') && !pendingRedirect.startsWith('//')
          ? pendingRedirect
          : '/home';
      if (location.pathname !== safeTarget) {
        navigate(safeTarget, { replace: true });
      }
      return;
    }

    // Fallback: if Google OAuth landed directly on `/` with tokens and no stored route
    if ((hasOAuthHash || hasOAuthCode) && location.pathname === '/') {
      handledRef.current = true;
      toast({
        title: `Welcome, ${user.name || user.email}`,
        description: 'Signed in with Google.',
      });
      navigate('/home', { replace: true });
    }
  }, [isLoading, user, location.pathname, location.search, navigate, setUser, toast]);

  return null;
}
