import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { getCategories } from '@/lib/supabase/categories';
import { categoryQuerySchema } from '@/lib/supabase/validators';

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const { locale } = categoryQuerySchema.parse({
      locale: url.searchParams.get('locale') ?? undefined,
    });

    const categories = await getCategories(locale);
    const source = categories[0]?.source ?? 'local-fallback';

    return NextResponse.json(
      { items: categories, total: categories.length, source },
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=600',
        },
      },
    );
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json(
        { error: 'Invalid locale parameter.', issues: err.flatten().fieldErrors },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { error: 'Unable to retrieve categories right now.' },
      { status: 500 },
    );
  }
}
