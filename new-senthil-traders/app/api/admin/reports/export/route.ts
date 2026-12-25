import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/admin/auth';
import { buildCsv } from '@/lib/phase4/csv';

export async function GET(req: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const type = new URL(req.url).searchParams.get('type') ?? 'catalogue';
  const { supabase } = auth.session;

  let filename = 'export.csv';
  let csv = '';

  if (type === 'template') {
    filename = 'product-import-template.csv';
    csv = buildCsv(
      ['sku', 'slug', 'category_slug', 'name_en', 'name_ta', 'name_ml', 'unit', 'price', 'is_active'],
      [
        ['NST-EXAMPLE-01', 'example-product', 'neem-cake', 'Example Product', 'மாதிரி தயாரிப்பு', 'മാതൃകാ ഉൽപ്പന്നം', 'per 50 kg bag', '', 'false'],
      ],
    );
  } else if (type === 'catalogue') {
    filename = 'product-catalogue.csv';
    const { data } = await supabase
      .from('products')
      .select('sku, slug, price, currency, unit, is_active, is_featured, categories(slug), product_translations(language_code, name)')
      .order('slug');

    const rows = (data ?? []).map((p) => {
      const trs = (p.product_translations as Array<{ language_code: string; name: string }> | null) ?? [];
      const cat = p.categories as unknown as { slug?: string } | null;
      return [
        p.sku ?? '',
        p.slug,
        cat?.slug ?? '',
        trs.find((t) => t.language_code === 'en')?.name ?? '',
        trs.find((t) => t.language_code === 'ta')?.name ?? '',
        trs.find((t) => t.language_code === 'ml')?.name ?? '',
        p.unit ?? '',
        p.price ?? '',
        p.currency,
        p.is_active ? 'true' : 'false',
        p.is_featured ? 'true' : 'false',
      ];
    });

    csv = buildCsv(
      ['sku', 'slug', 'category_slug', 'name_en', 'name_ta', 'name_ml', 'unit', 'price', 'currency', 'is_active', 'is_featured'],
      rows,
    );
  } else if (type === 'inventory') {
    filename = 'inventory-report.csv';
    const { data } = await supabase
      .from('product_variants')
      .select('sku, variant_name, weight, unit, stock_status, is_active, inventory(on_hand_quantity, reserved_quantity, available_quantity, reorder_level, location)')
      .order('sku');

    const rows = (data ?? []).map((v) => {
      const invRaw = v.inventory as unknown;
      const inv = Array.isArray(invRaw) ? invRaw[0] : invRaw;
      const i = (inv ?? {}) as Record<string, unknown>;
      return [
        v.sku,
        v.variant_name,
        v.weight ?? '',
        v.unit,
        i.location ?? 'Main Warehouse',
        i.on_hand_quantity ?? 0,
        i.reserved_quantity ?? 0,
        i.available_quantity ?? 0,
        i.reorder_level ?? 10,
        v.stock_status,
        v.is_active ? 'true' : 'false',
      ];
    });

    csv = buildCsv(
      ['sku', 'variant_name', 'weight', 'unit', 'location', 'on_hand', 'reserved', 'available', 'reorder_level', 'stock_status', 'is_active'],
      rows,
    );
  } else if (type === 'prices') {
    filename = 'price-list.csv';
    const { data } = await supabase
      .from('product_variants')
      .select('sku, variant_name, unit, product_prices(price_type, amount, currency, effective_from)')
      .order('sku');

    const rows = (data ?? []).map((v) => {
      const prices = (v.product_prices as Array<{ price_type: string; amount: number }> | null) ?? [];
      const amt = (t: string) => prices.find((p) => p.price_type === t)?.amount ?? '';
      return [
        v.sku,
        v.variant_name,
        v.unit,
        amt('retail'),
        amt('wholesale'),
        amt('bulk'),
        amt('discount'),
        amt('min_selling'),
        amt('cost'),
      ];
    });

    csv = buildCsv(
      ['sku', 'variant_name', 'unit', 'retail', 'wholesale', 'bulk', 'discount', 'min_selling', 'cost'],
      rows,
    );
  } else {
    return NextResponse.json({ error: 'Unknown export type.' }, { status: 400 });
  }

  return new NextResponse(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });
}
