import { requireAdminPage } from '@/lib/admin/auth';
import AdminShell from '@/components/admin/AdminShell';

export const dynamic = 'force-dynamic';

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdminPage();

  return (
    <AdminShell
      userEmail={session.email}
      userName={session.profile.full_name}
      role={session.profile.role}
    >
      {children}
    </AdminShell>
  );
}
