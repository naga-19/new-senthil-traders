import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { requireAdminApi, logAdminActivity } from '@/lib/admin/auth';
import { adminSiteContentUpdateSchema } from '@/lib/admin/validators';

export async function PUT(req: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const input = adminSiteContentUpdateSchema.parse(body);

    const { error } = await auth.session.supabase
      .from('site_content')
      .upsert(
        {
          content_key: input.content_key,
          language_code: input.language_code,
          locale: input.language_code,
          title: input.title || null,
          description: input.description || null,
          content: input.content || null,
          body: input.content || null,
        },
        { onConflict: 'content_key,language_code' },
      );

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await logAdminActivity(auth.session, {
      action: 'content.updated',
      entityType: 'content',
      entityId: `${input.content_key}:${input.language_code}`,
      summary: `Updated content "${input.content_key}" (${input.language_code.toUpperCase()})`,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json({ error: 'Invalid content fields.' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Unable to save content.' }, { status: 500 });
  }
}
