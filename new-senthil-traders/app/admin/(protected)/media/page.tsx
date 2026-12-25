import { requireAdminPage } from '@/lib/admin/auth';
import { resolveStoragePublicUrl, STORAGE_BUCKETS } from '@/lib/supabase/storage';
import MediaManagerClient, { type MediaRow } from '@/components/admin/MediaManagerClient';

export default async function AdminMediaPage() {
  const { supabase } = await requireAdminPage();

  const [imgRes, prodRes] = await Promise.all([
    supabase
      .from('product_images')
      .select('id, product_id, storage_path, alt_text, sort_order, is_primary, products(slug)')
      .order('sort_order', { ascending: true }),
    supabase.from('products').select('id, slug').order('slug'),
  ]);

  const rows: MediaRow[] = (imgRes.data ?? []).map((img) => {
    const prod = img.products as unknown as { slug?: string } | null;
    return {
      id: img.id,
      product_id: img.product_id,
      product_slug: prod?.slug ?? '—',
      storage_path: img.storage_path,
      public_url: resolveStoragePublicUrl(STORAGE_BUCKETS.PRODUCT_IMAGES, img.storage_path),
      alt_text: img.alt_text ?? '',
      sort_order: img.sort_order,
      is_primary: img.is_primary,
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">Media Library</h1>
        <p className="mt-1 text-sm text-muted">
          Upload, preview, organize alt text, set primary images, and delete assets securely.
        </p>
      </div>
      <MediaManagerClient images={rows} products={prodRes.data ?? []} />
    </div>
  );
}
