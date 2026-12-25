import { NextResponse } from 'next/server';
import { ZodError, z } from 'zod';
import { requireAdminApi, logAdminActivity } from '@/lib/admin/auth';
import { adminEnquiryUpdateSchema } from '@/lib/admin/validators';

const uuidSchema = z.string().uuid();

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: 'Invalid enquiry ID.' }, { status: 400 });
  }

  try {
    const body = await req.json();
    const input = adminEnquiryUpdateSchema.parse(body);

    const { error } = await auth.session.supabase
      .from('enquiries')
      .update({
        status: input.status,
        internal_notes: input.internal_notes ?? null,
      })
      .eq('id', id);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await logAdminActivity(auth.session, {
      action: 'enquiry.updated',
      entityType: 'enquiry',
      entityId: id,
      summary: `Updated enquiry status to "${input.status}"`,
      metadata: { status: input.status },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json({ error: 'Invalid enquiry update.' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Unable to update enquiry.' }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: 'Invalid enquiry ID.' }, { status: 400 });
  }

  const { error } = await auth.session.supabase.from('enquiries').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await logAdminActivity(auth.session, {
    action: 'enquiry.deleted',
    entityType: 'enquiry',
    entityId: id,
    summary: `Deleted enquiry ${id}`,
  });

  return NextResponse.json({ ok: true });
}
