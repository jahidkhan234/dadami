import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { DataTableSkeleton } from '@/components/ui/table/data-table-skeleton';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { IconBarcode } from '@tabler/icons-react';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

export const metadata = {
  title: 'Dashboard: Reports'
};

export default async function ReportsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  // Only allow ADMIN and SUPER_ADMIN to access reports
  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  return (
    <PageContainer scrollable={false}>
      <div className='flex flex-1 flex-col'>
        <div className='flex items-start justify-between'>
          <Heading
            title='Reports'
            description='View system reports and analytics'
          />
        </div>

        <Suspense
          fallback={
            <DataTableSkeleton columnCount={6} rowCount={8} filterCount={3} />
          }
        >
          <div className='flex h-64 items-center justify-center'>
            <div className='text-center'>
              <IconBarcode className='text-muted-foreground mx-auto mb-4 h-12 w-12' />
              <h3 className='text-lg font-semibold'>Reports & Analytics</h3>
              <p className='text-muted-foreground'>
                View detailed reports and system analytics
              </p>
            </div>
          </div>
        </Suspense>
      </div>
    </PageContainer>
  );
}
