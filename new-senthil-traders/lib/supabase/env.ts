/**
 * Environment configuration helpers for Supabase.
 * Public keys may be used in browser code; SUPABASE_SERVICE_ROLE_KEY is strictly server-only.
 */

export interface PublicSupabaseEnv {
  url: string;
  anonKey: string;
}

export function getPublicSupabaseEnv(): PublicSupabaseEnv | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '';
  // Supports both new publishable keys and legacy anon keys
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    '';

  if (
    !url ||
    !anonKey ||
    url.includes('YOUR_PROJECT') ||
    anonKey.includes('YOUR_SUPABASE_') ||
    !url.startsWith('https://')
  ) {
    return null;
  }

  return { url: url.replace(/\/$/, ''), anonKey };
}

export function hasPublicSupabaseConfig(): boolean {
  return getPublicSupabaseEnv() !== null;
}

export function getServerSupabaseServiceRoleKey(): string | null {
  if (typeof window !== 'undefined') {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY must never be accessed in browser code.');
  }
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? '';
  if (!key || key.includes('YOUR_SERVICE_ROLE')) {
    return null;
  }
  return key;
}
