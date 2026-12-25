import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminApi, logAdminActivity } from '@/lib/admin/auth';
import {
  sanitizeStoragePath,
  STORAGE_BUCKETS,
  validateStorageUpload,
  type StorageBucket,
} from '@/lib/supabase/storage';

const bucketSchema = z.enum([
  STORAGE_BUCKETS.PRODUCT_IMAGES,
  STORAGE_BUCKETS.CATEGORY_IMAGES,
  STORAGE_BUCKETS.WEBSITE_ASSETS,
]);

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const formData = await req.formData();
    const file = formData.get('file');
    const bucketRaw = String(formData.get('bucket') ?? '');
    const folderRaw = String(formData.get('folder') ?? 'uploads');
    const productIdRaw = formData.get('product_id');
    const altTextRaw = String(formData.get('alt_text') ?? '').trim();
    const isPrimaryRaw = String(formData.get('is_primary') ?? 'false') === 'true';

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Image file is required.' }, { status: 400 });
    }

    const bucketParsed = bucketSchema.safeParse(bucketRaw);
    if (!bucketParsed.success) {
      return NextResponse.json({ error: 'Invalid storage bucket.' }, { status: 400 });
    }
    const bucket: StorageBucket = bucketParsed.data;

    // Validate MIME type and file size
    const validation = validateStorageUpload(bucket, {
      name: file.name,
      type: file.type,
      size: file.size,
    });
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    // Validate file extension
    const dotIndex = file.name.lastIndexOf('.');
    const ext = dotIndex >= 0 ? file.name.slice(dotIndex).toLowerCase() : '';
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { error: 'Unsupported file extension. Use .jpg, .jpeg, .png, .webp, or .avif.' },
        { status: 400 },
      );
    }

    const uniqueName = `${Date.now()}-${file.name}`;
    const storagePath = sanitizeStoragePath(folderRaw, uniqueName);
    const bytes = await file.arrayBuffer();

    const { supabase } = auth.session;
    const { error: uploadErr } = await supabase.storage
      .from(bucket)
      .upload(storagePath, bytes, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadErr) {
      return NextResponse.json(
        { error: `Upload failed: ${uploadErr.message}` },
        { status: 500 },
      );
    }

    let dbRecord = null;
    if (bucket === STORAGE_BUCKETS.PRODUCT_IMAGES && typeof productIdRaw === 'string' && productIdRaw) {
      const uuidCheck = z.string().uuid().safeParse(productIdRaw);
      if (!uuidCheck.success) {
        return NextResponse.json({ error: 'Invalid product_id.' }, { status: 400 });
      }

      if (isPrimaryRaw) {
        await supabase
          .from('product_images')
          .update({ is_primary: false })
          .eq('product_id', uuidCheck.data);
      }

      const { data: inserted, error: dbErr } = await supabase
        .from('product_images')
        .insert({
          product_id: uuidCheck.data,
          storage_path: storagePath,
          alt_text: altTextRaw || file.name,
          sort_order: isPrimaryRaw ? 1 : 10,
          is_primary: isPrimaryRaw,
        })
        .select('id, storage_path, alt_text, sort_order, is_primary')
        .single();

      if (dbErr) {
        // Clean up uploaded object so no orphan remains if DB record insert fails
        await supabase.storage.from(bucket).remove([storagePath]);
        return NextResponse.json({ error: dbErr.message }, { status: 500 });
      }
      dbRecord = inserted;
    }

    const { data: pub } = supabase.storage.from(bucket).getPublicUrl(storagePath);

    await logAdminActivity(auth.session, {
      action: 'media.uploaded',
      entityType: 'media',
      entityId: dbRecord?.id ?? storagePath,
      summary: `Uploaded "${storagePath}" to ${bucket}`,
      metadata: { bucket, size: file.size, mime: file.type },
    });

    return NextResponse.json(
      {
        ok: true,
        bucket,
        storage_path: storagePath,
        public_url: pub.publicUrl,
        record: dbRecord,
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json({ error: 'Unable to upload file.' }, { status: 500 });
  }
}
