import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { format } from 'date-fns';
import {
  Activity,
  Clock3,
  Gamepad2,
  PlayCircle,
  Star,
  Users
} from 'lucide-react';

import type { AnalyticsOverview } from './types';

type AnalyticsStatsCardsProps = {
  overview: AnalyticsOverview;
  range: { startDate: string; endDate: string };
};

export function AnalyticsStatsCards({
  overview,
  range
}: AnalyticsStatsCardsProps) {
  const cards = [
    {
      title: 'Total games',
      value: overview.totalGames.toLocaleString(),
      helper: 'Catalog size',
      icon: Gamepad2
    },
    {
      title: 'Active games',
      value: overview.activeGames.toLocaleString(),
      helper: `${overview.activeGames > 0 ? ((overview.activeGames / overview.totalGames) * 100).toFixed(1) : '0'}% of catalog`,
      icon: Activity
    },
    {
      title: 'Total views',
      value: overview.totalViews.toLocaleString(),
      helper: 'Cumulative page visits',
      icon: Users
    },
    {
      title: 'Total plays',
      value: overview.totalPlays.toLocaleString(),
      helper: 'Sessions launched',
      icon: PlayCircle
    },
    {
      title: 'Favorites added',
      value: overview.totalFavorites.toLocaleString(),
      helper: 'Player engagement metric',
      icon: Star
    },
    {
      title: 'Avg. session duration',
      value: overview.averageSessionDuration
        ? formatDuration(overview.averageSessionDuration)
        : '—',
      helper: 'From completed sessions',
      icon: Clock3
    }
  ];

  return (
    <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
      {cards.map((card) => (
        <Card
          key={card.title}
          className='border-border/60 bg-card/80 backdrop-blur'
        >
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-muted-foreground text-xs font-semibold tracking-wide uppercase'>
              {card.title}
            </CardTitle>
            <card.icon className='text-primary h-4 w-4' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{card.value}</div>
            <p className='text-muted-foreground text-xs'>{card.helper}</p>
          </CardContent>
        </Card>
      ))}
      <Card className='border-muted-foreground/40 bg-card/60 border-dashed backdrop-blur'>
        <CardHeader>
          <CardTitle className='text-muted-foreground text-xs font-semibold tracking-wide uppercase'>
            Reporting range
          </CardTitle>
        </CardHeader>
        <CardContent className='space-y-1 text-sm'>
          <p>
            {format(new Date(range.startDate), 'PP')} →{' '}
            {format(new Date(range.endDate), 'PP')}
          </p>
          <p className='text-muted-foreground text-xs'>
            Adjust via filters to refine analytics.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function formatDuration(seconds: number) {
  const duration = Math.round(seconds);
  const minutes = Math.floor(duration / 60);
  const remainingSeconds = duration % 60;
  if (minutes === 0) {
    return `${remainingSeconds}s`;
  }
  return `${minutes}m ${remainingSeconds}s`;
}
