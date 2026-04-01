import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Activity,
  CheckCircle2,
  Clock3,
  Gamepad2,
  XCircle
} from 'lucide-react';

import type { SyncStats } from './types';

type SyncStatsCardsProps = {
  stats: SyncStats;
};

export function SyncStatsCards({ stats }: SyncStatsCardsProps) {
  const cards = [
    {
      title: 'Total syncs',
      value: stats.totalSyncs.toLocaleString(),
      helper: 'All recorded sync jobs',
      icon: Activity
    },
    {
      title: 'Successful syncs',
      value: stats.successfulSyncs.toLocaleString(),
      helper: `${formatPercentage(stats.successfulSyncs, stats.totalSyncs)} success rate`,
      icon: CheckCircle2
    },
    {
      title: 'Failed syncs',
      value: stats.failedSyncs.toLocaleString(),
      helper: `${formatPercentage(stats.failedSyncs, stats.totalSyncs)} failure rate`,
      icon: XCircle
    },
    {
      title: 'Avg. duration',
      value: stats.averageDurationMs
        ? formatDuration(stats.averageDurationMs)
        : '—',
      helper: 'Completed syncs only',
      icon: Clock3
    },
    {
      title: 'Total games synced',
      value: stats.totalGamesSynced.toLocaleString(),
      helper: 'Across successful syncs',
      icon: Gamepad2
    }
  ];

  return (
    <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-5'>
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
    </div>
  );
}

function formatPercentage(part: number, total: number) {
  if (!total) {
    return '0%';
  }
  return `${((part / total) * 100).toFixed(1)}%`;
}

function formatDuration(ms: number) {
  const totalSeconds = Math.round(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (minutes === 0) {
    return `${seconds}s`;
  }

  return `${minutes}m ${seconds.toString().padStart(2, '0')}s`;
}
