import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { requireAdminApi, logAdminActivity } from '@/lib/admin/auth';
import { adminProfileUpdateSchema } from '@/lib/admin/validators';

export async function PATCH(req: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const input = adminProfileUpdateSchema.parse(body);

    // Explicitly only update full_name — role and is_active can never be self-modified
    const { error } = await auth.session.supabase
      .from('profiles')
      .update({ full_name: input.full_name })
      .eq('id', auth.session.userId);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await logAdminActivity(auth.session, {
      action: 'profile.updated',
      entityType: 'profile',
      entityId: auth.session.userId,
      summary: `Updated profile display name to "${input.full_name}"`,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json({ error: 'Invalid profile update.' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Unable to update profile.' }, { status: 500 });
  }
}
