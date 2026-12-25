import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './types';
import { getPublicSupabaseEnv, getServerSupabaseServiceRoleKey } from './env';

/**
 * Cookie-free public anonymous Supabase client safe for SSG, ISR, and API read routes.
 * Respects all Row Level Security policies as the `anon` role.
 */
export function createSupabasePublicServerClient(): SupabaseClient<Database> | null {
  const env = getPublicSupabaseEnv();
  if (!env) return null;

  return createClient<Database>(env.url, env.anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

/**
 * Cookie-aware Supabase SSR client for Server Components / Route Handlers requiring auth sessions.
 * Dynamically imports `next/headers` so non-Next test runners can import other helpers safely.
 */
export async function createSupabaseSSRClient(): Promise<SupabaseClient<Database> | null> {
  const env = getPublicSupabaseEnv();
  if (!env) return null;

  const { cookies } = await import('next/headers');
  const cookieStore = await cookies();

  const client = createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options: CookieOptions }>) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Called from a Server Component where cookie mutation is disallowed; safe to ignore.
        }
      },
    },
  });

  // Align @supabase/ssr v0.6.x client return type with @supabase/supabase-js v2.49+ typed Database client
  return client as unknown as SupabaseClient<Database>;
}

/**
 * Strictly server-only service-role client for trusted backend jobs (never import in client code).
 * Bypasses RLS — use only after explicit server-side authorization checks.
 */
export function createSupabaseAdminClient(): SupabaseClient<Database> | null {
  if (typeof window !== 'undefined') {
    throw new Error('createSupabaseAdminClient cannot be called in the browser.');
  }
  const env = getPublicSupabaseEnv();
  const serviceKey = getServerSupabaseServiceRoleKey();
  if (!env || !serviceKey) return null;

  return createClient<Database>(env.url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
