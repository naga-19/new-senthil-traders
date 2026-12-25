import { requireAdminPage } from '@/lib/admin/auth';
import OrdersClient, { type AdminOrderRow } from '@/components/admin/OrdersClient';

export default async function AdminOrdersPage() {
  const { supabase } = await requireAdminPage();

  const { data } = await supabase
    .from('orders')
    .select(
      'id, order_number, customer_name, phone, email, status, total, notes, created_at, order_items(id)',
    )
    .order('created_at', { ascending: false });

  const rows: AdminOrderRow[] = (data ?? []).map((o) => {
    const items = (o.order_items as Array<{ id: string }> | null) ?? [];
    return {
      id: o.id,
      order_number: o.order_number,
      customer_name: o.customer_name,
      phone: o.phone,
      email: o.email,
      status: o.status,
      total: Number(o.total),
      notes: o.notes,
      created_at: o.created_at,
      items_count: items.length,
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">Orders</h1>
        <p className="mt-1 text-sm text-muted">
          Connected directly to existing <code>public.orders</code> &amp; <code>order_items</code> tables.
        </p>
      </div>
      <OrdersClient orders={rows} />
    </div>
  );
}
