'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, MessageCircle, Trash2, Save, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { useToast } from '@/components/ui/toast';
import { formatDateTime } from '@/lib/utils';

export interface AdminEnquiryItem {
  id: string;
  customer_name: string;
  phone: string;
  email: string | null;
  product_interest: string | null;
  quantity_note: string | null;
  message: string;
  language_code: string;
  status: 'new' | 'contacted' | 'in_progress' | 'resolved' | 'closed' | 'spam';
  internal_notes: string | null;
  created_at: string;
}

const STATUS_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
  { value: 'spam', label: 'Spam' },
] as const;

export default function EnquiriesClient({ enquiries }: { enquiries: AdminEnquiryItem[] }) {
  const router = useRouter();
  const { notify } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [selected, setSelected] = useState<AdminEnquiryItem | null>(null);
  const [draftStatus, setDraftStatus] = useState<AdminEnquiryItem['status']>('new');
  const [draftNotes, setDraftNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminEnquiryItem | null>(null);

  const openDetail = (item: AdminEnquiryItem) => {
    setSelected(item);
    setDraftStatus(item.status);
    setDraftNotes(item.internal_notes ?? '');
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((e) => {
      if (statusFilter !== 'all' && e.status !== statusFilter) return false;
      if (dateFilter && !e.created_at.startsWith(dateFilter)) return false;
      if (!q) return true;
      return `${e.customer_name} ${e.phone} ${e.email ?? ''} ${e.product_interest ?? ''} ${e.message}`
        .toLowerCase()
        .includes(q);
    });
  }, [enquiries, search, statusFilter, dateFilter]);

  const handleSave = async () => {
    if (!selected) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: draftStatus, internal_notes: draftNotes }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || 'Update failed.');
      notify('Enquiry updated.', 'success');
      setSelected(null);
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || 'Delete failed.');
      notify('Enquiry deleted.', 'success');
      setDeleteTarget(null);
      if (selected?.id === deleteTarget.id) setSelected(null);
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const badgeVariant = (status: string) => {
    if (status === 'new') return 'info';
    if (status === 'contacted' || status === 'in_progress') return 'warning';
    if (status === 'resolved') return 'success';
    if (status === 'spam') return 'danger';
    return 'secondary';
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-sage-200 bg-white p-4 shadow-sm">
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer, phone…"
            className="input-field py-2 pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field w-auto py-2"
        >
          <option value="all">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="input-field w-auto py-2"
          aria-label="Filter by date"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className={`overflow-hidden ${selected ? 'lg:col-span-7' : 'lg:col-span-12'}`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-sage-200 bg-sage-50 text-xs font-semibold uppercase tracking-wider text-muted">
                <tr>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Product</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Date</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sage-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-10 text-center text-muted">
                      No enquiries found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((enq) => (
                    <tr
                      key={enq.id}
                      onClick={() => openDetail(enq)}
                      className={`cursor-pointer hover:bg-sage-50/70 ${
                        selected?.id === enq.id ? 'bg-forest-50/60' : ''
                      }`}
                    >
                      <td className="p-4">
                        <p className="font-semibold text-forest-950">{enq.customer_name}</p>
                        <p className="text-xs text-muted">{enq.phone}</p>
                      </td>
                      <td className="p-4 text-muted">
                        {enq.product_interest || 'General'}
                      </td>
                      <td className="p-4">
                        <Badge variant={badgeVariant(enq.status)} className="capitalize">
                          {enq.status.replace('_', ' ')}
                        </Badge>
                      </td>
                      <td className="p-4 text-xs text-muted">{formatDateTime(enq.created_at)}</td>
                      <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(enq)}
                          aria-label="Delete enquiry"
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {selected && (
          <Card className="lg:col-span-5">
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle>Enquiry Details</CardTitle>
              <Button size="icon" variant="ghost" onClick={() => setSelected(null)}>
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <p className="font-display text-lg font-bold text-forest-950">
                  {selected.customer_name}
                </p>
                <p className="text-muted">
                  {selected.phone} {selected.email ? `· ${selected.email}` : ''}
                </p>
                <p className="mt-1 text-xs text-muted">
                  Locale: {selected.language_code.toUpperCase()} · {formatDateTime(selected.created_at)}
                </p>
              </div>

              {(selected.product_interest || selected.quantity_note) && (
                <div className="rounded-xl bg-sage-50 p-3 text-xs">
                  {selected.product_interest && (
                    <p><strong>Product:</strong> {selected.product_interest}</p>
                  )}
                  {selected.quantity_note && (
                    <p><strong>Quantity:</strong> {selected.quantity_note}</p>
                  )}
                </div>
              )}

              <div>
                <p className="mb-1 text-xs font-semibold uppercase text-muted">Customer Message</p>
                <p className="whitespace-pre-wrap rounded-xl border border-sage-200 bg-white p-3 text-sm">
                  {selected.message}
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Status</label>
                <select
                  className="input-field"
                  value={draftStatus}
                  onChange={(e) => setDraftStatus(e.target.value as AdminEnquiryItem['status'])}
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Internal Notes</label>
                <textarea
                  rows={3}
                  className="input-field"
                  value={draftNotes}
                  onChange={(e) => setDraftNotes(e.target.value)}
                  placeholder="Private follow-up notes for your team…"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <Button disabled={busy} onClick={handleSave} className="flex-1">
                  <Save className="h-4 w-4" />
                  {busy ? 'Saving…' : 'Save Update'}
                </Button>
                <a
                  href={`https://wa.me/${selected.phone.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#1C8B4C] px-4 text-xs font-semibold text-white hover:bg-[#16743E]"
                >
                  <MessageCircle className="h-4 w-4" /> WhatsApp
                </a>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete enquiry?"
        description={`Remove enquiry from "${deleteTarget?.customer_name ?? ''}" permanently?`}
        confirmLabel="Delete"
        destructive
        busy={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
