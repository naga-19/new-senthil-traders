import { NextResponse } from 'next/server';
import { ZodError, z } from 'zod';
import { requireAdminApi, logAdminActivity } from '@/lib/admin/auth';
import { packagingTypeSchema } from '@/lib/phase4/validators';

const uuidSchema = z.string().uuid();

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: 'Invalid packaging ID.' }, { status: 400 });
  }

  try {
    const input = packagingTypeSchema.parse(await req.json());
    const { error } = await auth.session.supabase
      .from('packaging_types')
      .update(input)
      .eq('id', id);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await logAdminActivity(auth.session, {
      action: 'packaging.updated',
      entityType: 'product',
      entityId: id,
      summary: `Updated packaging type "${input.name}"`,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json({ error: 'Invalid packaging details.' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Unable to update packaging type.' }, { status: 500 });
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
    return NextResponse.json({ error: 'Invalid packaging ID.' }, { status: 400 });
  }

  const { error } = await auth.session.supabase
    .from('packaging_types')
    .delete()
    .eq('id', id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await logAdminActivity(auth.session, {
    action: 'packaging.deleted',
    entityType: 'product',
    entityId: id,
    summary: `Deleted packaging type ${id}`,
  });

  return NextResponse.json({ ok: true });
}
