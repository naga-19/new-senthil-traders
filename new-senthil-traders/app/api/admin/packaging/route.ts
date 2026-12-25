import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { requireAdminApi, logAdminActivity } from '@/lib/admin/auth';
import { packagingTypeSchema } from '@/lib/phase4/validators';

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.session.supabase
    .from('packaging_types')
    .select('*')
    .order('net_weight', { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ items: data ?? [] });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const input = packagingTypeSchema.parse(await req.json());
    const { data, error } = await auth.session.supabase
      .from('packaging_types')
      .insert(input)
      .select('id, name')
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.code === '23505' ? 'Packaging name already exists.' : error?.message ?? 'Failed.' },
        { status: error?.code === '23505' ? 409 : 500 },
      );
    }

    await logAdminActivity(auth.session, {
      action: 'packaging.created',
      entityType: 'product',
      entityId: data.id,
      summary: `Created packaging type "${data.name}"`,
    });

    return NextResponse.json({ ok: true, id: data.id }, { status: 201 });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json({ error: 'Invalid packaging details.' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Unable to create packaging type.' }, { status: 500 });
  }
}
