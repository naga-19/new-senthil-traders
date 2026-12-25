import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { createEnquiry } from '@/lib/supabase/enquiries';
import { enquiryPayloadSchema } from '@/lib/supabase/validators';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const input = enquiryPayloadSchema.parse(body);

    const result = await createEnquiry(input);
    if (!result.ok) {
      const status = result.code === 'SUPABASE_NOT_CONFIGURED' ? 503 : 500;
      return NextResponse.json(
        { error: result.error, code: result.code },
        { status },
      );
    }

    return NextResponse.json({ ok: true, source: result.source }, { status: 201 });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json(
        {
          error: 'Please check the form fields and try again.',
          issues: err.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { error: 'Unable to process enquiry. Please try again.' },
      { status: 500 },
    );
  }
}
