import PageContainer from '@/components/layout/page-container';
import { Separator } from '@/components/ui/separator';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import { AffiliateManagementTabs } from './ui/affiliate-management-tabs';

export const metadata = {
  title: 'Dashboard: Affiliates'
};

export default async function AffiliatesAdminPage() {
  const session = await auth();
  if (!session?.user) redirect('/auth/login');
  const user = session.user as { role: string };
  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  return (
    <PageContainer scrollable={true}>
      <div className='flex flex-1 flex-col space-y-4'>
        <Separator />
        <AffiliateManagementTabs />
      </div>
    </PageContainer>
  );
}
