import { requireAdminPage } from '@/lib/admin/auth';
import ContentClient from '@/components/admin/ContentClient';

export default async function AdminContentPage() {
  const { supabase } = await requireAdminPage();

  const { data } = await supabase
    .from('site_content')
    .select('content_key, language_code, title, description, content');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">Site Content</h1>
        <p className="mt-1 text-sm text-muted">
          Manage homepage hero, About Us, services, contact, and footer copy in EN, TA, and ML.
        </p>
      </div>
      <ContentClient rows={data ?? []} />
    </div>
  );
}
