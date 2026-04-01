import PageContainer from '@/components/layout/page-container';
import AdminViewPage from '@/features/admin/components/admin-view-page';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Dashboard: Create Admin',
  description: 'Create a new system administrator'
};

export default async function CreateAdminPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  // Only allow SUPER_ADMIN to create admins
  if (!hasRole(user, [UserRole.SUPER_ADMIN, UserRole.ADMIN])) {
    redirect('/dashboard');
  }

  return (
    <PageContainer>
      <AdminViewPage adminId='new' />
    </PageContainer>
  );
}
