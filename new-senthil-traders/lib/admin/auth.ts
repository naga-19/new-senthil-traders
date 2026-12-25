import { redirect } from 'next/navigation';
import { NextResponse } from 'next/server';
import { createSupabaseSSRClient } from '@/lib/supabase/server';
import type { ActivityEntityType, Json, UserRole } from '@/lib/supabase/types';

export interface AdminProfile {
  id: string;
  full_name: string | null;
  email: string | null;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminSession {
  userId: string;
  email: string | null;
  profile: AdminProfile;
  supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseSSRClient>>>;
}

export type AdminAuthResult =
  | { status: 'authenticated'; session: AdminSession }
  | { status: 'unconfigured' }
  | { status: 'unauthenticated' }
  | { status: 'forbidden'; reason: 'role' | 'inactive' };

/**
 * Verifies the authenticated user on the server via Supabase Auth (`getUser()`),
 * then verifies role (`admin` | `staff`) and `is_active = true` in `public.profiles`.
 * Never trusts browser-supplied roles or unverified session cookies.
 */
export async function verifyAdminSession(): Promise<AdminAuthResult> {
  const supabase = await createSupabaseSSRClient();
  if (!supabase) {
    return { status: 'unconfigured' };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { status: 'unauthenticated' };
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id, full_name, email, role, is_active, created_at, updated_at')
    .eq('id', user.id)
    .maybeSingle();

  if (profileError || !profile) {
    return { status: 'forbidden', reason: 'role' };
  }

  const isAuthorizedRole = profile.role === 'admin' || profile.role === 'staff';
  if (!isAuthorizedRole) {
    return { status: 'forbidden', reason: 'role' };
  }

  if (!profile.is_active) {
    return { status: 'forbidden', reason: 'inactive' };
  }

  return {
    status: 'authenticated',
    session: {
      userId: user.id,
      email: user.email ?? profile.email ?? null,
      profile,
      supabase,
    },
  };
}

/**
 * Protects Server Component admin pages. Redirects cleanly on failure.
 */
export async function requireAdminPage(): Promise<AdminSession> {
  const result = await verifyAdminSession();

  if (result.status === 'unconfigured') {
    redirect('/admin/login?error=unconfigured');
  }
  if (result.status === 'unauthenticated') {
    redirect('/admin/login');
  }
  if (result.status === 'forbidden') {
    redirect(`/admin/login?error=${result.reason}`);
  }

  return result.session;
}

/**
 * Protects admin API Route Handlers. Returns a 401/403/503 JSON response on failure.
 */
export async function requireAdminApi(): Promise<
  { ok: true; session: AdminSession } | { ok: false; response: NextResponse }
> {
  const result = await verifyAdminSession();

  if (result.status === 'unconfigured') {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Supabase is not configured.' },
        { status: 503 },
      ),
    };
  }
  if (result.status === 'unauthenticated') {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Authentication required.' },
        { status: 401 },
      ),
    };
  }
  if (result.status === 'forbidden') {
    const message =
      result.reason === 'inactive'
        ? 'Your account has been deactivated.'
        : 'Administrator privileges required.';
    return {
      ok: false,
      response: NextResponse.json({ error: message }, { status: 403 }),
    };
  }

  return { ok: true, session: result.session };
}

/**
 * Appends an immutable audit entry to `public.admin_activity_logs`.
 * Failures never break the primary mutation response.
 */
export async function logAdminActivity(
  session: AdminSession,
  entry: {
    action: string;
    entityType: ActivityEntityType;
    entityId?: string | null;
    summary: string;
    metadata?: Json;
  },
): Promise<void> {
  try {
    await session.supabase.from('admin_activity_logs').insert({
      actor_id: session.userId,
      actor_email: session.email,
      action: entry.action,
      entity_type: entry.entityType,
      entity_id: entry.entityId ?? null,
      summary: entry.summary,
      metadata: entry.metadata ?? {},
    });
  } catch {
    // Audit logging must not crash already-committed domain actions
  }
}
