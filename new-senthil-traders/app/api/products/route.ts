import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { getProducts } from '@/lib/supabase/products';
import { productQuerySchema } from '@/lib/supabase/validators';

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const parsed = productQuerySchema.parse({
      locale: url.searchParams.get('locale') ?? undefined,
      category: url.searchParams.get('category') ?? undefined,
      search: url.searchParams.get('search') ?? undefined,
      featured: url.searchParams.get('featured') ?? undefined,
      page: url.searchParams.get('page') ?? undefined,
      limit: url.searchParams.get('limit') ?? undefined,
    });

    const result = await getProducts({
      locale: parsed.locale,
      categorySlug: parsed.category,
      search: parsed.search,
      featured: parsed.featured,
      page: parsed.page,
      limit: parsed.limit,
    });

    return NextResponse.json(result, {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json(
        { error: 'Invalid query parameters.', issues: err.flatten().fieldErrors },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { error: 'Unable to retrieve products right now.' },
      { status: 500 },
    );
  }
}
