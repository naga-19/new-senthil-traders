'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Pencil, Trash2, Save, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { useToast } from '@/components/ui/toast';
import { slugify } from '@/lib/utils';

export interface AdminCategoryItem {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  product_count: number;
  translations: Record<
    'en' | 'ta' | 'ml',
    { name: string; description: string; seo_title: string; seo_description: string }
  >;
}

const blankForm = {
  slug: '',
  image_url: '',
  sort_order: 1,
  is_active: true,
  translations: {
    en: { name: '', description: '', seo_title: '', seo_description: '' },
    ta: { name: '', description: '', seo_title: '', seo_description: '' },
    ml: { name: '', description: '', seo_title: '', seo_description: '' },
  },
};

export default function CategoriesClient({
  categories,
}: {
  categories: AdminCategoryItem[];
}) {
  const router = useRouter();
  const { notify } = useToast();

  const [editingId, setEditingId] = useState<string | 'new' | null>(null);
  const [form, setForm] = useState(blankForm);
  const [activeLang, setActiveLang] = useState<'en' | 'ta' | 'ml'>('en');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminCategoryItem | null>(null);

  const openCreate = () => {
    setForm({ ...blankForm, sort_order: categories.length + 1 });
    setActiveLang('en');
    setEditingId('new');
  };

  const openEdit = (cat: AdminCategoryItem) => {
    setForm({
      slug: cat.slug,
      image_url: cat.image_url ?? '',
      sort_order: cat.sort_order,
      is_active: cat.is_active,
      translations: {
        en: { ...cat.translations.en },
        ta: { ...cat.translations.ta },
        ml: { ...cat.translations.ml },
      },
    });
    setActiveLang('en');
    setEditingId(cat.id);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const isNew = editingId === 'new';
      const url = isNew ? '/api/admin/categories' : `/api/admin/categories/${editingId}`;
      const res = await fetch(url, {
        method: isNew ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || 'Save failed.');
      notify(isNew ? 'Category created.' : 'Category updated.', 'success');
      setEditingId(null);
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/categories/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || 'Delete failed.');
      notify(`Deleted category "${deleteTarget.name}".`, 'success');
      setDeleteTarget(null);
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Category
        </Button>
      </div>

      {editingId && (
        <Card className="border-forest-200">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>{editingId === 'new' ? 'Create Category' : 'Edit Category'}</CardTitle>
            <Button size="icon" variant="ghost" onClick={() => setEditingId(null)}>
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Slug *</label>
                  <input
                    className="input-field"
                    value={form.slug}
                    onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Sort Order</label>
                  <input
                    type="number"
                    min={0}
                    className="input-field"
                    value={form.sort_order}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, sort_order: Number(e.target.value) || 0 }))
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Storage Path (category-images)
                  </label>
                  <input
                    className="input-field"
                    placeholder="categories/neem-cake.jpg"
                    value={form.image_url}
                    onChange={(e) => setForm((f) => ({ ...f, image_url: e.target.value }))}
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
                />
                Active (visible publicly)
              </label>

              <div className="flex gap-2 border-t border-sage-100 pt-4">
                {(['en', 'ta', 'ml'] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setActiveLang(lang)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                      activeLang === lang
                        ? 'border-forest-800 bg-forest-800 text-white'
                        : 'border-sage-200 bg-white text-forest-900'
                    }`}
                  >
                    {lang.toUpperCase()}
                  </button>
                ))}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Name ({activeLang.toUpperCase()}) *
                  </label>
                  <input
                    className="input-field"
                    required
                    value={form.translations[activeLang].name}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm((f) => ({
                        ...f,
                        slug:
                          editingId === 'new' && activeLang === 'en' && !f.slug
                            ? slugify(val)
                            : f.slug,
                        translations: {
                          ...f.translations,
                          [activeLang]: { ...f.translations[activeLang], name: val },
                        },
                      }));
                    }}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    SEO Title ({activeLang.toUpperCase()})
                  </label>
                  <input
                    className="input-field"
                    value={form.translations[activeLang].seo_title}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        translations: {
                          ...f.translations,
                          [activeLang]: {
                            ...f.translations[activeLang],
                            seo_title: e.target.value,
                          },
                        },
                      }))
                    }
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold">
                    Description ({activeLang.toUpperCase()})
                  </label>
                  <textarea
                    rows={2}
                    className="input-field"
                    value={form.translations[activeLang].description}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        translations: {
                          ...f.translations,
                          [activeLang]: {
                            ...f.translations[activeLang],
                            description: e.target.value,
                          },
                        },
                      }))
                    }
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="secondary" onClick={() => setEditingId(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  <Save className="h-4 w-4" aria-hidden="true" />
                  {saving ? 'Saving…' : 'Save Category'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-sage-200 bg-sage-50 text-xs font-semibold uppercase tracking-wider text-muted">
              <tr>
                <th className="p-4">Order</th>
                <th className="p-4">Category (EN / TA / ML)</th>
                <th className="p-4">Products</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage-100">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-sage-50/50">
                  <td className="p-4 font-mono text-xs text-muted">{cat.sort_order}</td>
                  <td className="p-4">
                    <p className="font-semibold text-forest-950">{cat.translations.en.name || cat.name}</p>
                    <p className="text-xs text-muted">
                      {cat.translations.ta.name || '—'} · {cat.translations.ml.name || '—'}
                    </p>
                  </td>
                  <td className="p-4">
                    <Badge variant="secondary">{cat.product_count}</Badge>
                  </td>
                  <td className="p-4">
                    <Badge variant={cat.is_active ? 'success' : 'secondary'}>
                      {cat.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(cat)}
                        aria-label={`Edit ${cat.name}`}
                        className="rounded-lg p-2 text-forest-800 hover:bg-forest-50"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(cat)}
                        aria-label={`Delete ${cat.name}`}
                        className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete category?"
        description={`Deleting "${deleteTarget?.name ?? ''}" is blocked if any products reference it.`}
        confirmLabel="Delete"
        destructive
        busy={saving}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
