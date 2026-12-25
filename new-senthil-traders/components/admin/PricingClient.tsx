'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, History, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';
import { PRICE_TYPES } from '@/lib/phase4/validators';
import { formatDateTime } from '@/lib/utils';

export interface PricingVariantRow {
  id: string;
  sku: string;
  variant_name: string;
  unit: string;
  prices: Record<string, number>;
}

export interface PriceHistoryRow {
  id: string;
  variant_sku: string;
  price_type: string;
  old_price: number | null;
  new_price: number;
  created_at: string;
}

export default function PricingClient({
  variants,
  history,
}: {
  variants: PricingVariantRow[];
  history: PriceHistoryRow[];
}) {
  const router = useRouter();
  const { notify } = useToast();

  const [variantId, setVariantId] = useState(variants[0]?.id ?? '');
  const [priceType, setPriceType] = useState<(typeof PRICE_TYPES)[number]>('retail');
  const [amount, setAmount] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/admin/pricing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          variant_id: variantId,
          price_type: priceType,
          amount: Number(amount),
          currency: 'INR',
        }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || 'Failed to update price.');
      notify(`Updated ${priceType} price to INR ${amount}.`, 'success');
      setAmount('');
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Update Variant Price</CardTitle>
          <CardDescription>
            Calls atomic <code>set_variant_price()</code> RPC — logs immutable history and blocks
            invalid discounts ≥ retail. <code>cost</code> &amp; <code>min_selling</code> are hidden
            from public customers by PostgreSQL RLS.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold">Variant</label>
              <select
                className="input-field"
                value={variantId}
                onChange={(e) => setVariantId(e.target.value)}
              >
                {variants.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.variant_name} ({v.sku})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Price Tier</label>
              <select
                className="input-field"
                value={priceType}
                onChange={(e) =>
                  setPriceType(e.target.value as (typeof PRICE_TYPES)[number])
                }
              >
                {PRICE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t.replace('_', ' ').toUpperCase()}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Amount (INR)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  className="input-field"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                />
                <Button type="submit" disabled={busy || !variantId}>
                  <Save className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Variant Price Matrix</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-y border-sage-200 bg-sage-50 text-xs font-semibold uppercase text-muted">
              <tr>
                <th className="p-4">Variant</th>
                <th className="p-4">Retail</th>
                <th className="p-4">Wholesale</th>
                <th className="p-4">Bulk</th>
                <th className="p-4">Discount</th>
                <th className="p-4">
                  <span className="inline-flex items-center gap-1">
                    <Lock className="h-3 w-3" /> Min Sell
                  </span>
                </th>
                <th className="p-4">
                  <span className="inline-flex items-center gap-1">
                    <Lock className="h-3 w-3" /> Cost
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage-100">
              {variants.map((v) => {
                const fmt = (k: string) =>
                  v.prices[k] !== undefined ? `₹${v.prices[k].toLocaleString('en-IN')}` : '—';
                return (
                  <tr key={v.id} className="hover:bg-sage-50/50">
                    <td className="p-4">
                      <p className="font-semibold text-forest-950">{v.variant_name}</p>
                      <p className="font-mono text-xs text-muted">{v.sku}</p>
                    </td>
                    <td className="p-4">{fmt('retail')}</td>
                    <td className="p-4">{fmt('wholesale')}</td>
                    <td className="p-4">{fmt('bulk')}</td>
                    <td className="p-4 text-emerald-700">{fmt('discount')}</td>
                    <td className="p-4 text-earth-800">{fmt('min_selling')}</td>
                    <td className="p-4 text-earth-800">{fmt('cost')}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5 text-forest-700" /> Price Change History
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-y border-sage-200 bg-sage-50 text-xs font-semibold uppercase text-muted">
              <tr>
                <th className="p-4">SKU</th>
                <th className="p-4">Tier</th>
                <th className="p-4">Old Price</th>
                <th className="p-4">New Price</th>
                <th className="p-4">Changed At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage-100">
              {history.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-muted">
                    No price updates recorded yet.
                  </td>
                </tr>
              ) : (
                history.map((h) => (
                  <tr key={h.id}>
                    <td className="p-4 font-mono text-xs">{h.variant_sku}</td>
                    <td className="p-4">
                      <Badge variant="earth" className="uppercase">{h.price_type}</Badge>
                    </td>
                    <td className="p-4 text-muted">
                      {h.old_price !== null ? `₹${h.old_price}` : '—'}
                    </td>
                    <td className="p-4 font-semibold text-forest-950">₹{h.new_price}</td>
                    <td className="p-4 text-xs text-muted">{formatDateTime(h.created_at)}</td>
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
