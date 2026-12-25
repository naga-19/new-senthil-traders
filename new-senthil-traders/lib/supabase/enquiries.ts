import { createSupabasePublicServerClient } from './server';
import type { ValidatedEnquiryInput } from './validators';

export type EnquirySubmitResult =
  | { ok: true; source: 'supabase' }
  | { ok: false; code: 'SUPABASE_NOT_CONFIGURED'; error: string }
  | { ok: false; code: 'DATABASE_ERROR'; error: string };

/**
 * Inserts a validated public customer enquiry into Supabase using the anon client.
 * Enforces RLS `status = 'new'` and never exposes internal database error messages to clients.
 */
export async function createEnquiry(
  input: ValidatedEnquiryInput,
): Promise<EnquirySubmitResult> {
  const client = createSupabasePublicServerClient();
  if (!client) {
    return {
      ok: false,
      code: 'SUPABASE_NOT_CONFIGURED',
      error:
        'Enquiry database is not configured yet. Connect Supabase in .env.local to store online enquiries.',
    };
  }

  try {
    let resolvedProductId = input.productId;

    // Resolve product_id safely if only a slug/product name was supplied
    if (!resolvedProductId && input.productInterest) {
      const { data: prod } = await client
        .from('products')
        .select('id')
        .eq('slug', input.productInterest.toLowerCase().replaceAll(' ', '-'))
        .eq('is_active', true)
        .maybeSingle();
      if (prod?.id) {
        resolvedProductId = prod.id;
      }
    }

    const contextPrefix = [
      input.productInterest ? `Product: ${input.productInterest}` : null,
      input.quantityNote ? `Quantity: ${input.quantityNote}` : null,
    ]
      .filter(Boolean)
      .join(' | ');

    const finalMessage = contextPrefix
      ? `[${contextPrefix}]\n${input.message}`
      : input.message;

    const { error } = await client.from('enquiries').insert({
      customer_name: input.customerName,
      name: input.customerName,
      phone: input.phone,
      email: input.email,
      product_id: resolvedProductId,
      product_interest: input.productInterest,
      quantity_note: input.quantityNote,
      message: finalMessage,
      language_code: input.languageCode,
      locale: input.languageCode,
      status: 'new',
    });

    if (error) {
      return {
        ok: false,
        code: 'DATABASE_ERROR',
        error: 'Unable to save enquiry right now. Please try again shortly.',
      };
    }

    return { ok: true, source: 'supabase' };
  } catch {
    return {
      ok: false,
      code: 'DATABASE_ERROR',
      error: 'Unable to save enquiry right now. Please try again shortly.',
    };
  }
}
