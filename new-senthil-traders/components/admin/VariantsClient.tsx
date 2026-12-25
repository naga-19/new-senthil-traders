'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Pencil, Trash2, Save, X, Wand2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { useToast } from '@/components/ui/toast';
import { PACKAGE_UNITS } from '@/lib/phase4/validators';
import { generateUniqueSku } from '@/lib/phase4/csv';

export interface VariantItem {
  id: string;
  product_id: string;
  product_slug: string;
  packaging_type_id: string | null;
  sku: string;
  variant_name: string;
  weight: number | null;
  unit: string;
  packaging_label: string | null;
  packaging_cost: number;
  min_order_quantity: number;
  bulk_order_quantity: number | null;
  reorder_level: number;
  location: string;
  stock_status: 'in_stock' | 'low_stock' | 'out_of_stock';
  is_active: boolean;
}

export interface PackagingItem {
  id: string;
  name: string;
  unit: string;
  net_weight: number;
  packaging_cost: number;
  min_order_quantity: number;
  bulk_order_quantity: number | null;
  is_active: boolean;
}

export default function VariantsClient({
  variants,
  products,
  packagingTypes,
}: {
  variants: VariantItem[];
  products: Array<{ id: string; slug: string }>;
  packagingTypes: PackagingItem[];
}) {
  const router = useRouter();
  const { notify } = useToast();

  const [tab, setTab] = useState<'variants' | 'packaging'>('variants');
  const [editingVariant, setEditingVariant] = useState<string | 'new' | null>(null);
  const [busy, setBusy] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<VariantItem | null>(null);

  const [vForm, setVForm] = useState({
    product_id: products[0]?.id ?? '',
    packaging_type_id: '',
    sku: '',
    variant_name: '',
    weight: '25',
    unit: 'KG',
    packaging_label: '25 KG Bag',
    packaging_cost: '0',
    min_order_quantity: '1',
    bulk_order_quantity: '40',
    reorder_level: '10',
    location: 'Main Warehouse',
    is_active: true,
  });

  const [pkgForm, setPkgForm] = useState({
    name: '',
    unit: 'KG',
    net_weight: '25',
    packaging_cost: '0',
    min_order_quantity: '1',
    bulk_order_quantity: '20',
    is_active: true,
  });

  const openNewVariant = () => {
    setVForm({
      product_id: products[0]?.id ?? '',
      packaging_type_id: '',
      sku: '',
      variant_name: '',
      weight: '25',
      unit: 'KG',
      packaging_label: '',
      packaging_cost: '0',
      min_order_quantity: '1',
      bulk_order_quantity: '',
      reorder_level: '10',
      location: 'Main Warehouse',
      is_active: true,
    });
    setEditingVariant('new');
  };

  const openEditVariant = (v: VariantItem) => {
    setVForm({
      product_id: v.product_id,
      packaging_type_id: v.packaging_type_id ?? '',
      sku: v.sku,
      variant_name: v.variant_name,
      weight: v.weight !== null ? String(v.weight) : '',
      unit: v.unit,
      packaging_label: v.packaging_label ?? '',
      packaging_cost: String(v.packaging_cost),
      min_order_quantity: String(v.min_order_quantity),
      bulk_order_quantity: v.bulk_order_quantity !== null ? String(v.bulk_order_quantity) : '',
      reorder_level: String(v.reorder_level),
      location: v.location,
      is_active: v.is_active,
    });
    setEditingVariant(v.id);
  };

  const saveVariant = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const isNew = editingVariant === 'new';
      const res = await fetch(
        isNew ? '/api/admin/variants' : `/api/admin/variants/${editingVariant}`,
        {
          method: isNew ? 'POST' : 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(vForm),
        },
      );
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || 'Save failed.');
      notify(isNew ? 'Variant created.' : 'Variant updated.', 'success');
      setEditingVariant(null);
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const deleteVariant = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/variants/${deleteTarget.id}`, { method: 'DELETE' });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || 'Delete failed.');
      notify('Variant deleted.', 'success');
      setDeleteTarget(null);
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const createPackaging = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/admin/packaging', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pkgForm),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || 'Save failed.');
      notify('Packaging type created.', 'success');
      setPkgForm({
        name: '',
        unit: 'KG',
        net_weight: '25',
        packaging_cost: '0',
        min_order_quantity: '1',
        bulk_order_quantity: '20',
        is_active: true,
      });
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const statusBadge = (s: VariantItem['stock_status']) => {
    if (s === 'in_stock') return <Badge variant="success">In Stock</Badge>;
    if (s === 'low_stock') return <Badge variant="warning">Low Stock</Badge>;
    return <Badge variant="danger">Out of Stock</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('variants')}
            className={`rounded-lg border px-4 py-2 text-xs font-semibold ${
              tab === 'variants'
                ? 'border-forest-800 bg-forest-800 text-white'
                : 'border-sage-200 bg-white text-forest-900'
            }`}
          >
            Product Variants ({variants.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('packaging')}
            className={`rounded-lg border px-4 py-2 text-xs font-semibold ${
              tab === 'packaging'
                ? 'border-forest-800 bg-forest-800 text-white'
                : 'border-sage-200 bg-white text-forest-900'
            }`}
          >
            Packaging Types ({packagingTypes.length})
          </button>
        </div>

        {tab === 'variants' && (
          <Button onClick={openNewVariant}>
            <Plus className="h-4 w-4" /> New Variant
          </Button>
        )}
      </div>

      {tab === 'variants' ? (
        <>
          {editingVariant && (
            <Card className="border-forest-200">
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <CardTitle>{editingVariant === 'new' ? 'Create Variant' : 'Edit Variant'}</CardTitle>
                <Button size="icon" variant="ghost" onClick={() => setEditingVariant(null)}>
                  <X className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent>
                <form onSubmit={saveVariant} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Product *</label>
                    <select
                      className="input-field"
                      value={vForm.product_id}
                      onChange={(e) => setVForm((f) => ({ ...f, product_id: e.target.value }))}
                      required
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>{p.slug}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold">Variant Name *</label>
                    <input
                      className="input-field"
                      placeholder="Groundnut Cake - 25 KG"
                      value={vForm.variant_name}
                      onChange={(e) => setVForm((f) => ({ ...f, variant_name: e.target.value }))}
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold">SKU *</label>
                    <div className="flex gap-2">
                      <input
                        className="input-field"
                        placeholder="NST-GNC-25KG"
                        value={vForm.sku}
                        onChange={(e) => setVForm((f) => ({ ...f, sku: e.target.value }))}
                        required
                      />
                      <Button
                        type="button"
                        variant="secondary"
                        size="icon"
                        title="Generate SKU"
                        onClick={() =>
                          setVForm((f) => ({
                            ...f,
                            sku: generateUniqueSku(f.variant_name || 'VAR', `${f.weight}${f.unit}`),
                          }))
                        }
                      >
                        <Wand2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold">Weight</label>
                    <input
                      type="number"
                      step="0.001"
                      className="input-field"
                      value={vForm.weight}
                      onChange={(e) => setVForm((f) => ({ ...f, weight: e.target.value }))}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold">Unit *</label>
                    <select
                      className="input-field"
                      value={vForm.unit}
                      onChange={(e) => setVForm((f) => ({ ...f, unit: e.target.value }))}
                    >
                      {PACKAGE_UNITS.map((u) => (
                        <option key={u} value={u}>{u}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold">Packaging Label</label>
                    <input
                      className="input-field"
                      placeholder="25 KG Bag"
                      value={vForm.packaging_label}
                      onChange={(e) => setVForm((f) => ({ ...f, packaging_label: e.target.value }))}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold">Packaging Cost (INR)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className="input-field"
                      value={vForm.packaging_cost}
                      onChange={(e) => setVForm((f) => ({ ...f, packaging_cost: e.target.value }))}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold">MOQ / Bulk Qty</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        min="0.001"
                        step="any"
                        className="input-field"
                        placeholder="MOQ"
                        value={vForm.min_order_quantity}
                        onChange={(e) =>
                          setVForm((f) => ({ ...f, min_order_quantity: e.target.value }))
                        }
                      />
                      <input
                        type="number"
                        min="0.001"
                        step="any"
                        className="input-field"
                        placeholder="Bulk"
                        value={vForm.bulk_order_quantity}
                        onChange={(e) =>
                          setVForm((f) => ({ ...f, bulk_order_quantity: e.target.value }))
                        }
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold">Reorder Level</label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      className="input-field"
                      value={vForm.reorder_level}
                      onChange={(e) => setVForm((f) => ({ ...f, reorder_level: e.target.value }))}
                    />
                  </div>

                  <div className="flex items-center justify-between sm:col-span-2 lg:col-span-3">
                    <label className="inline-flex items-center gap-2 text-sm font-medium">
                      <input
                        type="checkbox"
                        checked={vForm.is_active}
                        onChange={(e) => setVForm((f) => ({ ...f, is_active: e.target.checked }))}
                      />
                      Active variant
                    </label>
                    <div className="flex gap-2">
                      <Button type="button" variant="secondary" onClick={() => setEditingVariant(null)}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={busy}>
                        <Save className="h-4 w-4" /> Save Variant
                      </Button>
                    </div>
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
                    <th className="p-4">Variant / SKU</th>
                    <th className="p-4">Product</th>
                    <th className="p-4">Pack / MOQ</th>
                    <th className="p-4">Stock Status</th>
                    <th className="p-4">Active</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sage-100">
                  {variants.map((v) => (
                    <tr key={v.id} className="hover:bg-sage-50/50">
                      <td className="p-4">
                        <p className="font-semibold text-forest-950">{v.variant_name}</p>
                        <p className="font-mono text-xs text-muted">{v.sku}</p>
                      </td>
                      <td className="p-4 text-muted"><code>{v.product_slug}</code></td>
                      <td className="p-4 text-xs text-muted">
                        {v.weight ?? '—'} {v.unit} · MOQ {v.min_order_quantity}
                        {v.bulk_order_quantity ? ` · Bulk ${v.bulk_order_quantity}+` : ''}
                      </td>
                      <td className="p-4">{statusBadge(v.stock_status)}</td>
                      <td className="p-4">
                        <Badge variant={v.is_active ? 'success' : 'secondary'}>
                          {v.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="p-4">
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditVariant(v)}
                            className="rounded-lg p-2 text-forest-800 hover:bg-forest-50"
                            aria-label="Edit variant"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(v)}
                            className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                            aria-label="Delete variant"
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
        </>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>Add Packaging Type</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={createPackaging} className="space-y-3">
                <input
                  className="input-field"
                  placeholder="e.g. 50 KG Gunny Bag"
                  value={pkgForm.name}
                  onChange={(e) => setPkgForm((f) => ({ ...f, name: e.target.value }))}
                  required
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    step="0.001"
                    className="input-field"
                    placeholder="Net Weight"
                    value={pkgForm.net_weight}
                    onChange={(e) => setPkgForm((f) => ({ ...f, net_weight: e.target.value }))}
                    required
                  />
                  <select
                    className="input-field"
                    value={pkgForm.unit}
                    onChange={(e) => setPkgForm((f) => ({ ...f, unit: e.target.value }))}
                  >
                    {PACKAGE_UNITS.map((u) => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="input-field"
                    placeholder="Cost"
                    value={pkgForm.packaging_cost}
                    onChange={(e) => setPkgForm((f) => ({ ...f, packaging_cost: e.target.value }))}
                  />
                  <input
                    type="number"
                    min="0.001"
                    step="any"
                    className="input-field"
                    placeholder="MOQ"
                    value={pkgForm.min_order_quantity}
                    onChange={(e) => setPkgForm((f) => ({ ...f, min_order_quantity: e.target.value }))}
                  />
                  <input
                    type="number"
                    min="0.001"
                    step="any"
                    className="input-field"
                    placeholder="Bulk"
                    value={pkgForm.bulk_order_quantity}
                    onChange={(e) => setPkgForm((f) => ({ ...f, bulk_order_quantity: e.target.value }))}
                  />
                </div>
                <Button type="submit" disabled={busy} className="w-full">
                  <Plus className="h-4 w-4" /> Create Packaging
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="overflow-hidden lg:col-span-7">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-sage-200 bg-sage-50 text-xs font-semibold uppercase text-muted">
                  <tr>
                    <th className="p-4">Name</th>
                    <th className="p-4">Net Weight</th>
                    <th className="p-4">Cost</th>
                    <th className="p-4">MOQ / Bulk</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sage-100">
                  {packagingTypes.map((p) => (
                    <tr key={p.id}>
                      <td className="p-4 font-semibold text-forest-950">{p.name}</td>
                      <td className="p-4 text-muted">{p.net_weight} {p.unit}</td>
                      <td className="p-4 text-muted">INR {p.packaging_cost}</td>
                      <td className="p-4 text-xs text-muted">
                        {p.min_order_quantity} / {p.bulk_order_quantity ?? '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete variant?"
        description={`Deleting "${deleteTarget?.variant_name ?? ''}" is blocked if stock transactions or price history exist.`}
        confirmLabel="Delete"
        destructive
        busy={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={deleteVariant}
      />
    </div>
  );
}
