import { createSupabasePublicServerClient } from './server';
import type { StockStatus } from './types';

export interface PublicProductVariant {
  id: string;
  sku: string;
  variantName: string;
  weight: number | null;
  unit: string;
  packagingLabel: string | null;
  minOrderQuantity: number;
  bulkOrderQuantity: number | null;
  stockStatus: StockStatus;
  // Strictly public approved selling prices — NEVER includes `cost` or `min_selling`
  retailPrice: number | null;
  discountPrice: number | null;
  wholesalePrice: number | null;
  bulkPrice: number | null;
  currency: string;
}

/**
 * Fetches active public variants and public selling prices for a product slug.
 * Protected by PostgreSQL RLS: `cost` and `min_selling` prices are never queried or returned.
 */
export async function getPublicVariantsByProductSlug(
  slug: string,
): Promise<PublicProductVariant[]> {
  const client = createSupabasePublicServerClient();
  if (!client) return [];

  try {
    const { data: product } = await client
      .from('products')
      .select('id')
      .eq('slug', slug)
      .eq('is_active', true)
      .maybeSingle();

    if (!product?.id) return [];

    const { data: variants, error } = await client
      .from('product_variants')
      .select(
        'id, sku, variant_name, weight, unit, packaging_label, min_order_quantity, bulk_order_quantity, stock_status, product_prices(price_type, amount, currency)',
      )
      .eq('product_id', product.id)
      .eq('is_active', true)
      .order('weight', { ascending: true });

    if (error || !variants) return [];

    return variants.map((v) => {
      const prices =
        (v.product_prices as Array<{
          price_type: string;
          amount: number;
          currency: string;
        }> | null) ?? [];

      const findPrice = (type: string) => {
        const hit = prices.find((p) => p.price_type === type);
        return hit ? Number(hit.amount) : null;
      };

      return {
        id: v.id,
        sku: v.sku,
        variantName: v.variant_name,
        weight: v.weight !== null ? Number(v.weight) : null,
        unit: v.unit,
        packagingLabel: v.packaging_label,
        minOrderQuantity: Number(v.min_order_quantity),
        bulkOrderQuantity:
          v.bulk_order_quantity !== null ? Number(v.bulk_order_quantity) : null,
        stockStatus: v.stock_status,
        retailPrice: findPrice('retail'),
        discountPrice: findPrice('discount'),
        wholesalePrice: findPrice('wholesale'),
        bulkPrice: findPrice('bulk'),
        currency: prices[0]?.currency ?? 'INR',
      };
    });
  } catch {
    return [];
  }
}
