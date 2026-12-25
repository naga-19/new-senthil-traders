import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { requireAdminApi, logAdminActivity } from '@/lib/admin/auth';
import { adminProductInputSchema } from '@/lib/admin/validators';

export async function GET(req: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const url = new URL(req.url);
  const search = url.searchParams.get('search')?.trim().toLowerCase() ?? '';
  const status = url.searchParams.get('status') ?? 'all';
  const category = url.searchParams.get('category') ?? 'all';

  const { data, error } = await auth.session.supabase
    .from('products')
    .select(
      `
      id, category_id, slug, sku, price, currency, unit, stock_quantity, is_active, is_featured, created_at, updated_at,
      categories(id, slug, name),
      product_translations(id, language_code, name, short_description, description, specifications, seo_title, seo_description),
      product_images(id, storage_path, alt_text, sort_order, is_primary)
    `,
    )
    .order('updated_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const rows = (data ?? []) as Array<Record<string, unknown>>;
  const filtered = rows.filter((p) => {
    if (status === 'active' && !p.is_active) return false;
    if (status === 'inactive' && p.is_active) return false;
    if (category !== 'all' && p.category_id !== category) return false;
    if (!search) return true;
    const trs = (p.product_translations as Array<{ name?: string }> | undefined) ?? [];
    const text = [p.slug, p.sku, ...trs.map((t) => t.name)].join(' ').toLowerCase();
    return text.includes(search);
  });

  return NextResponse.json({ items: filtered, total: filtered.length });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const input = adminProductInputSchema.parse(body);

    const { supabase } = auth.session;

    // Verify referenced category exists
    const { data: cat } = await supabase
      .from('categories')
      .select('id')
      .eq('id', input.category_id)
      .maybeSingle();

    if (!cat) {
      return NextResponse.json({ error: 'Selected category does not exist.' }, { status: 400 });
    }

    // Check unique slug
    const { data: dupSlug } = await supabase
      .from('products')
      .select('id')
      .eq('slug', input.slug)
      .maybeSingle();

    if (dupSlug) {
      return NextResponse.json(
        { error: `A product with slug "${input.slug}" already exists.` },
        { status: 409 },
      );
    }

    // Check unique SKU when provided
    if (input.sku) {
      const { data: dupSku } = await supabase
        .from('products')
        .select('id')
        .eq('sku', input.sku)
        .maybeSingle();

      if (dupSku) {
        return NextResponse.json(
          { error: `A product with SKU "${input.sku}" already exists.` },
          { status: 409 },
        );
      }
    }

    const { data: created, error: insertError } = await supabase
      .from('products')
      .insert({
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
      .select('id, slug')
      .single();

    if (insertError || !created) {
      return NextResponse.json(
        { error: insertError?.message ?? 'Failed to create product.' },
        { status: 500 },
      );
    }

    const translationRows = (['en', 'ta', 'ml'] as const).map((lang) => ({
      product_id: created.id,
      language_code: lang,
      locale: lang,
      name: input.translations[lang].name,
      short_description: input.translations[lang].short_description || null,
      description: input.translations[lang].description || null,
      seo_title: input.translations[lang].seo_title || null,
      seo_description: input.translations[lang].seo_description || null,
      specifications: input.translations[lang].specifications ?? {},
    }));

    const { error: trError } = await supabase
      .from('product_translations')
      .insert(translationRows);

    if (trError) {
      // Roll back product if translations fail
      await supabase.from('products').delete().eq('id', created.id);
      return NextResponse.json({ error: trError.message }, { status: 500 });
    }

    await logAdminActivity(auth.session, {
      action: 'product.created',
      entityType: 'product',
      entityId: created.id,
      summary: `Created product "${input.translations.en.name}" (${created.slug})`,
    });

    return NextResponse.json({ ok: true, id: created.id, slug: created.slug }, { status: 201 });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json(
        { error: 'Please check the product fields.', issues: err.flatten().fieldErrors },
        { status: 400 },
      );
    }
    return NextResponse.json({ error: 'Unable to create product.' }, { status: 500 });
  }
}
