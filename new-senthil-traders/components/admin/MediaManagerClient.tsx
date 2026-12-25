'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, Star, Trash2, Save, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { useToast } from '@/components/ui/toast';
import { STORAGE_BUCKETS, type StorageBucket } from '@/lib/supabase/storage';

export interface MediaRow {
  id: string;
  product_id: string;
  product_slug: string;
  storage_path: string;
  public_url: string;
  alt_text: string;
  sort_order: number;
  is_primary: boolean;
}

interface MediaManagerClientProps {
  images: MediaRow[];
  products: Array<{ id: string; slug: string }>;
}

export default function MediaManagerClient({
  images,
  products,
}: MediaManagerClientProps) {
  const router = useRouter();
  const { notify } = useToast();

  const [bucket, setBucket] = useState<StorageBucket>(STORAGE_BUCKETS.PRODUCT_IMAGES);
  const [productId, setProductId] = useState(products[0]?.id ?? '');
  const [altText, setAltText] = useState('');
  const [isPrimary, setIsPrimary] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MediaRow | null>(null);
  const [busy, setBusy] = useState(false);
  const [altEdits, setAltEdits] = useState<Record<string, string>>({});

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      notify('Select an image file first.', 'error');
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('bucket', bucket);
      fd.append(
        'folder',
        bucket === STORAGE_BUCKETS.PRODUCT_IMAGES
          ? 'products'
          : bucket === STORAGE_BUCKETS.CATEGORY_IMAGES
            ? 'categories'
            : 'banners',
      );
      if (bucket === STORAGE_BUCKETS.PRODUCT_IMAGES && productId) {
        fd.append('product_id', productId);
        fd.append('alt_text', altText);
        fd.append('is_primary', String(isPrimary));
      }

      const res = await fetch('/api/admin/media/upload', { method: 'POST', body: fd });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || 'Upload failed.');
      notify(`Uploaded ${j.storage_path}`, 'success');
      setFile(null);
      setAltText('');
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const updateImage = async (id: string, payload: Record<string, unknown>) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/media/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || 'Update failed.');
      notify('Image metadata updated.', 'success');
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
      const res = await fetch(`/api/admin/media/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || 'Delete failed.');
      notify('Image deleted.', 'success');
      setDeleteTarget(null);
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-forest-700" aria-hidden="true" />
            Upload Image to Supabase Storage
          </CardTitle>
          <CardDescription>
            Validated server-side: JPEG, PNG, WebP, or AVIF (5 MB max for products/categories; 8 MB
            for website banners).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpload} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold">Bucket</label>
              <select
                className="input-field"
                value={bucket}
                onChange={(e) => setBucket(e.target.value as StorageBucket)}
              >
                <option value={STORAGE_BUCKETS.PRODUCT_IMAGES}>product-images</option>
                <option value={STORAGE_BUCKETS.CATEGORY_IMAGES}>category-images</option>
                <option value={STORAGE_BUCKETS.WEBSITE_ASSETS}>website-assets</option>
              </select>
            </div>

            {bucket === STORAGE_BUCKETS.PRODUCT_IMAGES && (
              <div>
                <label className="mb-1 block text-xs font-semibold">Assign to Product</label>
                <select
                  className="input-field"
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.slug}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold">Alt Text</label>
              <input
                className="input-field"
                placeholder="Descriptive alt text"
                value={altText}
                onChange={(e) => setAltText(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Image File *</label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="input-field py-2 text-xs"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2 lg:col-span-4">
              {bucket === STORAGE_BUCKETS.PRODUCT_IMAGES ? (
                <label className="inline-flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={isPrimary}
                    onChange={(e) => setIsPrimary(e.target.checked)}
                  />
                  Set as primary product image
                </label>
              ) : (
                <span />
              )}

              <Button type="submit" disabled={uploading || !file}>
                <Upload className="h-4 w-4" aria-hidden="true" />
                {uploading ? 'Uploading…' : 'Upload Image'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Product Images Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {images.length === 0 ? (
          <Card className="col-span-full p-10 text-center text-muted">
            <ImageIcon className="mx-auto mb-2 h-8 w-8 opacity-40" />
            No product image records found yet.
          </Card>
        ) : (
          images.map((img) => {
            const altVal = altEdits[img.id] ?? img.alt_text;
            return (
              <Card key={img.id} className="overflow-hidden">
                <div className="relative aspect-[4/3] bg-sage-100">
                  {/* Standard img tag avoids Next optimization failures for un-uploaded objects */}
                  <img
                    src={img.public_url}
                    alt={img.alt_text || img.product_slug}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.opacity = '0.25';
                    }}
                  />
                  {img.is_primary && (
                    <Badge variant="default" className="absolute left-3 top-3 gap-1">
                      <Star className="h-3 w-3 fill-current" /> Primary
                    </Badge>
                  )}
                </div>
                <CardContent className="space-y-3 p-4">
                  <div>
                    <p className="text-xs font-semibold text-forest-950">{img.product_slug}</p>
                    <p className="truncate font-mono text-[11px] text-muted">
                      {img.storage_path}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <input
                      className="input-field py-1.5 text-xs"
                      value={altVal}
                      onChange={(e) =>
                        setAltEdits((prev) => ({ ...prev, [img.id]: e.target.value }))
                      }
                      aria-label="Alt text"
                    />
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={busy}
                      onClick={() => updateImage(img.id, { alt_text: altVal })}
                    >
                      <Save className="h-3.5 w-3.5" />
                    </Button>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    {!img.is_primary ? (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy}
                        onClick={() =>
                          updateImage(img.id, { alt_text: altVal, is_primary: true })
                        }
                      >
                        <Star className="h-3.5 w-3.5" /> Set Primary
                      </Button>
                    ) : (
                      <span className="text-xs font-medium text-forest-700">Primary image</span>
                    )}
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(img)}
                      aria-label="Delete image"
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete image?"
        description={`Remove "${deleteTarget?.storage_path ?? ''}" from the database and Supabase Storage?`}
        confirmLabel="Delete Image"
        destructive
        busy={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
