import { requireAdminPage } from '@/lib/admin/auth';
import InventoryClient, {
  type InventoryRow,
  type InventoryTxRow,
} from '@/components/admin/InventoryClient';

export default async function AdminInventoryPage() {
  const { supabase } = await requireAdminPage();

  const [varRes, txRes] = await Promise.all([
    supabase
      .from('product_variants')
      .select(
        'id, sku, variant_name, unit, stock_status, is_active, inventory(on_hand_quantity, reserved_quantity, available_quantity, reorder_level, location)',
      )
      .order('sku'),
    supabase
      .from('inventory_transactions')
      .select(
        'id, transaction_type, quantity, reference, notes, on_hand_after, reserved_after, created_at, product_variants(sku)',
      )
      .order('created_at', { ascending: false })
      .limit(40),
  ]);

  const rows: InventoryRow[] = (varRes.data ?? []).map((v) => {
    const invRaw = v.inventory as unknown;
    const inv = (Array.isArray(invRaw) ? invRaw[0] : invRaw) as {
      on_hand_quantity?: number;
      reserved_quantity?: number;
      available_quantity?: number;
      reorder_level?: number;
      location?: string;
    } | null;

    return {
      variant_id: v.id,
      sku: v.sku,
      variant_name: v.variant_name,
      unit: v.unit,
      location: inv?.location ?? 'Main Warehouse',
      on_hand_quantity: Number(inv?.on_hand_quantity ?? 0),
      reserved_quantity: Number(inv?.reserved_quantity ?? 0),
      available_quantity: Number(inv?.available_quantity ?? 0),
      reorder_level: Number(inv?.reorder_level ?? 10),
      stock_status: v.stock_status,
      is_active: v.is_active,
    };
  });

  const transactions: InventoryTxRow[] = (txRes.data ?? []).map((t) => {
    const v = t.product_variants as unknown as { sku?: string } | null;
    return {
      id: t.id,
      variant_sku: v?.sku ?? '—',
      transaction_type: t.transaction_type,
      quantity: Number(t.quantity),
      reference: t.reference,
      notes: t.notes,
      on_hand_after: t.on_hand_after !== null ? Number(t.on_hand_after) : null,
      reserved_after: t.reserved_after !== null ? Number(t.reserved_after) : null,
      created_at: t.created_at,
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">
          Inventory &amp; Stock Ledger
        </h1>
        <p className="mt-1 text-sm text-muted">
          Track on-hand, reserved, and available stock with atomic transaction history.
        </p>
      </div>
      <InventoryClient rows={rows} transactions={transactions} />
    </div>
  );
}
