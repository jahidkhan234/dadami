import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { getProviderTypeNumberGroups } from '@/lib/actions/payout.actions';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import { NumbersManagement } from './_components/numbers-management';

export default async function NumbersPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { id: string; role: UserRole };

  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  const { groups } = await getProviderTypeNumberGroups();

  return (
    <PageContainer scrollable={false}>
      <div className='flex w-full flex-col gap-6'>
        <div className='flex items-start justify-between'>
          <Heading
            title='Provider numbers'
            description='Control which phone numbers and bonuses are visible to players'
          />
        </div>
        <NumbersManagement groups={groups} adminId={user.id} />
      </div>
    </PageContainer>
  );
}
