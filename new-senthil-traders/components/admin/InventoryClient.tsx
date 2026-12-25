'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowDownUp, AlertTriangle, History, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';
import { INVENTORY_TX_TYPES } from '@/lib/phase4/validators';
import { formatDateTime } from '@/lib/utils';

export interface InventoryRow {
  variant_id: string;
  sku: string;
  variant_name: string;
  unit: string;
  location: string;
  on_hand_quantity: number;
  reserved_quantity: number;
  available_quantity: number;
  reorder_level: number;
  stock_status: 'in_stock' | 'low_stock' | 'out_of_stock';
  is_active: boolean;
}

export interface InventoryTxRow {
  id: string;
  variant_sku: string;
  transaction_type: string;
  quantity: number;
  reference: string | null;
  notes: string | null;
  on_hand_after: number | null;
  reserved_after: number | null;
  created_at: string;
}

export default function InventoryClient({
  rows,
  transactions,
}: {
  rows: InventoryRow[];
  transactions: InventoryTxRow[];
}) {
  const router = useRouter();
  const { notify } = useToast();

  const [filter, setFilter] = useState<'all' | 'in_stock' | 'low_stock' | 'out_of_stock'>('all');
  const [variantId, setVariantId] = useState(rows[0]?.variant_id ?? '');
  const [txType, setTxType] = useState<(typeof INVENTORY_TX_TYPES)[number]>('opening_stock');
  const [quantity, setQuantity] = useState('');
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);

  const filtered = useMemo(() => {
    if (filter === 'all') return rows;
    return rows.filter((r) => r.stock_status === filter);
  }, [rows, filter]);

  const lowCount = rows.filter((r) => r.stock_status === 'low_stock').length;
  const outCount = rows.filter((r) => r.stock_status === 'out_of_stock').length;

  const submitTx = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/admin/inventory/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          variant_id: variantId,
          transaction_type: txType,
          quantity: Number(quantity),
          reference,
          notes,
        }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || 'Transaction failed.');
      notify('Stock transaction recorded atomically.', 'success');
      setQuantity('');
      setReference('');
      setNotes('');
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Transaction failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const statusBadge = (s: InventoryRow['stock_status']) => {
    if (s === 'in_stock') return <Badge variant="success">In Stock</Badge>;
    if (s === 'low_stock') return <Badge variant="warning">Low Stock</Badge>;
    return <Badge variant="danger">Out of Stock</Badge>;
  };

  return (
    <div className="space-y-6">
      {(lowCount > 0 || outCount > 0) && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <p>
            <strong>Stock Alert:</strong> {outCount} variant(s) out of stock and {lowCount}{' '}
            variant(s) below reorder level.
          </p>
        </div>
      )}

      {/* Atomic Stock Transaction Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowDownUp className="h-5 w-5 text-forest-700" />
            Record Stock Transaction
          </CardTitle>
          <CardDescription>
            Uses atomic PostgreSQL RPC <code>record_inventory_transaction()</code> with row-level
            locking (prevents race conditions &amp; negative stock). Use negative quantity only for
            <code>stock_adjustment</code> reductions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submitTx} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <label className="mb-1 block text-xs font-semibold">Variant</label>
              <select
                className="input-field"
                value={variantId}
                onChange={(e) => setVariantId(e.target.value)}
                required
              >
                {rows.map((r) => (
                  <option key={r.variant_id} value={r.variant_id}>
                    {r.variant_name} ({r.sku}) — Avail: {r.available_quantity}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Transaction Type</label>
              <select
                className="input-field"
                value={txType}
                onChange={(e) =>
                  setTxType(e.target.value as (typeof INVENTORY_TX_TYPES)[number])
                }
              >
                {INVENTORY_TX_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Quantity</label>
              <input
                type="number"
                step="0.001"
                required
                className="input-field"
                placeholder="e.g. 50"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Reference</label>
              <input
                className="input-field"
                placeholder="PO / INV #"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-4">
              <input
                className="input-field"
                placeholder="Notes (optional)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <Button type="submit" disabled={busy || !variantId} className="w-full">
              <Save className="h-4 w-4" />
              {busy ? 'Recording…' : 'Record'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Filter & Inventory Table */}
      <Card className="overflow-hidden">
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 space-y-0">
          <CardTitle>Live Stock Ledger</CardTitle>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', 'All'],
                ['in_stock', 'In Stock'],
                ['low_stock', 'Low Stock'],
                ['out_of_stock', 'Out of Stock'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilter(k)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                  filter === k
                    ? 'border-forest-800 bg-forest-800 text-white'
                    : 'border-sage-200 bg-white text-forest-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-y border-sage-200 bg-sage-50 text-xs font-semibold uppercase text-muted">
              <tr>
                <th className="p-4">Variant</th>
                <th className="p-4">On Hand</th>
                <th className="p-4">Reserved</th>
                <th className="p-4">Available</th>
                <th className="p-4">Reorder At</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage-100">
              {filtered.map((r) => (
                <tr key={r.variant_id} className="hover:bg-sage-50/50">
                  <td className="p-4">
                    <p className="font-semibold text-forest-950">{r.variant_name}</p>
                    <p className="font-mono text-xs text-muted">
                      {r.sku} · {r.location}
                    </p>
                  </td>
                  <td className="p-4 font-medium">{r.on_hand_quantity}</td>
                  <td className="p-4 text-muted">{r.reserved_quantity}</td>
                  <td className="p-4 font-bold text-forest-900">{r.available_quantity}</td>
                  <td className="p-4 text-muted">{r.reorder_level}</td>
                  <td className="p-4">{statusBadge(r.stock_status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Movement History */}
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5 text-forest-700" />
            Immutable Stock Movement History
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-y border-sage-200 bg-sage-50 text-xs font-semibold uppercase text-muted">
              <tr>
                <th className="p-4">SKU</th>
                <th className="p-4">Type</th>
                <th className="p-4">Qty</th>
                <th className="p-4">On Hand After</th>
                <th className="p-4">Reference / Notes</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage-100">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted">
                    No stock movements recorded yet.
                  </td>
                </tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="p-4 font-mono text-xs">{tx.variant_sku}</td>
                    <td className="p-4 capitalize">{tx.transaction_type.replace(/_/g, ' ')}</td>
                    <td className="p-4 font-semibold">{tx.quantity}</td>
                    <td className="p-4 text-muted">{tx.on_hand_after ?? '—'}</td>
                    <td className="p-4 text-xs text-muted">
                      {[tx.reference, tx.notes].filter(Boolean).join(' — ') || '—'}
                    </td>
                    <td className="p-4 text-xs text-muted">{formatDateTime(tx.created_at)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
