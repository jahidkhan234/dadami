import PageContainer from '@/components/layout/page-container';
import { buttonVariants } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { Separator } from '@/components/ui/separator';
import { DataTableSkeleton } from '@/components/ui/table/data-table-skeleton';
import AgentListingPage from '@/features/agent/components/agent-listing';
import { searchParamsCache, serialize } from '@/lib/searchparams';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { IconCreditCard, IconPlus } from '@tabler/icons-react';
import { auth } from 'auth';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { SearchParams } from 'nuqs/server';
import { Suspense } from 'react';

export const metadata = {
  title: 'Dashboard: Agent Management'
};

type AgentsPageProps = {
  searchParams: Promise<SearchParams>;
};

export default async function AgentsPage(props: AgentsPageProps) {
  const searchParams = await props.searchParams;
  // Allow nested RSCs to access the search params (in a type-safe way)
  searchParamsCache.parse(searchParams);

  // This key is used for invoke suspense if any of the search params changed (used for filters).
  const key = serialize({ ...searchParams });

  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  // Only allow ADMIN and SUPER_ADMIN to access agent management
  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  return (
    <PageContainer scrollable={false}>
      <div className='flex flex-1 flex-col space-y-4'>
        <div className='flex items-start justify-between'>
          <Heading
            title='Agent Management'
            description='Manage system agents and their operations'
          />
          <div className='flex gap-2'>
            <Link
              href='/dashboard/agents/top-ups'
              className={buttonVariants({ variant: 'outline' })}
            >
              <IconCreditCard className='mr-2 h-4 w-4' /> Top-up Requests
            </Link>
            <Link href='/dashboard/agents/create' className={buttonVariants()}>
              <IconPlus className='mr-2 h-4 w-4' /> Add New Agent
            </Link>
          </div>
        </div>
        <Separator />
        <Suspense
          key={key}
          fallback={
            <DataTableSkeleton columnCount={8} rowCount={8} filterCount={3} />
          }
        >
          <AgentListingPage />
        </Suspense>
      </div>
    </PageContainer>
  );
}
