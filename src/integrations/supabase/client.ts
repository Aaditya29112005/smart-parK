// Re-export the single unified Supabase client so auth state is never duplicated across GoTrueClient instances.
export { supabase, isSupabaseConfigured } from '@/lib/supabase';
export type { Database } from '@/lib/supabase';
