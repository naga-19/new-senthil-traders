import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { requireAdminApi, logAdminActivity } from '@/lib/admin/auth';
import { adminSiteSettingUpdateSchema } from '@/lib/admin/validators';
import type { Json } from '@/lib/supabase/types';

export async function PUT(req: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const input = adminSiteSettingUpdateSchema.parse(body);

    const settingValue = input.setting_value as Json;
    const { error } = await auth.session.supabase
      .from('site_settings')
      .upsert(
        {
          key: input.setting_key,
          setting_key: input.setting_key,
          value: settingValue,
          setting_value: settingValue,
        },
        { onConflict: 'setting_key' },
      );

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await logAdminActivity(auth.session, {
      action: 'settings.updated',
      entityType: 'settings',
      entityId: input.setting_key,
      summary: `Updated setting "${input.setting_key}"`,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json({ error: 'Invalid settings payload.' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Unable to save settings.' }, { status: 500 });
  }
}
