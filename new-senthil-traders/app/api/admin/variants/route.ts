import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { requireAdminApi, logAdminActivity } from '@/lib/admin/auth';
import { productVariantSchema } from '@/lib/phase4/validators';

export async function GET(req: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const productId = new URL(req.url).searchParams.get('product_id');
  let query = auth.session.supabase
    .from('product_variants')
    .select(
      'id, product_id, packaging_type_id, sku, variant_name, weight, unit, packaging_label, packaging_cost, min_order_quantity, bulk_order_quantity, image_path, stock_status, is_active, created_at, updated_at, products(slug), inventory(on_hand_quantity, reserved_quantity, available_quantity, reorder_level, location), product_prices(id, price_type, amount, currency, effective_from)',
    )
    .order('created_at', { ascending: false });

  if (productId) {
    query = query.eq('product_id', productId);
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ items: data ?? [] });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const input = productVariantSchema.parse(body);
    const { supabase } = auth.session;

    // P4-FIX-001: Atomic transaction creating both variant & initial inventory row.
    // Any failure rolls back both operations inside Postgres.
    const { data, error } = await supabase.rpc('create_variant_with_inventory', {
      p_product_id: input.product_id,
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
        error?.code === '23505'
          ? 409
          : error?.code === '22023' || error?.code === '23503' || error?.code === '23514'
            ? 400
            : error?.code === '42501'
              ? 403
              : 500;
      const message =
        error?.code === '23505'
          ? `Variant SKU "${input.sku}" already exists.`
          : error?.message ?? 'Failed to create variant and initialize inventory.';
      return NextResponse.json({ error: message }, { status });
    }

    const created = data as { id: string; sku: string; variant_name: string };

    await logAdminActivity(auth.session, {
      action: 'variant.created',
      entityType: 'product',
      entityId: created.id,
      summary: `Created variant "${created.variant_name}" (${created.sku})`,
    });

    return NextResponse.json({ ok: true, id: created.id, sku: created.sku }, { status: 201 });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json(
        { error: 'Please check the variant fields.', issues: err.flatten().fieldErrors },
        { status: 400 },
      );
    }
    return NextResponse.json({ error: 'Unable to create variant.' }, { status: 500 });
  }
}
