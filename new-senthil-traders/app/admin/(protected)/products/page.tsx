import { requireAdminPage } from '@/lib/admin/auth';
import ProductsTableClient, { type AdminProductRow } from '@/components/admin/ProductsTableClient';

export default async function AdminProductsPage() {
  const { supabase } = await requireAdminPage();

  const [productsRes, categoriesRes] = await Promise.all([
    supabase
      .from('products')
      .select(
        'id, slug, sku, price, currency, unit, stock_quantity, is_active, is_featured, category_id, categories(name), product_translations(language_code, name)',
      )
      .order('updated_at', { ascending: false }),
    supabase
      .from('categories')
      .select('id, name')
      .order('sort_order', { ascending: true }),
  ]);

  const rows: AdminProductRow[] = (productsRes.data ?? []).map((p) => {
    const trs = (p.product_translations as Array<{ language_code: string; name: string }> | null) ?? [];
    const enTr = trs.find((t) => t.language_code === 'en');
    const cat = p.categories as unknown as { name?: string } | null;
    return {
      id: p.id,
      slug: p.slug,
      sku: p.sku,
      price: p.price,
      currency: p.currency,
      unit: p.unit,
      stock_quantity: p.stock_quantity,
      is_active: p.is_active,
      is_featured: p.is_featured,
      category_id: p.category_id,
      category_name: cat?.name ?? '—',
      name_en: enTr?.name ?? p.slug,
      translations_count: trs.length,
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">Products</h1>
        <p className="mt-1 text-sm text-muted">
          Create, edit, filter, feature, and manage multilingual product listings.
        </p>
      </div>
      <ProductsTableClient products={rows} categories={categoriesRes.data ?? []} />
    </div>
  );
}
