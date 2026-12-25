import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { requireAdminApi, logAdminActivity } from '@/lib/admin/auth';
import { inventoryTransactionSchema } from '@/lib/phase4/validators';

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const input = inventoryTransactionSchema.parse(await req.json());

    const { data, error } = await auth.session.supabase.rpc(
      'record_inventory_transaction',
      {
        p_variant_id: input.variant_id,
        p_transaction_type: input.transaction_type,
        p_quantity: input.quantity,
        p_reference: input.reference || null,
        p_notes: input.notes || null,
        p_allow_negative: false,
      },
    );

    if (error) {
      const status = error.code === '22023' ? 400 : error.code === '42501' ? 403 : 500;
      return NextResponse.json({ error: error.message }, { status });
    }

    await logAdminActivity(auth.session, {
      action: `inventory.${input.transaction_type}`,
      entityType: 'product',
      entityId: input.variant_id,
      summary: `${input.transaction_type.replace(/_/g, ' ')}: ${input.quantity}${input.reference ? ` (Ref: ${input.reference})` : ''}`,
      metadata: {
        transaction_type: input.transaction_type,
        quantity: input.quantity,
        reference: input.reference || null,
      },
    });

    return NextResponse.json({ ok: true, result: data }, { status: 201 });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json(
        { error: 'Please check stock transaction fields.', issues: err.flatten().fieldErrors },
        { status: 400 },
      );
    }
    return NextResponse.json({ error: 'Unable to record stock transaction.' }, { status: 500 });
  }
}
