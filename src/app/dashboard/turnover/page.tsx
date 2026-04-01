import PageContainer from '@/components/layout/page-container';
import { DataTableSkeleton } from '@/components/ui/table/data-table-skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import UserTurnoverListingPage from '@/features/financial/turnover/components/parent-turnover-listing';
import TurnoverListingPage from '@/features/financial/turnover/components/turnover-listing';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

export const metadata = {
  title: 'Dashboard: Turnover Management',
  description:
    'View and manage all user turnover requirements organized by users'
};

export default async function TurnoverManagementPage() {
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
      <div className='flex h-full w-full flex-col'>
        <Tabs defaultValue='user-view' className='h-full w-full'>
          <TabsList>
            <TabsTrigger value='user-view'>Users & Turnovers</TabsTrigger>
            <TabsTrigger value='all-turnovers'>All Turnovers</TabsTrigger>
          </TabsList>
          <TabsContent value='user-view' className=''>
            <Suspense
              fallback={
                <DataTableSkeleton
                  columnCount={6}
                  rowCount={10}
                  filterCount={3}
                />
              }
            >
              <UserTurnoverListingPage />
            </Suspense>
          </TabsContent>
          <TabsContent
            value='all-turnovers'
            className='flex h-[calc(100dvh-70px)] flex-col'
          >
            <Suspense
              fallback={
                <DataTableSkeleton
                  columnCount={7}
                  rowCount={10}
                  filterCount={4}
                />
              }
            >
              <TurnoverListingPage />
            </Suspense>
          </TabsContent>
        </Tabs>
      </div>
    </PageContainer>
  );
}
