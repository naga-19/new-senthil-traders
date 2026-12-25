import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { requireAdminApi, logAdminActivity } from '@/lib/admin/auth';
import { variantPriceUpdateSchema } from '@/lib/phase4/validators';

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const input = variantPriceUpdateSchema.parse(await req.json());
    const { data, error } = await auth.session.supabase.rpc('set_variant_price', {
      p_variant_id: input.variant_id,
      p_price_type: input.price_type,
      p_amount: input.amount,
      p_currency: input.currency,
      p_effective_from: input.effective_from || new Date().toISOString(),
    });

    if (error) {
      const status = error.code === '22023' ? 400 : error.code === '42501' ? 403 : 500;
      return NextResponse.json({ error: error.message }, { status });
    }

    await logAdminActivity(auth.session, {
      action: 'price.updated',
      entityType: 'product',
      entityId: input.variant_id,
      summary: `Set ${input.price_type} price to ${input.currency} ${input.amount}`,
      metadata: { price_type: input.price_type, amount: input.amount },
    });

    return NextResponse.json({ ok: true, result: data });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json({ error: 'Invalid price update.' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Unable to update price.' }, { status: 500 });
  }
}
