import PageContainer from '@/components/layout/page-container';
import UserForm from '@/features/user/components/user-form';
import { getUserById } from '@/lib/actions/user.actions';
import { hasRole } from '@/lib/utils/roles';
import { User, UserRole } from '@prisma/client';
import { auth } from 'auth';
import { notFound, redirect } from 'next/navigation';

export const metadata = {
  title: 'Dashboard: Edit User'
};

interface EditUserPageProps {
  params: {
    userId: string;
  };
}

export default async function EditUserPage({ params }: EditUserPageProps) {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const currentUser = session.user as { role: string };

  // Only allow ADMIN and SUPER_ADMIN to edit users
  if (!hasRole(currentUser, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }
  try {
    const user = await getUserById(params.userId);
    return (
      <PageContainer scrollable={true}>
        <div className='space-y-4'>
          <UserForm
            initialData={user as unknown as User}
            pageTitle={`Edit User: ${user.name}`}
            isEdit={true}
          />
        </div>
      </PageContainer>
    );
  } catch (error) {
    notFound();
  }
}
