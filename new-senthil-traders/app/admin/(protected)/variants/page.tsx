import { requireAdminPage } from '@/lib/admin/auth';
import VariantsClient, { type VariantItem } from '@/components/admin/VariantsClient';

export default async function AdminVariantsPage() {
  const { supabase } = await requireAdminPage();

  const [varRes, prodRes, pkgRes] = await Promise.all([
    supabase
      .from('product_variants')
      .select(
        'id, product_id, packaging_type_id, sku, variant_name, weight, unit, packaging_label, packaging_cost, min_order_quantity, bulk_order_quantity, stock_status, is_active, products(slug), inventory(reorder_level, location)',
      )
      .order('sku'),
    supabase.from('products').select('id, slug').order('slug'),
    supabase.from('packaging_types').select('*').order('net_weight'),
  ]);

  const variants: VariantItem[] = (varRes.data ?? []).map((v) => {
    const p = v.products as unknown as { slug?: string } | null;
    const invRaw = v.inventory as unknown;
    const inv = (Array.isArray(invRaw) ? invRaw[0] : invRaw) as {
      reorder_level?: number;
      location?: string;
    } | null;

    return {
      id: v.id,
      product_id: v.product_id,
      product_slug: p?.slug ?? '—',
      packaging_type_id: v.packaging_type_id,
      sku: v.sku,
      variant_name: v.variant_name,
      weight: v.weight !== null ? Number(v.weight) : null,
      unit: v.unit,
      packaging_label: v.packaging_label,
      packaging_cost: Number(v.packaging_cost),
      min_order_quantity: Number(v.min_order_quantity),
      bulk_order_quantity:
        v.bulk_order_quantity !== null ? Number(v.bulk_order_quantity) : null,
      reorder_level: Number(inv?.reorder_level ?? 10),
      location: inv?.location ?? 'Main Warehouse',
      stock_status: v.stock_status,
      is_active: v.is_active,
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">
          Variants &amp; Packaging
        </h1>
        <p className="mt-1 text-sm text-muted">
          Manage bag sizes, SKUs, packaging types, MOQs, bulk quantities, and units.
        </p>
      </div>
      <VariantsClient
        variants={variants}
        products={prodRes.data ?? []}
        packagingTypes={pkgRes.data ?? []}
      />
    </div>
  );
}
