import { NextResponse } from 'next/server';
import { ZodError, z } from 'zod';
import { requireAdminApi, logAdminActivity } from '@/lib/admin/auth';
import { adminMediaMetaUpdateSchema } from '@/lib/admin/validators';
import { STORAGE_BUCKETS } from '@/lib/supabase/storage';
import type { Database } from '@/lib/supabase/types';

const uuidSchema = z.string().uuid();

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: 'Invalid image ID.' }, { status: 400 });
  }

  try {
    const body = await req.json();
    const input = adminMediaMetaUpdateSchema.parse(body);
    const { supabase } = auth.session;

    const { data: current } = await supabase
      .from('product_images')
      .select('id, product_id')
      .eq('id', id)
      .maybeSingle();

    if (!current) {
      return NextResponse.json({ error: 'Image record not found.' }, { status: 404 });
    }

    if (input.is_primary === true) {
      await supabase
        .from('product_images')
        .update({ is_primary: false })
        .eq('product_id', current.product_id);
    }

    const updateFields: Database['public']['Tables']['product_images']['Update'] = {
      alt_text: input.alt_text,
    };
    if (input.sort_order !== undefined) updateFields.sort_order = input.sort_order;
    if (input.is_primary !== undefined) updateFields.is_primary = input.is_primary;

    const { error } = await supabase
      .from('product_images')
      .update(updateFields)
      .eq('id', id);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await logAdminActivity(auth.session, {
      action: 'media.updated',
      entityType: 'media',
      entityId: id,
      summary: `Updated image metadata (${input.is_primary ? 'set primary' : 'alt/order'})`,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json({ error: 'Invalid metadata update.' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Unable to update image.' }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: 'Invalid image ID.' }, { status: 400 });
  }

  const { supabase } = auth.session;

  const { data: img } = await supabase
    .from('product_images')
    .select('id, storage_path')
    .eq('id', id)
    .maybeSingle();

  if (!img) {
    return NextResponse.json({ error: 'Image record not found.' }, { status: 404 });
  }

  const { error } = await supabase.from('product_images').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  if (img.storage_path && !img.storage_path.includes('..') && !img.storage_path.startsWith('/')) {
    await supabase.storage
      .from(STORAGE_BUCKETS.PRODUCT_IMAGES)
      .remove([img.storage_path]);
  }

  await logAdminActivity(auth.session, {
    action: 'media.deleted',
    entityType: 'media',
    entityId: id,
    summary: `Deleted product image "${img.storage_path}"`,
  });

  return NextResponse.json({ ok: true });
}
