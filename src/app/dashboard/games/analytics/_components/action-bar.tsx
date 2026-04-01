'use client';

import { useTransition } from 'react';

import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { DownloadCloud, RefreshCw } from 'lucide-react';

import type { AnalyticsData } from './types';

type AnalyticsActionBarProps = {
  analytics: AnalyticsData;
};

export function AnalyticsActionBar({ analytics }: AnalyticsActionBarProps) {
  const router = useRouter();
  const [isRefreshing, startTransition] = useTransition();

  const handleRefresh = () => {
    startTransition(() => router.refresh());
  };

  const handleExport = () => {
    const rows = [
      ['Top Games by Plays'],
      ['Game', 'Provider', 'Plays', 'Views', 'Favorites']
    ];

    analytics.topGames.byPlays.forEach((game) => {
      rows.push([
        game.name,
        game.provider,
        game.playCount.toString(),
        game.viewCount.toString(),
        game.favoriteCount.toString()
      ]);
    });

    rows.push([], ['Top Providers'], ['Provider', 'Games', 'Views', 'Plays']);
    analytics.providerStats.forEach((provider) => {
      rows.push([
        provider.provider,
        provider.gamesCount.toString(),
        provider.totalViews.toString(),
        provider.totalPlays.toString()
      ]);
    });

    downloadCsv(rows, `game-analytics-${Date.now()}.csv`);
  };

  return (
    <div className='bg-card/60 flex flex-wrap items-center gap-2 rounded-lg border p-3 backdrop-blur-sm'>
      <div className='text-muted-foreground text-xs'>
        Range: {formatDateLabel(new Date(analytics.range.startDate))} →{' '}
        {formatDateLabel(new Date(analytics.range.endDate))}
      </div>
      <div className='ml-auto flex items-center gap-2'>
        <Button
          variant='outline'
          size='sm'
          className='gap-2'
          onClick={handleExport}
        >
          <DownloadCloud className='h-4 w-4' /> Export CSV
        </Button>
        <Button
          variant='secondary'
          size='sm'
          className='gap-2'
          onClick={handleRefresh}
          disabled={isRefreshing}
        >
          {isRefreshing ? (
            <RefreshCw className='h-4 w-4 animate-spin' />
          ) : (
            <RefreshCw className='h-4 w-4' />
          )}
          Refresh
        </Button>
      </div>
    </div>
  );
}

function downloadCsv(rows: string[][], filename: string) {
  const csv = rows.map((row) => row.map(escapeCsvValue).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeCsvValue(value: string) {
  if (value.includes(',') || value.includes('\"')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function formatDateLabel(date: Date) {
  return date.toLocaleDateString();
}
