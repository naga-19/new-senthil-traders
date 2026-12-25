import { NextResponse } from 'next/server';
import { ZodError, z } from 'zod';
import { requireAdminApi, logAdminActivity } from '@/lib/admin/auth';
import { adminOrderUpdateSchema } from '@/lib/admin/validators';

const uuidSchema = z.string().uuid();

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: 'Invalid order ID.' }, { status: 400 });
  }

  try {
    const body = await req.json();
    const input = adminOrderUpdateSchema.parse(body);

    const { error } = await auth.session.supabase
      .from('orders')
      .update({
        status: input.status,
        notes: input.notes ?? null,
      })
      .eq('id', id);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await logAdminActivity(auth.session, {
      action: 'order.updated',
      entityType: 'order',
      entityId: id,
      summary: `Updated order status to "${input.status}"`,
      metadata: { status: input.status },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json({ error: 'Invalid order update.' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Unable to update order.' }, { status: 500 });
  }
}
