'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  CheckSquare,
  Star,
  Copy,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { useToast } from '@/components/ui/toast';

export interface AdminProductRow {
  id: string;
  slug: string;
  sku: string | null;
  price: number | null;
  currency: string;
  unit: string | null;
  stock_quantity: number | null;
  is_active: boolean;
  is_featured: boolean;
  category_id: string | null;
  category_name: string;
  name_en: string;
  translations_count: number;
}

interface ProductsTableClientProps {
  products: AdminProductRow[];
  categories: Array<{ id: string; name: string }>;
}

const PAGE_SIZE = 10;

export default function ProductsTableClient({
  products,
  categories,
}: ProductsTableClientProps) {
  const router = useRouter();
  const { notify } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<AdminProductRow | null>(null);
  const [busy, setBusy] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (statusFilter === 'active' && !p.is_active) return false;
      if (statusFilter === 'inactive' && p.is_active) return false;
      if (categoryFilter !== 'all' && p.category_id !== categoryFilter) return false;
      if (!q) return true;
      return `${p.name_en} ${p.slug} ${p.sku ?? ''} ${p.category_name}`
        .toLowerCase()
        .includes(q);
    });
  }, [products, search, statusFilter, categoryFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const toggleSelect = (id: string) =>
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );

  const toggleAllVisible = () => {
    const visibleIds = pageItems.map((p) => p.id);
    const allSelected = visibleIds.every((id) => selectedIds.includes(id));
    setSelectedIds(
      allSelected
        ? selectedIds.filter((id) => !visibleIds.includes(id))
        : Array.from(new Set([...selectedIds, ...visibleIds])),
    );
  };

  const handleBulkStatus = async (isActive: boolean) => {
    if (selectedIds.length === 0) return;
    setBusy(true);
    try {
      const res = await fetch('/api/admin/products/bulk', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selectedIds, is_active: isActive }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || 'Bulk update failed.');
      notify(
        `${isActive ? 'Activated' : 'Deactivated'} ${j.updated} product(s).`,
        'success',
      );
      setSelectedIds([]);
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Bulk update failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDuplicate = async (prod: AdminProductRow) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/products/${prod.id}/duplicate`, {
        method: 'POST',
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || 'Duplicate failed.');
      notify(`Duplicated as draft "${j.slug}".`, 'success');
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Duplicate failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/products/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || 'Delete failed.');
      notify(`Deleted "${deleteTarget.name_en}".`, 'success');
      setDeleteTarget(null);
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-sage-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search products, SKU…"
              className="input-field py-2 pl-9"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'all' | 'active' | 'inactive');
              setPage(1);
            }}
            className="input-field w-auto py-2"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="input-field w-auto py-2"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-forest-800 px-4 text-sm font-semibold text-white hover:bg-forest-900"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Product
        </Link>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-forest-200 bg-forest-50 px-4 py-2.5 text-sm">
          <span className="inline-flex items-center gap-2 font-semibold text-forest-900">
            <CheckSquare className="h-4 w-4" />
            {selectedIds.length} selected
          </span>
          <div className="flex gap-2">
            <Button size="sm" disabled={busy} onClick={() => handleBulkStatus(true)}>
              Activate
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={busy}
              onClick={() => handleBulkStatus(false)}
            >
              Deactivate
            </Button>
          </div>
        </div>
      )}

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-sage-200 bg-sage-50 text-xs font-semibold uppercase tracking-wider text-muted">
              <tr>
                <th className="p-4 w-10">
                  <input
                    type="checkbox"
                    aria-label="Select visible products"
                    checked={
                      pageItems.length > 0 &&
                      pageItems.every((p) => selectedIds.includes(p.id))
                    }
                    onChange={toggleAllVisible}
                  />
                </th>
                <th className="p-4">Product</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price / Stock</th>
                <th className="p-4">Locales</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage-100">
              {pageItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-10 text-center text-muted">
                    No products match your filters.
                  </td>
                </tr>
              ) : (
                pageItems.map((prod) => (
                  <tr key={prod.id} className="hover:bg-sage-50/50">
                    <td className="p-4">
                      <input
                        type="checkbox"
                        aria-label={`Select ${prod.name_en}`}
                        checked={selectedIds.includes(prod.id)}
                        onChange={() => toggleSelect(prod.id)}
                      />
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-forest-950">{prod.name_en}</span>
                        {prod.is_featured && (
                          <Star className="h-3.5 w-3.5 fill-earth-400 text-earth-500" aria-label="Featured" />
                        )}
                      </div>
                      <p className="text-xs text-muted">
                        <code>{prod.slug}</code>
                        {prod.sku ? ` · ${prod.sku}` : ''}
                      </p>
                    </td>
                    <td className="p-4 text-muted">{prod.category_name}</td>
                    <td className="p-4">
                      <p className="font-medium text-ink">
                        {prod.price !== null
                          ? `${prod.currency} ${Number(prod.price).toLocaleString('en-IN')}`
                          : 'On enquiry'}
                      </p>
                      <p className="text-xs text-muted">
                        Stock: {prod.stock_quantity !== null ? prod.stock_quantity : '—'}
                      </p>
                    </td>
                    <td className="p-4">
                      <Badge variant={prod.translations_count >= 3 ? 'success' : 'warning'}>
                        {prod.translations_count}/3
                      </Badge>
                    </td>
                    <td className="p-4">
                      <Badge variant={prod.is_active ? 'success' : 'secondary'}>
                        {prod.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <div className="flex justify-end gap-1.5">
                        <Link
                          href={`/en/products/${prod.slug}`}
                          target="_blank"
                          aria-label={`View ${prod.name_en}`}
                          className="rounded-lg p-2 text-muted hover:bg-sage-100 hover:text-forest-900"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                        <Link
                          href={`/admin/products/${prod.id}/edit`}
                          aria-label={`Edit ${prod.name_en}`}
                          className="rounded-lg p-2 text-forest-800 hover:bg-forest-50"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDuplicate(prod)}
                          disabled={busy}
                          aria-label={`Duplicate ${prod.name_en}`}
                          title="Duplicate product"
                          className="rounded-lg p-2 text-earth-700 hover:bg-earth-50 disabled:opacity-50"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(prod)}
                          aria-label={`Delete ${prod.name_en}`}
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-sage-200 px-4 py-3 text-xs">
            <span className="text-muted">
              Page {safePage} of {totalPages} ({filtered.length} total)
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Prev
              </Button>
              <Button
                size="sm"
                variant="secondary"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete product?"
        description={`This will permanently delete "${deleteTarget?.name_en ?? ''}" and its translations. Products referenced by existing orders cannot be deleted.`}
        confirmLabel="Delete Product"
        destructive
        busy={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
