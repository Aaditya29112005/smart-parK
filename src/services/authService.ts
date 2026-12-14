import { supabase } from '@/lib/supabase';
import { clearAuthStorage } from '@/lib/storage';
import { UserRole } from '@/types/parking';
import type { AuthChangeEvent, User as SupabaseUser } from '@supabase/supabase-js';

export interface AuthUser {
    id: string;
    email: string;
    name?: string;
    role?: UserRole;
    is_admin?: boolean;
    is_valet?: boolean;
}

function mapSupabaseUser(user: SupabaseUser): AuthUser {
    const metadata = user.user_metadata || {};
    const appMeta = user.app_metadata || {};
    const role = (appMeta.role || metadata.role || 'user') as UserRole;
    return {
        id: user.id,
        email: user.email || '',
        name: metadata.full_name || metadata.name || user.email?.split('@')[0],
        role,
        is_admin: role === 'admin' || role === 'super-admin',
        is_valet: role === 'driver',
    };
}

// Sign up new user
export async function signUp(email: string, password: string, fullName: string) {
    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                full_name: fullName,
            },
        },
    });

    if (error) throw error;
    return data;
}

// Sign in existing user
export async function signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (error) throw error;
    return data;
}

// Check if Google OAuth provider is enabled in Supabase
export async function isGoogleProviderEnabled(): Promise<boolean> {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseAnonKey) return false;

    try {
        const res = await fetch(`${supabaseUrl}/auth/v1/settings`, {
            headers: { apikey: supabaseAnonKey },
        });
        if (!res.ok) return true; // Let OAuth proceed if settings endpoint is restricted
        const settings = await res.json();
        return Boolean(settings?.external?.google);
    } catch {
        return true;
    }
}

// Sign in with Google OAuth
export async function signInWithGoogle(redirectPath = '/home') {
    const enabled = await isGoogleProviderEnabled();
    if (!enabled) {
        throw new Error(
            'Google provider is not enabled in Supabase yet. Enable it under Authentication → Providers → Google in your Supabase Dashboard.'
        );
    }

    const redirectTo = `${window.location.origin}${redirectPath}`;
    const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
            redirectTo,
            queryParams: {
                access_type: 'offline',
                prompt: 'select_account',
            },
        },
    });

    if (error) throw error;
    return data;
}

// Sign out
export async function signOut() {
    clearAuthStorage();
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
}

// Get current user (checking local/URL session first for instant OAuth callback hydration)
export async function getCurrentUser(): Promise<AuthUser | null> {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
        return mapSupabaseUser(session.user);
    }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    return mapSupabaseUser(user);
}

// Listen to auth changes (preserving event name so local/demo sessions aren't wiped on INITIAL_SESSION)
export function onAuthStateChange(
    callback: (user: AuthUser | null, event: AuthChangeEvent) => void
) {
    return supabase.auth.onAuthStateChange((event, session) => {
        if (session?.user) {
            callback(mapSupabaseUser(session.user), event);
        } else {
            callback(null, event);
        }
    });
}
