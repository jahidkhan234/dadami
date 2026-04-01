import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { getGameAnalytics } from '@/lib/analytics/game-analytics';
import { prisma } from '@/lib/db';
import { searchParamsCache } from '@/lib/searchparams';
import { hasRole } from '@/lib/utils/roles';
import { Option } from '@/types/data-table';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import { SearchParams } from 'nuqs/server';

import { AnalyticsActionBar } from './_components/action-bar';
import { AnalyticsCharts } from './_components/analytics-charts';
import { AnalyticsEngagement } from './_components/engagement-metrics';
import { AnalyticsFilters } from './_components/filters';
import { AnalyticsPerformance } from './_components/performance-metrics';
import { AnalyticsStatsCards } from './_components/stats-cards';
import { TopGamesTable } from './_components/top-games-table';
import { TopProvidersTable } from './_components/top-providers-table';
import { GameTypeDistribution } from './_components/type-distribution';

export const metadata = {
  title: 'Dashboard: Game Analytics',
  description: 'View analytics and reports for games'
};

type GameAnalyticsPageProps = {
  searchParams: Promise<SearchParams>;
};

export default async function GameAnalyticsPage(props: GameAnalyticsPageProps) {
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

  const startDate = searchParamsCache.get('analyticsStart') as string | null;
  const endDate = searchParamsCache.get('analyticsEnd') as string | null;
  const provider = searchParamsCache.get('analyticsProvider') as string | null;
  const type = searchParamsCache.get('analyticsType') as string | null;
  const includeInactive =
    searchParamsCache.get('analyticsIncludeInactive') === 'true';

  const analytics = await getGameAnalytics({
    startDate,
    endDate,
    provider,
    type,
    includeInactive
  });

  const providerOptions = await getProviderOptions();
  const typeOptions = await getTypeOptions();

  return (
    <PageContainer scrollable>
      <div className='flex flex-1 flex-col gap-6'>
        <Heading
          title='Game Analytics'
          description='Analyze player engagement, top performing games, and provider performance over time.'
        />

        <AnalyticsFilters
          providerOptions={providerOptions}
          typeOptions={typeOptions}
          includeInactive={includeInactive}
        />

        <AnalyticsActionBar analytics={analytics} />

        <AnalyticsStatsCards
          overview={analytics.overview}
          range={analytics.range}
        />

        <AnalyticsCharts charts={analytics.charts} />

        <GameTypeDistribution distribution={analytics.typeStats} />

        <div className='grid gap-6 lg:grid-cols-2'>
          <TopGamesTable data={analytics.topGames} />
          <TopProvidersTable providers={analytics.providerStats} />
        </div>

        <div className='grid gap-6 lg:grid-cols-2'>
          <AnalyticsPerformance performance={analytics.performance} />
          <AnalyticsEngagement engagement={analytics.engagement} />
        </div>
      </div>
    </PageContainer>
  );
}

async function getProviderOptions(): Promise<Option[]> {
  const providers = await prisma.game.findMany({
    distinct: ['provider'],
    select: { provider: true }
  });

  return providers
    .filter((item) => item.provider)
    .map((item) => item.provider as string)
    .sort((a, b) => a.localeCompare(b))
    .map((provider) => ({ label: provider, value: provider }));
}

async function getTypeOptions(): Promise<Option[]> {
  const types = await prisma.game.findMany({
    distinct: ['type'],
    select: { type: true }
  });

  return types
    .filter((item) => item.type)
    .map((item) => item.type as string)
    .sort((a, b) => a.localeCompare(b))
    .map((type) => ({ label: type, value: type }));
}
