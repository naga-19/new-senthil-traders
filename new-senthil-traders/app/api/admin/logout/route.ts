import { NextResponse } from 'next/server';
import { createSupabaseSSRClient } from '@/lib/supabase/server';

export async function POST() {
  const supabase = await createSupabaseSSRClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  return NextResponse.json({ ok: true });
}
