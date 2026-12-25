'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save, ArrowLeft, Loader2 } from 'lucide-react';
import { z } from 'zod';
import { adminProductInputSchema } from '@/lib/admin/validators';
import { slugify } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';

type ProductFormInput = z.input<typeof adminProductInputSchema>;
type ProductFormOutput = z.output<typeof adminProductInputSchema>;

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

interface ProductFormProps {
  mode: 'create' | 'edit';
  productId?: string;
  categories: CategoryOption[];
  initialValues?: Partial<ProductFormInput>;
}

const emptyTr = {
  name: '',
  short_description: '',
  description: '',
  seo_title: '',
  seo_description: '',
  specifications: {} as Record<string, string>,
};

export default function ProductForm({
  mode,
  productId,
  categories,
  initialValues,
}: ProductFormProps) {
  const router = useRouter();
  const { notify } = useToast();
  const [activeLang, setActiveLang] = useState<'en' | 'ta' | 'ml'>('en');

  const form = useForm<ProductFormInput, unknown, ProductFormOutput>({
    resolver: zodResolver(adminProductInputSchema),
    defaultValues: {
      category_id: initialValues?.category_id ?? categories[0]?.id ?? '',
      slug: initialValues?.slug ?? '',
      sku: initialValues?.sku ?? '',
      price: initialValues?.price ?? '',
      currency: initialValues?.currency ?? 'INR',
      unit: initialValues?.unit ?? 'Enquire for qty',
      stock_quantity: initialValues?.stock_quantity ?? '',
      is_active: initialValues?.is_active ?? true,
      is_featured: initialValues?.is_featured ?? false,
      translations: {
        en: { ...emptyTr, ...initialValues?.translations?.en },
        ta: { ...emptyTr, ...initialValues?.translations?.ta },
        ml: { ...emptyTr, ...initialValues?.translations?.ml },
      },
    },
  });

  const onSubmit = async (values: ProductFormOutput) => {
    try {
      const endpoint =
        mode === 'create'
          ? '/api/admin/products'
          : `/api/admin/products/${productId}`;
      const method = mode === 'create' ? 'POST' : 'PATCH';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || 'Failed to save product.', 'error');
        return;
      }

      notify(
        mode === 'create' ? 'Product created successfully.' : 'Product updated successfully.',
        'success',
      );
      router.push('/admin/products');
      router.refresh();
    } catch {
      notify('Network error while saving product.', 'error');
    }
  };

  const langTabs: Array<{ key: 'en' | 'ta' | 'ml'; label: string }> = [
    { key: 'en', label: 'English (EN)' },
    { key: 'ta', label: 'தமிழ் (TA)' },
    { key: 'ml', label: 'മലയാളം (ML)' },
  ];

  const errs = form.formState.errors;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-800 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Products
        </Link>
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Saving…
            </>
          ) : (
            <>
              <Save className="h-4 w-4" aria-hidden="true" />
              {mode === 'create' ? 'Create Product' : 'Save Changes'}
            </>
          )}
        </Button>
      </div>

      {/* Core Product Metadata */}
      <Card>
        <CardHeader>
          <CardTitle>Core Details</CardTitle>
          <CardDescription>Slug, SKU, category, pricing, and publication status.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-forest-950">
              Category *
            </label>
            <select className="input-field" {...form.register('category_id')}>
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {errs.category_id && (
              <p className="mt-1 text-xs text-red-600">{errs.category_id.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-forest-950">
              Slug *
            </label>
            <input
              className="input-field"
              placeholder="groundnut-cake"
              {...form.register('slug')}
            />
            {errs.slug && <p className="mt-1 text-xs text-red-600">{errs.slug.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-forest-950">
              SKU (optional, unique)
            </label>
            <input className="input-field" placeholder="NST-GNC-01" {...form.register('sku')} />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-forest-950">
              Price (leave blank for Quote on Enquiry)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              className="input-field"
              placeholder="e.g. 2400"
              {...form.register('price')}
            />
            {errs.price && <p className="mt-1 text-xs text-red-600">{String(errs.price.message)}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-forest-950">
              Unit
            </label>
            <input className="input-field" placeholder="per 50 kg bag" {...form.register('unit')} />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-forest-950">
              Stock Quantity (optional)
            </label>
            <input
              type="number"
              step="0.001"
              min="0"
              className="input-field"
              placeholder="e.g. 120"
              {...form.register('stock_quantity')}
            />
            {errs.stock_quantity && (
              <p className="mt-1 text-xs text-red-600">{String(errs.stock_quantity.message)}</p>
            )}
          </div>

          <div className="flex items-center gap-6 pt-2 sm:col-span-2 lg:col-span-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-forest-950">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-sage-300 text-forest-800"
                {...form.register('is_active')}
              />
              Active (visible on public website)
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-forest-950">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-sage-300 text-forest-800"
                {...form.register('is_featured')}
              />
              Featured on Homepage
            </label>
          </div>
        </CardContent>
      </Card>

      {/* Trilingual Content Editor */}
      <Card>
        <CardHeader>
          <CardTitle>Multilingual Product Content &amp; SEO</CardTitle>
          <CardDescription>
            Product name is required in English, Tamil, and Malayalam.
          </CardDescription>
          <div className="flex flex-wrap gap-2 pt-3">
            {langTabs.map((tab) => {
              const hasErr = Boolean(errs.translations?.[tab.key]);
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveLang(tab.key)}
                  className={`rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                    activeLang === tab.key
                      ? 'border-forest-800 bg-forest-800 text-white'
                      : hasErr
                        ? 'border-red-300 bg-red-50 text-red-700'
                        : 'border-sage-200 bg-white text-forest-900 hover:bg-sage-50'
                  }`}
                >
                  {tab.label}
                  {hasErr ? ' *' : ''}
                </button>
              );
            })}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {langTabs.map((tab) => {
            if (activeLang !== tab.key) return null;
            const trErr = errs.translations?.[tab.key];
            return (
              <div key={tab.key} className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-forest-950">
                    Product Name ({tab.label}) *
                  </label>
                  <input
                    className="input-field"
                    {...form.register(`translations.${tab.key}.name`, {
                      onChange: (e) => {
                        if (
                          mode === 'create' &&
                          tab.key === 'en' &&
                          !form.getFieldState('slug').isDirty
                        ) {
                          form.setValue('slug', slugify(e.target.value));
                        }
                      },
                    })}
                  />
                  {trErr?.name && (
                    <p className="mt-1 text-xs text-red-600">{trErr.name.message}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-forest-950">
                    Short Description ({tab.label})
                  </label>
                  <textarea
                    rows={2}
                    className="input-field"
                    {...form.register(`translations.${tab.key}.short_description`)}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-forest-950">
                    Full Description ({tab.label})
                  </label>
                  <textarea
                    rows={4}
                    className="input-field"
                    {...form.register(`translations.${tab.key}.description`)}
                  />
                </div>

                <div className="grid gap-4 border-t border-sage-100 pt-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-forest-950">
                      SEO Title ({tab.label})
                    </label>
                    <input
                      className="input-field"
                      placeholder="Optional search engine title"
                      {...form.register(`translations.${tab.key}.seo_title`)}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-forest-950">
                      SEO Meta Description ({tab.label})
                    </label>
                    <input
                      className="input-field"
                      placeholder="Optional search engine description"
                      {...form.register(`translations.${tab.key}.seo_description`)}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </form>
  );
}
