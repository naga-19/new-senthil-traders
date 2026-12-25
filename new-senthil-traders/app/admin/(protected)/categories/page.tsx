import { requireAdminPage } from '@/lib/admin/auth';
import CategoriesClient, { type AdminCategoryItem } from '@/components/admin/CategoriesClient';

export default async function AdminCategoriesPage() {
  const { supabase } = await requireAdminPage();

  const [catRes, prodRes] = await Promise.all([
    supabase
      .from('categories')
      .select(
        'id, slug, name, description, image_url, sort_order, is_active, category_translations(language_code, name, description, seo_title, seo_description)',
      )
      .order('sort_order', { ascending: true }),
    supabase.from('products').select('id, category_id'),
  ]);

  const prodCounts = new Map<string, number>();
  for (const p of prodRes.data ?? []) {
    if (p.category_id) {
      prodCounts.set(p.category_id, (prodCounts.get(p.category_id) ?? 0) + 1);
    }
  }

  const items: AdminCategoryItem[] = (catRes.data ?? []).map((cat) => {
    const trs =
      (cat.category_translations as Array<{
        language_code: string;
        name: string;
        description: string | null;
        seo_title: string | null;
        seo_description: string | null;
      }> | null) ?? [];

    const pick = (lang: 'en' | 'ta' | 'ml') => {
      const f = trs.find((t) => t.language_code === lang);
      return {
        name: f?.name ?? '',
        description: f?.description ?? '',
        seo_title: f?.seo_title ?? '',
        seo_description: f?.seo_description ?? '',
      };
    };

    return {
      id: cat.id,
      slug: cat.slug,
      name: cat.name,
      description: cat.description,
      image_url: cat.image_url,
      sort_order: cat.sort_order,
      is_active: cat.is_active,
      product_count: prodCounts.get(cat.id) ?? 0,
      translations: {
        en: pick('en'),
        ta: pick('ta'),
        ml: pick('ml'),
      },
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">Categories</h1>
        <p className="mt-1 text-sm text-muted">
          Manage categories, display order, storage images, and EN/TA/ML translations.
        </p>
      </div>
      <CategoriesClient categories={items} />
    </div>
  );
}
