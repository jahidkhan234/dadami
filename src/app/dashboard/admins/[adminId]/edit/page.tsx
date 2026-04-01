import { Breadcrumbs } from '@/components/breadcrumbs';
import PageContainer from '@/components/layout/page-container';
import AdminViewPage from '@/features/admin/components/admin-view-page';
import { getAdminById } from '@/lib/actions/admin.actions';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { notFound, redirect } from 'next/navigation';

type EditAdminPageProps = {
  params: {
    adminId: string;
  };
};

export const metadata = {
  title: 'Dashboard: Edit Admin',
  description: 'Edit administrator details'
};

export default async function EditAdminPage({ params }: EditAdminPageProps) {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  // Only allow SUPER_ADMIN to edit admins
  if (!hasRole(user, [UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  const result = await getAdminById(params.adminId);
  if (!result.success || !result.admin) {
    notFound();
  }

  const admin = result.admin;

  const breadcrumbItems = [
    { title: 'Dashboard', link: '/dashboard' },
    { title: 'Admin Management', link: '/dashboard/admins' },
    { title: admin.name, link: `/dashboard/admins/${admin.id}` },
    { title: 'Edit', link: `/dashboard/admins/${admin.id}/edit` }
  ];

  return (
    <PageContainer>
      <div className='space-y-4'>
        <Breadcrumbs items={breadcrumbItems} />
        <AdminViewPage adminId={params.adminId} />
      </div>
    </PageContainer>
  );
}
