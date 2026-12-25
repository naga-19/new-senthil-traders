import { NextResponse } from 'next/server';
import { requireAdminApi, logAdminActivity } from '@/lib/admin/auth';
import { parseCsv } from '@/lib/phase4/csv';
import { csvProductRowSchema } from '@/lib/phase4/validators';

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const formData = await req.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'CSV file is required.' }, { status: 400 });
    }
    if (file.size > 2 * 1024 * 1024) {
      return NextResponse.json({ error: 'CSV file exceeds 2 MB limit.' }, { status: 400 });
    }

    const text = await file.text();
    const { rows } = parseCsv(text);
    if (rows.length === 0) {
      return NextResponse.json({ error: 'CSV file contains no data rows.' }, { status: 400 });
    }
    if (rows.length > 200) {
      return NextResponse.json(
        { error: 'Maximum 200 rows per import batch.' },
        { status: 400 },
      );
    }

    const { supabase } = auth.session;

    const [{ data: categories }, { data: existingProducts }] = await Promise.all([
      supabase.from('categories').select('id, slug'),
      supabase.from('products').select('sku, slug'),
    ]);

    const catBySlug = new Map((categories ?? []).map((c) => [c.slug, c.id]));
    const existingSkus = new Set(
      (existingProducts ?? []).map((p) => p.sku?.toUpperCase()).filter(Boolean),
    );
    const existingSlugs = new Set((existingProducts ?? []).map((p) => p.slug));

    const errors: Array<{ row: number; error: string }> = [];
    const seenSkus = new Set<string>();
    const seenSlugs = new Set<string>();
    let imported = 0;

    for (let idx = 0; idx < rows.length; idx += 1) {
      const rowNum = idx + 2; // +1 header, +1 1-indexed
      const parsed = csvProductRowSchema.safeParse(rows[idx]);
      if (!parsed.success) {
        errors.push({
          row: rowNum,
          error: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
        });
        continue;
      }

      const data = parsed.data;
      const catId = catBySlug.get(data.category_slug);
      if (!catId) {
        errors.push({ row: rowNum, error: `Unknown category_slug "${data.category_slug}".` });
        continue;
      }

      const upperSku = data.sku.toUpperCase();
      if (existingSkus.has(upperSku) || seenSkus.has(upperSku)) {
        errors.push({ row: rowNum, error: `Duplicate SKU "${data.sku}".` });
        continue;
      }
      if (existingSlugs.has(data.slug) || seenSlugs.has(data.slug)) {
        errors.push({ row: rowNum, error: `Duplicate slug "${data.slug}".` });
        continue;
      }

      const { data: created, error: prodErr } = await supabase
        .from('products')
        .insert({
          category_id: catId,
          slug: data.slug,
          sku: data.sku,
          price: data.price,
          currency: 'INR',
          unit: data.unit,
          is_active: data.is_active,
          is_featured: false,
        })
        .select('id')
        .single();

      if (prodErr || !created) {
        errors.push({ row: rowNum, error: prodErr?.message ?? 'Insert failed.' });
        continue;
      }

      const { error: trErr } = await supabase.from('product_translations').insert([
        { product_id: created.id, language_code: 'en', locale: 'en', name: data.name_en, specifications: {} },
        { product_id: created.id, language_code: 'ta', locale: 'ta', name: data.name_ta, specifications: {} },
        { product_id: created.id, language_code: 'ml', locale: 'ml', name: data.name_ml, specifications: {} },
      ]);

      if (trErr) {
        await supabase.from('products').delete().eq('id', created.id);
        errors.push({ row: rowNum, error: `Translation insert failed: ${trErr.message}` });
        continue;
      }

      seenSkus.add(upperSku);
      seenSlugs.add(data.slug);
      existingSkus.add(upperSku);
      existingSlugs.add(data.slug);
      imported += 1;
    }

    await logAdminActivity(auth.session, {
      action: 'product.csv_imported',
      entityType: 'product',
      summary: `CSV import: ${imported} imported, ${errors.length} skipped/failed`,
      metadata: { imported, failed: errors.length },
    });

    return NextResponse.json({
      ok: true,
      imported,
      failed: errors.length,
      errors,
    });
  } catch {
    return NextResponse.json({ error: 'Unable to process CSV import.' }, { status: 500 });
  }
}
