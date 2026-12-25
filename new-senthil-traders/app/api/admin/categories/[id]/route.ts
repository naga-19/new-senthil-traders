import { NextResponse } from 'next/server';
import { ZodError, z } from 'zod';
import { requireAdminApi, logAdminActivity } from '@/lib/admin/auth';
import { adminCategoryInputSchema } from '@/lib/admin/validators';

const uuidSchema = z.string().uuid();

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: 'Invalid category ID.' }, { status: 400 });
  }

  try {
    const body = await req.json();
    const input = adminCategoryInputSchema.parse(body);
    const { supabase } = auth.session;

    const { data: dup } = await supabase
      .from('categories')
      .select('id')
      .eq('slug', input.slug)
      .neq('id', id)
      .maybeSingle();

    if (dup) {
      return NextResponse.json(
        { error: `Another category already uses slug "${input.slug}".` },
        { status: 409 },
      );
    }

    const { error } = await supabase
      .from('categories')
      .update({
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
      .eq('id', id);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    for (const lang of ['en', 'ta', 'ml'] as const) {
      const tr = input.translations[lang];
      const { error: trErr } = await supabase
        .from('category_translations')
        .upsert(
          {
            category_id: id,
            language_code: lang,
            name: tr.name,
            description: tr.description || null,
            seo_title: tr.seo_title || null,
            seo_description: tr.seo_description || null,
          },
          { onConflict: 'category_id,language_code' },
        );
      if (trErr) return NextResponse.json({ error: trErr.message }, { status: 500 });
    }

    await logAdminActivity(auth.session, {
      action: 'category.updated',
      entityType: 'category',
      entityId: id,
      summary: `Updated category "${input.translations.en.name}"`,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json(
        { error: 'Please check the category fields.', issues: err.flatten().fieldErrors },
        { status: 400 },
      );
    }
    return NextResponse.json({ error: 'Unable to update category.' }, { status: 500 });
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
    return NextResponse.json({ error: 'Invalid category ID.' }, { status: 400 });
  }

  const { supabase } = auth.session;

  const { count } = await supabase
    .from('products')
    .select('id', { count: 'exact', head: true })
    .eq('category_id', id);

  if (count && count > 0) {
    return NextResponse.json(
      {
        error: `Cannot delete category because ${count} product(s) reference it. Reassign or deactivate instead.`,
      },
      { status: 409 },
    );
  }

  const { data: cat } = await supabase
    .from('categories')
    .select('slug')
    .eq('id', id)
    .maybeSingle();

  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await logAdminActivity(auth.session, {
    action: 'category.deleted',
    entityType: 'category',
    entityId: id,
    summary: `Deleted category (${cat?.slug ?? id})`,
  });

  return NextResponse.json({ ok: true });
}
