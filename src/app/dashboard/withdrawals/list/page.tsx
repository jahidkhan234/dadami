import PageContainer from '@/components/layout/page-container';
import { DataTableSkeleton } from '@/components/ui/table/data-table-skeleton';
import WithdrawalListingPage from '@/features/withdrawal/components/withdrawal-listing';

import { searchParamsCache } from '@/lib/searchparams';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import { SearchParams } from 'nuqs';
import { Suspense } from 'react';

export const metadata = {
  title: 'Dashboard: Withdrawal Request Lists'
};

type pageProps = {
  searchParams: Promise<SearchParams>;
};

export default async function WithdrawalsPage(props: pageProps) {
  const searchParams = await props.searchParams;
  // Allow nested RSCs to access the search params (in a type-safe way)
  searchParamsCache.parse(searchParams);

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
    <PageContainer scrollable={false}>
      <div className='flex flex-1 flex-col space-y-4'>
        <Suspense
          fallback={
            <DataTableSkeleton columnCount={7} rowCount={8} filterCount={4} />
          }
        >
          <WithdrawalListingPage />
        </Suspense>
      </div>
    </PageContainer>
  );
}
