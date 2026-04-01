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

import { ActiveSessionsListing } from './_components/active-sessions-listing';
import { SessionHistoryListing } from './_components/history-listing';
import { SessionFilters } from './_components/session-filters';
import { SessionStatisticsCards } from './_components/statistics-cards';

export const metadata = {
  title: 'Dashboard: Game Sessions',
  description: 'Monitor real-time gameplay sessions and historical activity'
};

type GameSessionsPageProps = {
  searchParams: Promise<SearchParams>;
};

export default async function GameSessionsPage(props: GameSessionsPageProps) {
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

  const [games, recentSessions] = await Promise.all([
    prisma.game.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
      take: 200,
      select: {
        uuid: true,
        name: true,
        provider: true
      }
    }),
    prisma.gameSession.findMany({
      orderBy: { createdAt: 'desc' },
      take: 40,
      select: {
        userId: true,
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            email: true
          }
        }
      }
    })
  ]);

  const gameOptions: Option[] = games.map((game) => ({
    label: `${game.name} · ${game.provider ?? 'Unknown provider'}`,
    value: game.uuid
  }));

  const recentPlayerOptions: Option[] = Array.from(
    new Map(
      recentSessions
        .filter((entry) => entry.user)
        .map((entry) => [entry.userId, entry.user])
    ).values()
  )
    .slice(0, 10)
    .map((player) => ({
      label: player?.name ?? player?.username ?? player?.email ?? 'Player',
      value: player?.id ?? ''
    }))
    .filter((option) => option.value);

  return (
    <PageContainer scrollable={false}>
      <div className='flex flex-1 flex-col gap-2'>
        <Heading
          title='Game Sessions'
          description='Monitor live gameplay sessions, review history, and take action when needed'
        />

        <Suspense
          fallback={<StatisticsSkeleton />}
          key={`stats-${suspenseKey}`}
        >
          <SessionStatisticsCards />
        </Suspense>

        <SessionFilters
          gameOptions={gameOptions}
          recentPlayers={recentPlayerOptions}
        />

        <div className='bg-card/60 space-y-4 rounded-lg border p-4 backdrop-blur-sm'>
          <div className='flex flex-col gap-1'>
            <h2 className='text-lg font-semibold'>Active sessions</h2>
            <p className='text-muted-foreground text-sm'>
              Real-time view of players currently in-game. Toggle auto-refresh
              to monitor long-running sessions.
            </p>
          </div>
          <Suspense
            fallback={<DataTableSkeleton columnCount={6} rowCount={6} />}
          >
            <ActiveSessionsListing />
          </Suspense>
        </div>

        <div className='bg-card/60 flex h-[400px] flex-col space-y-4 rounded-lg border p-4 backdrop-blur-sm'>
          <div className='flex flex-col gap-1'>
            <h2 className='text-lg font-semibold'>Session history</h2>
            <p className='text-muted-foreground text-sm'>
              Review historical sessions with filtering by player, game, status,
              and date range.
            </p>
          </div>
          <Suspense
            fallback={
              <DataTableSkeleton
                columnCount={7}
                rowCount={10}
                filterCount={4}
              />
            }
            key={`history-${suspenseKey}`}
          >
            <SessionHistoryListing />
          </Suspense>
        </div>
      </div>
    </PageContainer>
  );
}

function StatisticsSkeleton() {
  return (
    <div className='grid gap-4 lg:grid-cols-5'>
      {Array.from({ length: 5 }).map((_, index) => (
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
