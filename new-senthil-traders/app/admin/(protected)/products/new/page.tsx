import { requireAdminPage } from '@/lib/admin/auth';
import ProductForm from '@/components/admin/ProductForm';

export default async function NewProductPage() {
  const { supabase } = await requireAdminPage();
  const { data: categories } = await supabase
    .from('categories')
    .select('id, name, slug')
    .order('sort_order', { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">Create Product</h1>
        <p className="mt-1 text-sm text-muted">
          Add a new product with English, Tamil, and Malayalam details.
        </p>
      </div>
      <ProductForm mode="create" categories={categories ?? []} />
    </div>
  );
}
