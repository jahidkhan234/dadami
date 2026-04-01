import PageContainer from '@/components/layout/page-container';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { WithdrawalAnalytics } from '@/features/withdrawal/components/withdrawal-analytics';

import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { IconRefresh } from '@tabler/icons-react';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

export const metadata = {
  title: 'Dashboard: Withdrawal Management'
};

export default async function WithdrawalsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  // Only allow ADMIN and SUPER_ADMIN to access withdrawal management
  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  return (
    <PageContainer scrollable={true}>
      <div className='flex flex-1 flex-col space-y-4'>
        <Separator />
        <Suspense
          fallback={
            <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4'>
              {[...Array(4)].map((_, i) => (
                <Card key={i}>
                  <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                    <CardTitle className='text-sm font-medium'>
                      Loading...
                    </CardTitle>
                    <IconRefresh className='text-muted-foreground h-4 w-4 animate-spin' />
                  </CardHeader>
                  <CardContent>
                    <div className='text-2xl font-bold'>---</div>
                    <p className='text-muted-foreground text-xs'>---</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          }
        >
          <WithdrawalAnalytics />
        </Suspense>
      </div>
    </PageContainer>
  );
}
