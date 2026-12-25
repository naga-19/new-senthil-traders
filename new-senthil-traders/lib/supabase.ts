/**
 * Backward-compatible Supabase export for any Phase 1 imports.
 * Prefer `@/lib/supabase/server` or `@/lib/supabase/client` for new code.
 */
import { createSupabasePublicServerClient } from './supabase/server';

export const supabase = createSupabasePublicServerClient();
export { hasPublicSupabaseConfig, getPublicSupabaseEnv } from './supabase/env';
export type { Database } from './supabase/types';
