import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import {
  GameTypeDistributionCard,
  GameTypeDistributionCardSkeleton
} from './_components/game-type-distribution-card';
import {
  LatestSyncCard,
  LatestSyncCardSkeleton
} from './_components/latest-sync-card';
import {
  ProvidersSummaryCard,
  ProvidersSummaryCardSkeleton
} from './_components/providers-summary-card';
import {
  QuickActions,
  QuickActionsSkeleton
} from './_components/quick-actions';
import {
  RecentActivityCard,
  RecentActivityCardSkeleton
} from './_components/recent-activity-card';
import {
  StatsOverview,
  StatsOverviewSkeleton
} from './_components/stats-overview';

export const metadata = {
  title: 'Dashboard: Game Control',
  description: 'Manage all game-related tasks and settings'
};

export default async function GamesPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  return (
    <PageContainer scrollable>
      <div className='flex flex-1 flex-col space-y-2'>
        <Heading
          title='Game Control'
          description='Monitor sync status, campaigns, sessions, and overall game performance'
        />

        <Suspense fallback={<StatsOverviewSkeleton />}>
          <StatsOverview />
        </Suspense>

        <section className='grid gap-2 lg:grid-cols-3'>
          <Suspense fallback={<RecentActivityCardSkeleton />}>
            <RecentActivityCard />
          </Suspense>
          <Suspense fallback={<LatestSyncCardSkeleton />}>
            <LatestSyncCard />
          </Suspense>
        </section>

        <section className='grid gap-2 xl:grid-cols-3'>
          <Suspense fallback={<QuickActionsSkeleton />}>
            <QuickActions />
          </Suspense>

          <Suspense fallback={<ProvidersSummaryCardSkeleton />}>
            <ProvidersSummaryCard />
          </Suspense>
          <Suspense fallback={<GameTypeDistributionCardSkeleton />}>
            <GameTypeDistributionCard />
          </Suspense>
        </section>
      </div>
    </PageContainer>
  );
}
