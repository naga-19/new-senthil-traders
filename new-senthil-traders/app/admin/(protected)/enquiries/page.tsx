import { requireAdminPage } from '@/lib/admin/auth';
import EnquiriesClient, { type AdminEnquiryItem } from '@/components/admin/EnquiriesClient';

export default async function AdminEnquiriesPage() {
  const { supabase } = await requireAdminPage();

  const { data } = await supabase
    .from('enquiries')
    .select(
      'id, customer_name, phone, email, product_interest, quantity_note, message, language_code, status, internal_notes, created_at',
    )
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">Customer Enquiries</h1>
        <p className="mt-1 text-sm text-muted">
          Review quotation requests, track workflow status, add internal notes, and contact buyers.
        </p>
      </div>
      <EnquiriesClient enquiries={(data ?? []) as AdminEnquiryItem[]} />
    </div>
  );
}
