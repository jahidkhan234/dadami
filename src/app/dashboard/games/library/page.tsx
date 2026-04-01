import PageContainer from '@/components/layout/page-container';
import { DataTableSkeleton } from '@/components/ui/table/data-table-skeleton';
import { searchParamsCache, serialize } from '@/lib/searchparams';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import { SearchParams } from 'nuqs/server';
import { Suspense } from 'react';
import LibraryListingPage from './_components/library-listing';

export const metadata = {
  title: 'Dashboard: Game Library',
  description: 'Browse and manage all games in the system'
};

type GameLibraryPageProps = {
  searchParams: Promise<SearchParams>;
};

export default async function GameLibraryPage(props: GameLibraryPageProps) {
  const searchParams = await props.searchParams;
  // Allow nested RSCs to access the search params (in a type-safe way)
  const parsedSearchParams = searchParamsCache.parse(searchParams);
  // This key is used for invoke suspense if any of the search params changed (used for filters).
  const key = serialize(parsedSearchParams);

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
      <div className='flex flex-1 flex-col space-y-4'>
        <Suspense
          key={key}
          fallback={
            <DataTableSkeleton columnCount={8} rowCount={8} filterCount={3} />
          }
        >
          <LibraryListingPage />
        </Suspense>
      </div>
    </PageContainer>
  );
}
