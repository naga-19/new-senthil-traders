import { requireAdminPage } from '@/lib/admin/auth';
import PricingClient, {
  type PricingVariantRow,
  type PriceHistoryRow,
} from '@/components/admin/PricingClient';

export default async function AdminPricingPage() {
  const { supabase } = await requireAdminPage();

  const [varRes, histRes] = await Promise.all([
    supabase
      .from('product_variants')
      .select('id, sku, variant_name, unit, product_prices(price_type, amount)')
      .order('sku'),
    supabase
      .from('product_price_history')
      .select('id, price_type, old_price, new_price, created_at, product_variants(sku)')
      .order('created_at', { ascending: false })
      .limit(30),
  ]);

  const variants: PricingVariantRow[] = (varRes.data ?? []).map((v) => {
    const prices: Record<string, number> = {};
    const list =
      (v.product_prices as Array<{ price_type: string; amount: number }> | null) ?? [];
    for (const p of list) prices[p.price_type] = Number(p.amount);
    return {
      id: v.id,
      sku: v.sku,
      variant_name: v.variant_name,
      unit: v.unit,
      prices,
    };
  });

  const history: PriceHistoryRow[] = (histRes.data ?? []).map((h) => {
    const v = h.product_variants as unknown as { sku?: string } | null;
    return {
      id: h.id,
      variant_sku: v?.sku ?? '—',
      price_type: h.price_type,
      old_price: h.old_price !== null ? Number(h.old_price) : null,
      new_price: Number(h.new_price),
      created_at: h.created_at,
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">Pricing Management</h1>
        <p className="mt-1 text-sm text-muted">
          Configure retail, wholesale, bulk, discount, minimum selling, and internal cost prices.
        </p>
      </div>
      <PricingClient variants={variants} history={history} />
    </div>
  );
}
