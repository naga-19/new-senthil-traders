'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Save, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';
import { formatDateTime } from '@/lib/utils';

export interface AdminOrderRow {
  id: string;
  order_number: number;
  customer_name: string;
  phone: string;
  email: string | null;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'completed' | 'cancelled';
  total: number;
  notes: string | null;
  created_at: string;
  items_count: number;
}

export default function OrdersClient({ orders }: { orders: AdminOrderRow[] }) {
  const router = useRouter();
  const { notify } = useToast();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<AdminOrderRow | null>(null);
  const [draftStatus, setDraftStatus] = useState<AdminOrderRow['status']>('pending');
  const [draftNotes, setDraftNotes] = useState('');
  const [busy, setBusy] = useState(false);

  const filtered = orders.filter((o) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${o.order_number} ${o.customer_name} ${o.phone} ${o.status}`.toLowerCase().includes(q);
  });

  const handleSave = async () => {
    if (!selected) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/orders/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: draftStatus, notes: draftNotes }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || 'Update failed.');
      notify('Order updated.', 'success');
      setSelected(null);
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sage-200 bg-white p-4 shadow-sm">
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, customer…"
            className="input-field py-2 pl-9"
          />
        </div>
        <span className="text-xs text-muted">
          Schema active (<code>orders</code> &amp; <code>order_items</code>). Checkout flow planned
          for Phase 4.
        </span>
      </div>

      <Card className="overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-muted">
            <ShoppingCart className="mx-auto mb-2 h-8 w-8 opacity-40" />
            <p className="text-sm font-medium text-forest-950">No orders recorded yet</p>
            <p className="mt-1 text-xs">
              Online checkout and order creation are planned for Phase 4.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-sage-200 bg-sage-50 text-xs font-semibold uppercase tracking-wider text-muted">
                <tr>
                  <th className="p-4">Order #</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Items</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sage-100">
                {filtered.map((ord) => (
                  <tr
                    key={ord.id}
                    onClick={() => {
                      setSelected(ord);
                      setDraftStatus(ord.status);
                      setDraftNotes(ord.notes ?? '');
                    }}
                    className="cursor-pointer hover:bg-sage-50/70"
                  >
                    <td className="p-4 font-mono text-xs font-semibold">#{ord.order_number}</td>
                    <td className="p-4">
                      <p className="font-semibold text-forest-950">{ord.customer_name}</p>
                      <p className="text-xs text-muted">{ord.phone}</p>
                    </td>
                    <td className="p-4 text-muted">{ord.items_count}</td>
                    <td className="p-4 font-medium">INR {Number(ord.total).toLocaleString('en-IN')}</td>
                    <td className="p-4">
                      <Badge variant="default" className="capitalize">{ord.status}</Badge>
                    </td>
                    <td className="p-4 text-xs text-muted">{formatDateTime(ord.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {selected && (
        <Card>
          <CardHeader>
            <CardTitle>Update Order #{selected.order_number}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Order Status</label>
              <select
                className="input-field"
                value={draftStatus}
                onChange={(e) => setDraftStatus(e.target.value as AdminOrderRow['status'])}
              >
                {['pending', 'confirmed', 'processing', 'shipped', 'completed', 'cancelled'].map(
                  (s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ),
                )}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Notes</label>
              <input
                className="input-field"
                value={draftNotes}
                onChange={(e) => setDraftNotes(e.target.value)}
              />
            </div>
            <div className="sm:col-span-2 flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setSelected(null)}>Cancel</Button>
              <Button disabled={busy} onClick={handleSave}>
                <Save className="h-4 w-4" /> Save Order
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
