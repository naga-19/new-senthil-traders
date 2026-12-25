import { notFound } from 'next/navigation';
import { requireAdminPage } from '@/lib/admin/auth';
import ProductForm from '@/components/admin/ProductForm';

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdminPage();

  const [prodRes, catRes] = await Promise.all([
    supabase
      .from('products')
      .select(
        'id, category_id, slug, sku, price, currency, unit, stock_quantity, is_active, is_featured, product_translations(language_code, name, short_description, description, seo_title, seo_description, specifications)',
      )
      .eq('id', id)
      .maybeSingle(),
    supabase
      .from('categories')
      .select('id, name, slug')
      .order('sort_order', { ascending: true }),
  ]);

  if (!prodRes.data) notFound();

  const prod = prodRes.data;
  const trList =
    (prod.product_translations as Array<{
      language_code: string;
      name: string;
      short_description: string | null;
      description: string | null;
      seo_title: string | null;
      seo_description: string | null;
      specifications: Record<string, string> | null;
    }> | null) ?? [];

  const pick = (lang: 'en' | 'ta' | 'ml') => {
    const found = trList.find((t) => t.language_code === lang);
    return {
      name: found?.name ?? '',
      short_description: found?.short_description ?? '',
      description: found?.description ?? '',
      seo_title: found?.seo_title ?? '',
      seo_description: found?.seo_description ?? '',
      specifications: found?.specifications ?? {},
    };
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">Edit Product</h1>
        <p className="mt-1 text-sm text-muted">
          Updating <code>{prod.slug}</code>
        </p>
      </div>
      <ProductForm
        mode="edit"
        productId={prod.id}
        categories={catRes.data ?? []}
        initialValues={{
          category_id: prod.category_id ?? '',
          slug: prod.slug,
          sku: prod.sku ?? '',
          price: prod.price ?? '',
          currency: prod.currency,
          unit: prod.unit ?? 'Enquire for qty',
          stock_quantity: prod.stock_quantity ?? '',
          is_active: prod.is_active,
          is_featured: prod.is_featured,
          translations: {
            en: pick('en'),
            ta: pick('ta'),
            ml: pick('ml'),
          },
        }}
      />
    </div>
  );
}
