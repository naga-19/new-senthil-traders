import { requireAdminPage } from '@/lib/admin/auth';
import SettingsClient from '@/components/admin/SettingsClient';

export default async function AdminSettingsPage() {
  const { supabase } = await requireAdminPage();

  const { data } = await supabase
    .from('site_settings')
    .select('setting_key, setting_value');

  const getMap = (key: string): Record<string, unknown> => {
    const found = (data ?? []).find((r) => r.setting_key === key)?.setting_value;
    return found && typeof found === 'object' && !Array.isArray(found)
      ? (found as Record<string, unknown>)
      : {};
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">Settings</h1>
        <p className="mt-1 text-sm text-muted">
          Configure verified company identity, contact channels, branding, and social links.
        </p>
      </div>
      <SettingsClient
        businessProfile={getMap('business_profile')}
        contactInfo={getMap('contact_info')}
        socialLinks={getMap('social_links')}
      />
    </div>
  );
}
