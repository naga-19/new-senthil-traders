import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import {
  getProductBySlugLocalized,
  getRelatedProductsList,
} from '@/lib/supabase/products';
import { localeSchema, slugSchema } from '@/lib/supabase/validators';

export async function GET(
  req: Request,
  context: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug: rawSlug } = await context.params;
    const slug = slugSchema.parse(rawSlug);
    const url = new URL(req.url);
    const locale = localeSchema.parse(url.searchParams.get('locale') ?? 'en');

    const product = await getProductBySlugLocalized(slug, locale);
    if (!product) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    }

    const related = await getRelatedProductsList(slug, locale, 3);

    return NextResponse.json(
      { product, related, source: product.source },
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
        },
      },
    );
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json({ error: 'Invalid product slug or locale.' }, { status: 400 });
    }
    return NextResponse.json(
      { error: 'Unable to retrieve product details right now.' },
      { status: 500 },
    );
  }
}
