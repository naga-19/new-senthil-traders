import { NextResponse } from 'next/server';
import { ZodError, z } from 'zod';
import { requireAdminApi, logAdminActivity } from '@/lib/admin/auth';
import { adminProductInputSchema } from '@/lib/admin/validators';

const uuidSchema = z.string().uuid();

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: 'Invalid product ID.' }, { status: 400 });
  }

  const { data, error } = await auth.session.supabase
    .from('products')
    .select(
      `
      id, category_id, slug, sku, price, currency, unit, stock_quantity, is_active, is_featured, created_at, updated_at,
      product_translations(id, language_code, name, short_description, description, specifications, seo_title, seo_description),
      product_images(id, storage_path, alt_text, sort_order, is_primary)
    `,
    )
    .eq('id', id)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: 'Product not found.' }, { status: 404 });

  return NextResponse.json({ product: data });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: 'Invalid product ID.' }, { status: 400 });
  }

  try {
    const body = await req.json();
    const input = adminProductInputSchema.parse(body);
    const { supabase } = auth.session;

    const { data: existing } = await supabase
      .from('products')
      .select('id, slug')
      .eq('id', id)
      .maybeSingle();

    if (!existing) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    }

    const { data: dupSlug } = await supabase
      .from('products')
      .select('id')
      .eq('slug', input.slug)
      .neq('id', id)
      .maybeSingle();

    if (dupSlug) {
      return NextResponse.json(
        { error: `Another product already uses slug "${input.slug}".` },
        { status: 409 },
      );
    }

    if (input.sku) {
      const { data: dupSku } = await supabase
        .from('products')
        .select('id')
        .eq('sku', input.sku)
        .neq('id', id)
        .maybeSingle();

      if (dupSku) {
        return NextResponse.json(
          { error: `Another product already uses SKU "${input.sku}".` },
          { status: 409 },
        );
      }
    }

    const { error: updateErr } = await supabase
      .from('products')
      .update({
        category_id: input.category_id,
        slug: input.slug,
        sku: input.sku,
        price: input.price,
        currency: input.currency,
        unit: input.unit,
        stock_quantity: input.stock_quantity,
        is_active: input.is_active,
        is_featured: input.is_featured,
      })
      .eq('id', id);

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 500 });
    }

    for (const lang of ['en', 'ta', 'ml'] as const) {
      const tr = input.translations[lang];
      const { error: trErr } = await supabase
        .from('product_translations')
        .upsert(
          {
            product_id: id,
            language_code: lang,
            locale: lang,
            name: tr.name,
            short_description: tr.short_description || null,
            description: tr.description || null,
            seo_title: tr.seo_title || null,
            seo_description: tr.seo_description || null,
            specifications: tr.specifications ?? {},
          },
          { onConflict: 'product_id,language_code' },
        );
      if (trErr) {
        return NextResponse.json({ error: trErr.message }, { status: 500 });
      }
    }

    await logAdminActivity(auth.session, {
      action: 'product.updated',
      entityType: 'product',
      entityId: id,
      summary: `Updated product "${input.translations.en.name}" (${input.slug})`,
    });

    return NextResponse.json({ ok: true, id });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json(
        { error: 'Please check the product fields.', issues: err.flatten().fieldErrors },
        { status: 400 },
      );
    }
    return NextResponse.json({ error: 'Unable to update product.' }, { status: 500 });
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
    return NextResponse.json({ error: 'Invalid product ID.' }, { status: 400 });
  }

  const { supabase } = auth.session;

  const { data: prod } = await supabase
    .from('products')
    .select('id, slug')
    .eq('id', id)
    .maybeSingle();

  if (!prod) {
    return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
  }

  // Prevent accidental deletion if referenced by existing order_items
  const { count: orderRefCount } = await supabase
    .from('order_items')
    .select('id', { count: 'exact', head: true })
    .eq('product_id', id);

  if (orderRefCount && orderRefCount > 0) {
    return NextResponse.json(
      {
        error:
          'This product is referenced by existing orders and cannot be deleted. Deactivate it instead.',
      },
      { status: 409 },
    );
  }

  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logAdminActivity(auth.session, {
    action: 'product.deleted',
    entityType: 'product',
    entityId: id,
    summary: `Deleted product (${prod.slug})`,
  });

  return NextResponse.json({ ok: true });
}
