import { NextResponse } from 'next/server';
import { ZodError, z } from 'zod';
import { requireAdminApi, logAdminActivity } from '@/lib/admin/auth';
import { inventorySettingsSchema } from '@/lib/phase4/validators';

const uuidSchema = z.string().uuid();

export async function PATCH(
  req: Request,
  context: { params: Promise<{ variantId: string }> },
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { variantId } = await context.params;
  if (!uuidSchema.safeParse(variantId).success) {
    return NextResponse.json({ error: 'Invalid variant ID.' }, { status: 400 });
  }

  try {
    const input = inventorySettingsSchema.parse(await req.json());
    const { data, error } = await auth.session.supabase.rpc('update_inventory_settings', {
      p_variant_id: variantId,
      p_reorder_level: input.reorder_level,
      p_location: input.location,
    });

    if (error || !data) {
      const status =
        error?.code === 'P0002'
          ? 404
          : error?.code === '22023' || error?.code === '23514'
            ? 400
            : error?.code === '42501'
              ? 403
              : 500;
      return NextResponse.json(
        { error: error?.message ?? 'Unable to update inventory settings.' },
        { status },
      );
    }

    await logAdminActivity(auth.session, {
      action: 'inventory.reorder_updated',
      entityType: 'product',
      entityId: variantId,
      summary: `Updated reorder level to ${input.reorder_level} (${input.location})`,
    });

    return NextResponse.json({ ok: true, result: data });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json({ error: 'Invalid inventory settings.' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Unable to update inventory settings.' }, { status: 500 });
  }
}
