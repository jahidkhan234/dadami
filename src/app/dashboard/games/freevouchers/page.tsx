import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Dashboard: Freevoucher Campaigns',
  description: 'Manage freevoucher campaigns for players'
};

export default async function FreevoucherCampaignsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  return (
    <PageContainer scrollable={false}>
      <div className='flex flex-1 flex-col'>
        <Heading
          title='Freevoucher Campaigns'
          description='Create, monitor, and manage freevoucher campaigns for players'
        />
        <div className='mt-8'>
          <p className='text-muted-foreground'>
            Freevoucher campaign management - Issue vouchers manually, monitor
            active/expired vouchers, and track winnings.
          </p>
        </div>
      </div>
    </PageContainer>
  );
}
