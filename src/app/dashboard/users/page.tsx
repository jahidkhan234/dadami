import PageContainer from '@/components/layout/page-container';
import { buttonVariants } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { DataTableSkeleton } from '@/components/ui/table/data-table-skeleton';
import UserListingPage from '@/features/user/components/user-listing';
import { searchParamsCache } from '@/lib/searchparams';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { IconPlus } from '@tabler/icons-react';
import { auth } from 'auth';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { SearchParams } from 'nuqs';
import { Suspense } from 'react';

export const metadata = {
  title: 'Dashboard: User Management'
};

type pageProps = {
  searchParams: Promise<SearchParams>;
};

export default async function UsersPage(props: pageProps) {
  const searchParams = await props.searchParams;
  searchParamsCache.parse(searchParams);

  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  // Only allow ADMIN and SUPER_ADMIN to access user management
  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  return (
    <PageContainer scrollable={false}>
      <div className='flex flex-1 flex-col'>
        <div className='flex items-start justify-between'>
          <Heading
            title='User Management'
            description='Manage all users in the system'
          />
          <Link href='/dashboard/users/create' className={buttonVariants()}>
            <IconPlus className='mr-2 h-4 w-4' /> Add New User
          </Link>
        </div>
        {/* <Separator /> */}
        <Suspense
          fallback={
            <DataTableSkeleton columnCount={8} rowCount={10} filterCount={3} />
          }
        >
          <UserListingPage />
        </Suspense>
      </div>
    </PageContainer>
  );
}
