import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { requireAdminApi, logAdminActivity } from '@/lib/admin/auth';
import { adminCategoryInputSchema } from '@/lib/admin/validators';

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.session.supabase
    .from('categories')
    .select(
      'id, name, slug, description, image_url, is_active, sort_order, created_at, category_translations(id, language_code, name, description, seo_title, seo_description)',
    )
    .order('sort_order', { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ items: data ?? [] });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const input = adminCategoryInputSchema.parse(body);
    const { supabase } = auth.session;

    const { data: dup } = await supabase
      .from('categories')
      .select('id')
      .eq('slug', input.slug)
      .maybeSingle();

    if (dup) {
      return NextResponse.json(
        { error: `Category slug "${input.slug}" already exists.` },
        { status: 409 },
      );
    }

    const { data: created, error } = await supabase
      .from('categories')
      .insert({
        name: input.translations.en.name,
        slug: input.slug,
        description: input.translations.en.description || null,
        image_url: input.image_url || null,
        sort_order: input.sort_order,
        is_active: input.is_active,
        name_en: input.translations.en.name,
        name_ta: input.translations.ta.name,
        name_ml: input.translations.ml.name,
      })
      .select('id, slug')
      .single();

    if (error || !created) {
      return NextResponse.json(
        { error: error?.message ?? 'Failed to create category.' },
        { status: 500 },
      );
    }

    const rows = (['en', 'ta', 'ml'] as const).map((lang) => ({
      category_id: created.id,
      language_code: lang,
      name: input.translations[lang].name,
      description: input.translations[lang].description || null,
      seo_title: input.translations[lang].seo_title || null,
      seo_description: input.translations[lang].seo_description || null,
    }));

    const { error: trErr } = await supabase.from('category_translations').insert(rows);
    if (trErr) {
      await supabase.from('categories').delete().eq('id', created.id);
      return NextResponse.json({ error: trErr.message }, { status: 500 });
    }

    await logAdminActivity(auth.session, {
      action: 'category.created',
      entityType: 'category',
      entityId: created.id,
      summary: `Created category "${input.translations.en.name}" (${created.slug})`,
    });

    return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json(
        { error: 'Please check the category fields.', issues: err.flatten().fieldErrors },
        { status: 400 },
      );
    }
    return NextResponse.json({ error: 'Unable to create category.' }, { status: 500 });
  }
}
