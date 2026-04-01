import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { DataTableSkeleton } from '@/components/ui/table/data-table-skeleton';
import { prisma } from '@/lib/db';
import { searchParamsCache, serialize } from '@/lib/searchparams';
import { hasRole } from '@/lib/utils/roles';
import { Option } from '@/types/data-table';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import { SearchParams } from 'nuqs/server';
import { Suspense } from 'react';
import { CampaignsActions } from './_components/campaigns-actions';
import { CampaignsListing } from './_components/campaigns-listing';

export const metadata = {
  title: 'Dashboard: Freespin Campaigns',
  description: 'Manage freespin campaigns for players'
};

type FreespinCampaignsPageProps = {
  searchParams: Promise<SearchParams>;
};

export default async function FreespinCampaignsPage(
  props: FreespinCampaignsPageProps
) {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  const searchParams = await props.searchParams;
  searchParamsCache.parse(searchParams);
  const suspenseKey = serialize({ ...searchParams });

  const [players, games] = await Promise.all([
    prisma.user.findMany({
      where: { role: UserRole.USER, isActive: true },
      orderBy: { name: 'asc' },
      take: 100,
      select: {
        id: true,
        name: true,
        username: true,
        email: true
      }
    }),
    prisma.game.findMany({
      where: { isActive: true, hasFreespins: true },
      orderBy: { name: 'asc' },
      take: 100,
      select: {
        uuid: true,
        name: true,
        provider: true
      }
    })
  ]);

  const gameOptions: Option[] = games.map((game) => ({
    label: `${game.name} · ${game.provider}`,
    value: game.uuid
  }));

  const quickTemplates = createQuickTemplates(games);

  return (
    <PageContainer scrollable={false}>
      <div className='flex flex-1 flex-col gap-6'>
        <Heading
          title='Freespin Campaigns'
          description='Create, monitor, and manage freespin campaigns for players'
        />
        {/* <Suspense
          fallback={<StatisticsSkeleton />}
          key={`stats-${suspenseKey}`}
        >
          <CampaignStatisticsCards />
        </Suspense> */}

        <CampaignsActions
          players={players}
          games={games}
          gameOptions={gameOptions}
          quickTemplates={quickTemplates}
        />

        <Suspense
          fallback={
            <DataTableSkeleton columnCount={6} rowCount={8} filterCount={3} />
          }
          key={`table-${suspenseKey}`}
        >
          <CampaignsListing />
        </Suspense>
      </div>
    </PageContainer>
  );
}

function createQuickTemplates(
  games: {
    uuid: string;
    name: string;
    provider: string;
  }[]
) {
  const [gameA, gameB, gameC] = games;

  return [
    {
      key: 'daily-boost',
      title: 'Daily Boost',
      spins: 20,
      durationDays: 3,
      description: 'Short burst for trending slots',
      gameUuid: gameA?.uuid
    },
    {
      key: 'vip-weekend',
      title: 'VIP Weekend',
      spins: 50,
      durationDays: 5,
      description: 'High roller weekend bundle',
      gameUuid: gameB?.uuid
    },
    {
      key: 'new-player',
      title: 'New Player Welcome',
      spins: 30,
      durationDays: 7,
      description: 'Onboard new signups with generous spins',
      gameUuid: gameC?.uuid
    }
  ];
}

function StatisticsSkeleton() {
  return (
    <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className='bg-muted/40 animate-pulse rounded-lg border p-4'
        >
          <div className='bg-muted-foreground/30 h-4 w-1/2 rounded' />
          <div className='bg-muted-foreground/20 mt-4 h-6 w-1/3 rounded' />
          <div className='bg-muted-foreground/20 mt-2 h-3 w-2/3 rounded' />
        </div>
      ))}
    </div>
  );
}
