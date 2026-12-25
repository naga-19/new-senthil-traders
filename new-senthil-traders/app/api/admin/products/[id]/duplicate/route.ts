import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminApi, logAdminActivity } from '@/lib/admin/auth';
import { generateUniqueSku } from '@/lib/phase4/csv';

const uuidSchema = z.string().uuid();

export async function POST(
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

  const { data: source, error: fetchErr } = await supabase
    .from('products')
    .select(
      'category_id, slug, sku, price, currency, unit, stock_quantity, product_translations(language_code, name, short_description, description, specifications, seo_title, seo_description)',
    )
    .eq('id', id)
    .maybeSingle();

  if (fetchErr || !source) {
    return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
  }

  const suffix = Math.random().toString(36).slice(2, 6);
  const newSlug = `${source.slug}-copy-${suffix}`;
  const newSku = generateUniqueSku(source.slug);

  const { data: created, error: insertErr } = await supabase
    .from('products')
    .insert({
      category_id: source.category_id,
      slug: newSlug,
      sku: newSku,
      price: source.price,
      currency: source.currency,
      unit: source.unit,
      stock_quantity: 0,
      is_active: false, // Safe draft duplicate
      is_featured: false,
    })
    .select('id, slug')
    .single();

  if (insertErr || !created) {
    return NextResponse.json(
      { error: insertErr?.message ?? 'Failed to duplicate product.' },
      { status: 500 },
    );
  }

  const trs =
    (source.product_translations as Array<{
      language_code: 'en' | 'ta' | 'ml';
      name: string;
      short_description: string | null;
      description: string | null;
      specifications: Record<string, string> | null;
      seo_title: string | null;
      seo_description: string | null;
    }> | null) ?? [];

  if (trs.length > 0) {
    await supabase.from('product_translations').insert(
      trs.map((t) => ({
        product_id: created.id,
        language_code: t.language_code,
        locale: t.language_code,
        name: `${t.name} (Copy)`,
        short_description: t.short_description,
        description: t.description,
        specifications: t.specifications ?? {},
        seo_title: t.seo_title,
        seo_description: t.seo_description,
      })),
    );
  }

  await logAdminActivity(auth.session, {
    action: 'product.duplicated',
    entityType: 'product',
    entityId: created.id,
    summary: `Duplicated "${source.slug}" as draft "${created.slug}" (${newSku})`,
  });

  return NextResponse.json({ ok: true, id: created.id, slug: created.slug, sku: newSku }, { status: 201 });
}
