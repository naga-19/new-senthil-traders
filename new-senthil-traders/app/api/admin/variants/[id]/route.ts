import { NextResponse } from 'next/server';
import { ZodError, z } from 'zod';
import { requireAdminApi, logAdminActivity } from '@/lib/admin/auth';
import { productVariantSchema } from '@/lib/phase4/validators';

const uuidSchema = z.string().uuid();

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: 'Invalid variant ID.' }, { status: 400 });
  }

  try {
    const body = await req.json();
    const input = productVariantSchema.parse(body);
    const { supabase } = auth.session;

    // P4-FIX-003: Atomic variant + inventory upsert (handles missing inventory rows
    // and fails loudly on any database error).
    const { data, error } = await supabase.rpc('update_variant_with_inventory', {
      p_variant_id: id,
      p_packaging_type_id: input.packaging_type_id,
      p_sku: input.sku,
      p_variant_name: input.variant_name,
      p_weight: input.weight,
      p_unit: input.unit,
      p_packaging_label: input.packaging_label ?? null,
      p_packaging_cost: input.packaging_cost,
      p_min_order_quantity: input.min_order_quantity,
      p_bulk_order_quantity: input.bulk_order_quantity,
      p_image_path: input.image_path ?? null,
      p_is_active: input.is_active,
      p_reorder_level: input.reorder_level,
      p_location: input.location || 'Main Warehouse',
    });

    if (error || !data || typeof data !== 'object' || Array.isArray(data)) {
      const status =
        error?.code === 'P0002'
          ? 404
          : error?.code === '23505'
            ? 409
            : error?.code === '22023' || error?.code === '23503' || error?.code === '23514'
              ? 400
              : error?.code === '42501'
                ? 403
                : 500;
      const message =
        error?.code === '23505'
          ? `Another variant already uses SKU "${input.sku}".`
          : error?.message ?? 'Failed to update variant and inventory settings.';
      return NextResponse.json({ error: message }, { status });
    }

    const updated = data as { inventory_created?: boolean };

    await logAdminActivity(auth.session, {
      action: 'variant.updated',
      entityType: 'product',
      entityId: id,
      summary: `Updated variant "${input.variant_name}" (${input.sku})`,
      metadata: { inventory_created: Boolean(updated.inventory_created) },
    });

    return NextResponse.json({
      ok: true,
      inventory_created: Boolean(updated.inventory_created),
    });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json({ error: 'Invalid variant fields.' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Unable to update variant.' }, { status: 500 });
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
    return NextResponse.json({ error: 'Invalid variant ID.' }, { status: 400 });
  }

  const { data, error } = await auth.session.supabase.rpc('delete_variant_safely', {
    p_variant_id: id,
  });

  if (error || !data) {
    const status =
      error?.code === 'P0002'
        ? 404
        : error?.code === '23001' || error?.code === '23503'
          ? 409
          : error?.code === '42501'
            ? 403
            : 500;
    return NextResponse.json(
      { error: error?.message ?? 'Unable to delete variant.' },
      { status },
    );
  }

  await logAdminActivity(auth.session, {
    action: 'variant.deleted',
    entityType: 'product',
    entityId: id,
    summary: `Deleted variant ${id}`,
  });

  return NextResponse.json({ ok: true });
}
