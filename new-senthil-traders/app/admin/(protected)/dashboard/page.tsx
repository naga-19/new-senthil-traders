import Link from 'next/link';
import {
  Package,
  CheckCircle2,
  XCircle,
  FolderTree,
  MessageSquare,
  Clock,
  ShoppingCart,
  Activity,
  Plus,
  ArrowRight,
  Image as ImageIcon,
  AlertTriangle,
} from 'lucide-react';
import { requireAdminPage } from '@/lib/admin/auth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDateTime } from '@/lib/utils';

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const session = await requireAdminPage();
  const { supabase } = session;
  const { range = '30d' } = await searchParams;

  const sinceIso =
    range === '7d'
      ? new Date(Date.now() - 7 * 86400_000).toISOString()
      : range === '30d'
        ? new Date(Date.now() - 30 * 86400_000).toISOString()
        : null;

  let enquiriesQuery = supabase
    .from('enquiries')
    .select('id, customer_name, phone, status, product_interest, created_at')
    .order('created_at', { ascending: false });
  if (sinceIso) enquiriesQuery = enquiriesQuery.gte('created_at', sinceIso);

  let ordersQuery = supabase
    .from('orders')
    .select('id, order_number, customer_name, status, total, created_at')
    .order('created_at', { ascending: false });
  if (sinceIso) ordersQuery = ordersQuery.gte('created_at', sinceIso);

  const [
    productsRes,
    categoriesRes,
    enquiriesRes,
    ordersRes,
    logsRes,
    lowStockRes,
  ] = await Promise.all([
    supabase.from('products').select('id, is_active, category_id'),
    supabase.from('categories').select('id, name, slug'),
    enquiriesQuery,
    ordersQuery,
    supabase
      .from('admin_activity_logs')
      .select('id, actor_email, action, summary, created_at')
      .order('created_at', { ascending: false })
      .limit(8),
    supabase
      .from('product_variants')
      .select('id, sku, variant_name, stock_status')
      .in('stock_status', ['low_stock', 'out_of_stock'])
      .eq('is_active', true),
  ]);

  const lowStockVariants = lowStockRes.data ?? [];

  const allProducts = productsRes.data ?? [];
  const allCategories = categoriesRes.data ?? [];
  const allEnquiries = enquiriesRes.data ?? [];
  const allOrders = ordersRes.data ?? [];
  const recentLogs = logsRes.data ?? [];

  const totalProducts = allProducts.length;
  const activeProducts = allProducts.filter((p) => p.is_active).length;
  const inactiveProducts = totalProducts - activeProducts;
  const newEnquiries = allEnquiries.filter((e) => e.status === 'new').length;
  const pendingEnquiries = allEnquiries.filter((e) =>
    ['new', 'contacted', 'in_progress'].includes(e.status),
  ).length;

  const productsByCategory = allCategories.map((c) => ({
    name: c.name,
    count: allProducts.filter((p) => p.category_id === c.id).length,
  }));
  const maxCatCount = Math.max(1, ...productsByCategory.map((c) => c.count));

  const enquiryStatuses = ['new', 'contacted', 'in_progress', 'resolved', 'closed'] as const;
  const enquiriesByStatus = enquiryStatuses.map((s) => ({
    status: s,
    count: allEnquiries.filter((e) => e.status === s).length,
  }));
  const maxEnqCount = Math.max(1, ...enquiriesByStatus.map((e) => e.count));

  const stats = [
    { label: 'Total Products', value: totalProducts, icon: Package, tone: 'text-forest-800 bg-forest-50' },
    { label: 'Active Products', value: activeProducts, icon: CheckCircle2, tone: 'text-emerald-800 bg-emerald-50' },
    { label: 'Inactive Products', value: inactiveProducts, icon: XCircle, tone: 'text-earth-800 bg-earth-100' },
    { label: 'Total Categories', value: allCategories.length, icon: FolderTree, tone: 'text-forest-800 bg-sage-100' },
    { label: 'New Enquiries', value: newEnquiries, icon: MessageSquare, tone: 'text-sky-800 bg-sky-50' },
    { label: 'Pending Enquiries', value: pendingEnquiries, icon: Clock, tone: 'text-amber-800 bg-amber-50' },
    { label: 'Total Orders', value: allOrders.length, icon: ShoppingCart, tone: 'text-forest-900 bg-forest-100' },
    { label: 'Recent Activities', value: recentLogs.length, icon: Activity, tone: 'text-earth-800 bg-earth-50' },
  ];

  const statusBadge = (status: string) => {
    if (status === 'new') return 'info';
    if (status === 'contacted' || status === 'in_progress') return 'warning';
    if (status === 'resolved' || status === 'completed') return 'success';
    return 'secondary';
  };

  return (
    <div className="space-y-6">
      {/* Header + Date Filter + Quick Actions */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-forest-950 sm:text-3xl">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-muted">
            Live database metrics for New Senthil Traders (no simulated numbers).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-sage-200 bg-white p-1">
            {[
              { key: '7d', label: '7D' },
              { key: '30d', label: '30D' },
              { key: 'all', label: 'All' },
            ].map((opt) => (
              <Link
                key={opt.key}
                href={`/admin/dashboard?range=${opt.key}`}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                  range === opt.key
                    ? 'bg-forest-800 text-white'
                    : 'text-muted hover:text-forest-950'
                }`}
              >
                {opt.label}
              </Link>
            ))}
          </div>

          <Link
            href="/admin/products/new"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-forest-800 px-3.5 text-xs font-semibold text-white hover:bg-forest-900"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Product
          </Link>
          <Link
            href="/admin/media"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-sage-200 bg-white px-3.5 text-xs font-semibold text-forest-900 hover:bg-sage-50"
          >
            <ImageIcon className="h-4 w-4" aria-hidden="true" />
            Media
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <Card key={label}>
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-xs font-medium text-muted">{label}</p>
                <p className="mt-1.5 font-display text-3xl font-bold text-forest-950">
                  {value}
                </p>
              </div>
              <span className={`grid h-11 w-11 place-items-center rounded-xl ${tone}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Low Stock Alert Widget */}
      {lowStockVariants.length > 0 && (
        <div
          role="alert"
          className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
            <div>
              <p className="font-semibold">
                {lowStockVariants.length} active variant(s) need restocking
              </p>
              <p className="text-xs text-amber-900/80">
                {lowStockVariants
                  .slice(0, 4)
                  .map((v) => v.variant_name)
                  .join(', ')}
                {lowStockVariants.length > 4 ? '…' : ''}
              </p>
            </div>
          </div>
          <Link
            href="/admin/inventory"
            className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg bg-amber-700 px-3.5 text-xs font-semibold text-white hover:bg-amber-800"
          >
            Open Inventory
          </Link>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Products by Category</CardTitle>
            <CardDescription>Live count from public.products</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {productsByCategory.length === 0 ? (
              <p className="text-sm text-muted">No categories created yet.</p>
            ) : (
              productsByCategory.map((item) => (
                <div key={item.name} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-forest-950">{item.name}</span>
                    <span className="text-muted">{item.count}</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-sage-100">
                    <div
                      className="h-full rounded-full bg-forest-700 transition-all"
                      style={{ width: `${(item.count / maxCatCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Enquiries by Status</CardTitle>
            <CardDescription>
              Filtered window: {range === 'all' ? 'All time' : `Last ${range}`}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {enquiriesByStatus.map((item) => (
              <div key={item.status} className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="capitalize text-forest-950">
                    {item.status.replace('_', ' ')}
                  </span>
                  <span className="text-muted">{item.count}</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-sage-100">
                  <div
                    className="h-full rounded-full bg-earth-500 transition-all"
                    style={{ width: `${(item.count / maxEnqCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Recent Enquiries & Orders */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Recent Enquiries</CardTitle>
              <CardDescription>Latest customer quotation requests</CardDescription>
            </div>
            <Link
              href="/admin/enquiries"
              className="inline-flex items-center gap-1 text-xs font-semibold text-forest-800 hover:underline"
            >
              View all <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent>
            {allEnquiries.length === 0 ? (
              <p className="rounded-xl bg-sage-50 p-4 text-center text-sm text-muted">
                No enquiries recorded in this period.
              </p>
            ) : (
              <ul className="divide-y divide-sage-100">
                {allEnquiries.slice(0, 5).map((enq) => (
                  <li key={enq.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-forest-950">
                        {enq.customer_name}
                      </p>
                      <p className="truncate text-xs text-muted">
                        {enq.product_interest || 'General enquiry'} · {formatDateTime(enq.created_at)}
                      </p>
                    </div>
                    <Badge variant={statusBadge(enq.status)} className="capitalize">
                      {enq.status.replace('_', ' ')}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Recent Orders</CardTitle>
              <CardDescription>Ready for Phase 4 online ordering</CardDescription>
            </div>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-forest-800 hover:underline"
            >
              View all <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent>
            {allOrders.length === 0 ? (
              <p className="rounded-xl bg-sage-50 p-4 text-center text-sm text-muted">
                No orders yet. Checkout flows are planned for a future phase.
              </p>
            ) : (
              <ul className="divide-y divide-sage-100">
                {allOrders.slice(0, 5).map((ord) => (
                  <li key={ord.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-forest-950">
                        #{ord.order_number} · {ord.customer_name}
                      </p>
                      <p className="text-xs text-muted">
                        INR {Number(ord.total).toLocaleString('en-IN')} · {formatDateTime(ord.created_at)}
                      </p>
                    </div>
                    <Badge variant={statusBadge(ord.status)} className="capitalize">
                      {ord.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Activity Audit Log */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Administrator Activity</CardTitle>
          <CardDescription>Immutable audit trail from public.admin_activity_logs</CardDescription>
        </CardHeader>
        <CardContent>
          {recentLogs.length === 0 ? (
            <p className="rounded-xl bg-sage-50 p-4 text-center text-sm text-muted">
              Administrator actions (create/update/delete) will be logged here automatically.
            </p>
          ) : (
            <ul className="divide-y divide-sage-100">
              {recentLogs.map((log) => (
                <li key={log.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-medium text-forest-950">{log.summary}</p>
                    <p className="text-xs text-muted">
                      {log.actor_email || 'Admin'} · <code>{log.action}</code>
                    </p>
                  </div>
                  <span className="text-xs text-muted">{formatDateTime(log.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
