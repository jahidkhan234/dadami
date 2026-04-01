import PageContainer from '@/components/layout/page-container';
import { buttonVariants } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { Separator } from '@/components/ui/separator';
import { DataTableSkeleton } from '@/components/ui/table/data-table-skeleton';
import AdminListingPage from '@/features/admin/components/admin-listing';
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
  title: 'Dashboard: Admin Management'
};

type pageProps = {
  searchParams: Promise<SearchParams>;
};

export default async function AdminsPage(props: pageProps) {
  const session = await auth();
  const searchParams = await props.searchParams;
  searchParamsCache.parse(searchParams);

  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  // Only allow SUPER_ADMIN to access admin management
  if (!hasRole(user, [UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  return (
    <PageContainer scrollable={false}>
      <div className='flex flex-1 flex-col space-y-4'>
        <div className='flex items-start justify-between'>
          <Heading
            title='Admin Management'
            description='Manage system administrators'
          />
          <Link href='/dashboard/admins/create' className={buttonVariants()}>
            <IconPlus className='mr-2 h-4 w-4' /> Add New Admin
          </Link>
        </div>
        <Separator />
        <Suspense
          fallback={
            <DataTableSkeleton columnCount={7} rowCount={8} filterCount={3} />
          }
        >
          <AdminListingPage />
        </Suspense>
      </div>
    </PageContainer>
  );
}
