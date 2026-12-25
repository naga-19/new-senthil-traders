import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { requireAdminApi, logAdminActivity } from '@/lib/admin/auth';
import { adminBulkProductStatusSchema } from '@/lib/admin/validators';

export async function PATCH(req: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const { ids, is_active } = adminBulkProductStatusSchema.parse(body);

    const { error } = await auth.session.supabase
      .from('products')
      .update({ is_active })
      .in('id', ids);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await logAdminActivity(auth.session, {
      action: is_active ? 'product.bulk_activated' : 'product.bulk_deactivated',
      entityType: 'product',
      summary: `${is_active ? 'Activated' : 'Deactivated'} ${ids.length} product(s)`,
      metadata: { ids, is_active },
    });

    return NextResponse.json({ ok: true, updated: ids.length });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json({ error: 'Invalid bulk request.' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Unable to update products.' }, { status: 500 });
  }
}
