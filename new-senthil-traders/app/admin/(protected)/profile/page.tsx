import { requireAdminPage } from '@/lib/admin/auth';
import ProfileClient from '@/components/admin/ProfileClient';

export default async function AdminProfilePage() {
  const session = await requireAdminPage();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">Profile &amp; Account</h1>
        <p className="mt-1 text-sm text-muted">Manage your display name and password recovery.</p>
      </div>
      <ProfileClient profile={session.profile} />
    </div>
  );
}
