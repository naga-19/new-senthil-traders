'use client';

import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './types';
import { getPublicSupabaseEnv } from './env';

let cachedBrowserClient: SupabaseClient<Database> | null = null;

/**
 * Creates (or reuses) a typed Supabase browser client using only public env vars.
 * Returns null cleanly when Supabase credentials are not configured yet.
 */
export function createSupabaseBrowserClient(): SupabaseClient<Database> | null {
  const env = getPublicSupabaseEnv();
  if (!env) return null;

  if (!cachedBrowserClient) {
    cachedBrowserClient = createBrowserClient(
      env.url,
      env.anonKey,
    ) as unknown as SupabaseClient<Database>;
  }
  return cachedBrowserClient;
}
