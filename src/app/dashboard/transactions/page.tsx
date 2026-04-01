import PageContainer from '@/components/layout/page-container';
import { DataTableSkeleton } from '@/components/ui/table/data-table-skeleton';
import TransactionListingPage from '@/features/financial/transaction/components/transaction-listing';
import { searchParamsCache } from '@/lib/searchparams';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import { SearchParams } from 'nuqs';
import { Suspense } from 'react';

export const metadata = {
  title: 'Dashboard: Transaction History',
  description: 'View and manage all system transactions with advanced filtering'
};

type TransactionsPageProps = {
  searchParams: Promise<SearchParams>;
};

export default async function TransactionsPage(props: TransactionsPageProps) {
  const searchParams = await props.searchParams;
  // Allow nested RSCs to access the search params (in a type-safe way)
  searchParamsCache.parse(searchParams);

  // This key is used for invoke suspense if any of the search params changed (used for filters).
  const key = JSON.stringify(searchParams);

  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  // Only allow ADMIN and SUPER_ADMIN to access transaction history
  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  return (
    <PageContainer scrollable={false}>
      <Suspense
        key={key}
        fallback={
          <DataTableSkeleton columnCount={8} rowCount={10} filterCount={6} />
        }
      >
        <TransactionListingPage />
      </Suspense>
    </PageContainer>
  );
}
