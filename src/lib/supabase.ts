import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '../config';

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

let client: SupabaseClient | null = null;

/**
 * Returns a shared Supabase browser client when SUPABASE_URL and SUPABASE_ANON_KEY
 * are filled in src/config.ts (or VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).
 * Returns null when unconfigured so the app falls back gracefully.
 *
 * Expected Supabase schema (enable RLS on both tables):
 * - public.orders: id (uuid pk default gen_random_uuid()), created_at (timestamptz),
 *   name (text), discord_username (text), email (text nullable), package_id (text),
 *   package_name (text), total_bdt (int), advance_bdt (int), bkash_trx_id (text),
 *   message (text nullable), status (text default 'pending'), session_id (text nullable)
 * - public.site_events: id (uuid pk default gen_random_uuid()), created_at (timestamptz),
 *   event_name (text), session_id (text), package_id (text nullable),
 *   page_path (text nullable), metadata (jsonb nullable)
 * - RPC: public.is_admin() returns boolean (checks auth.uid() against admin table)
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) {
    return null;
  }
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    });
  }
  return client;
}
