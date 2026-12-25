import { requireAdminPage } from '@/lib/admin/auth';
import ReportsClient, { type LowStockItem } from '@/components/admin/ReportsClient';

export default async function AdminReportsPage() {
  const { supabase } = await requireAdminPage();

  const { data } = await supabase
    .from('product_variants')
    .select('sku, variant_name, stock_status, inventory(available_quantity, reorder_level)')
    .in('stock_status', ['low_stock', 'out_of_stock'])
    .order('sku');

  const lowStock: LowStockItem[] = (data ?? []).map((v) => {
    const invRaw = v.inventory as unknown;
    const inv = (Array.isArray(invRaw) ? invRaw[0] : invRaw) as {
      available_quantity?: number;
      reorder_level?: number;
    } | null;
    return {
      sku: v.sku,
      variant_name: v.variant_name,
      available_quantity: Number(inv?.available_quantity ?? 0),
      reorder_level: Number(inv?.reorder_level ?? 10),
      stock_status: v.stock_status === 'out_of_stock' ? 'out_of_stock' : 'low_stock',
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">
          Import, Export &amp; Reports
        </h1>
        <p className="mt-1 text-sm text-muted">
          Bulk CSV product import/export, price lists, and low-stock monitoring reports.
        </p>
      </div>
      <ReportsClient lowStock={lowStock} />
    </div>
  );
}
