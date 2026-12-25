import Link from 'next/link';
import { CheckCircle2, AlertCircle, Pencil } from 'lucide-react';
import { requireAdminPage } from '@/lib/admin/auth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default async function AdminTranslationsPage() {
  const { supabase } = await requireAdminPage();

  const [prodRes, catRes] = await Promise.all([
    supabase
      .from('products')
      .select('id, slug, product_translations(language_code, name, seo_title, seo_description)')
      .order('slug'),
    supabase
      .from('categories')
      .select('id, slug, name, category_translations(language_code, name, seo_title, seo_description)')
      .order('sort_order'),
  ]);

  const products = prodRes.data ?? [];
  const categories = catRes.data ?? [];

  const renderLangBadge = (
    trs: Array<{ language_code: string; name?: string | null; seo_title?: string | null }>,
    lang: 'en' | 'ta' | 'ml',
  ) => {
    const found = trs.find((t) => t.language_code === lang && t.name?.trim());
    if (!found) {
      return (
        <Badge variant="danger" className="gap-1">
          <AlertCircle className="h-3 w-3" /> Missing
        </Badge>
      );
    }
    return (
      <Badge variant={found.seo_title ? 'success' : 'earth'} className="gap-1">
        <CheckCircle2 className="h-3 w-3" />
        {found.seo_title ? 'Complete + SEO' : 'Translated'}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">
          Multilingual Translations
        </h1>
        <p className="mt-1 text-sm text-muted">
          Track completion across English, Tamil, and Malayalam. Edit records safely in their
          dedicated editors to avoid accidental overwrites.
        </p>
      </div>

      {/* Product Translation Matrix */}
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Product Translation Coverage</CardTitle>
          <CardDescription>{products.length} product(s) tracked across 3 locales</CardDescription>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-y border-sage-200 bg-sage-50 text-xs font-semibold uppercase tracking-wider text-muted">
              <tr>
                <th className="p-4">Product Slug</th>
                <th className="p-4">English (EN)</th>
                <th className="p-4">Tamil (TA)</th>
                <th className="p-4">Malayalam (ML)</th>
                <th className="p-4 text-right">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage-100">
              {products.map((prod) => {
                const trs =
                  (prod.product_translations as Array<{
                    language_code: string;
                    name?: string | null;
                    seo_title?: string | null;
                  }> | null) ?? [];
                return (
                  <tr key={prod.id} className="hover:bg-sage-50/50">
                    <td className="p-4 font-medium text-forest-950">
                      <code>{prod.slug}</code>
                    </td>
                    <td className="p-4">{renderLangBadge(trs, 'en')}</td>
                    <td className="p-4">{renderLangBadge(trs, 'ta')}</td>
                    <td className="p-4">{renderLangBadge(trs, 'ml')}</td>
                    <td className="p-4 text-right">
                      <Link
                        href={`/admin/products/${prod.id}/edit`}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-forest-800 hover:bg-forest-50"
                      >
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Category Translation Matrix */}
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Category Translation Coverage</CardTitle>
          <CardDescription>{categories.length} category(s) tracked across 3 locales</CardDescription>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-y border-sage-200 bg-sage-50 text-xs font-semibold uppercase tracking-wider text-muted">
              <tr>
                <th className="p-4">Category</th>
                <th className="p-4">English (EN)</th>
                <th className="p-4">Tamil (TA)</th>
                <th className="p-4">Malayalam (ML)</th>
                <th className="p-4 text-right">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage-100">
              {categories.map((cat) => {
                const trs =
                  (cat.category_translations as Array<{
                    language_code: string;
                    name?: string | null;
                    seo_title?: string | null;
                  }> | null) ?? [];
                return (
                  <tr key={cat.id} className="hover:bg-sage-50/50">
                    <td className="p-4 font-semibold text-forest-950">{cat.name}</td>
                    <td className="p-4">{renderLangBadge(trs, 'en')}</td>
                    <td className="p-4">{renderLangBadge(trs, 'ta')}</td>
                    <td className="p-4">{renderLangBadge(trs, 'ml')}</td>
                    <td className="p-4 text-right">
                      <Link
                        href="/admin/categories"
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-forest-800 hover:bg-forest-50"
                      >
                        <Pencil className="h-3.5 w-3.5" /> Manage
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
