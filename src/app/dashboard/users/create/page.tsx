import PageContainer from '@/components/layout/page-container';
import UserForm from '@/features/user/components/user-form';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Dashboard: Create User'
};

export default async function CreateUserPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  // Only allow ADMIN and SUPER_ADMIN to create users
  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  return (
    <PageContainer>
      <div className='space-y-4'>
        <UserForm
          initialData={null}
          pageTitle='Create New User'
          isEdit={false}
        />
      </div>
    </PageContainer>
  );
}
