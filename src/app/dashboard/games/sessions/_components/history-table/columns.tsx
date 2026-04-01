import type { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';

import { Badge } from '@/components/ui/badge';
import { formatTimeAgo } from '@/lib/format';

import { SessionActionsCell } from '../session-actions';
import type { SessionHistoryRow } from '../session-types';

const STATUS_BADGE_VARIANTS: Record<string, string> = {
  completed:
    'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300',
  expired:
    'border-yellow-200 bg-yellow-50 text-yellow-700 dark:border-yellow-900 dark:bg-yellow-950 dark:text-yellow-300',
  timeout:
    'border-orange-200 bg-orange-50 text-orange-600 dark:border-orange-900 dark:bg-orange-950 dark:text-orange-300',
  terminated:
    'border-red-200 bg-red-50 text-red-600 dark:border-red-900 dark:bg-red-950 dark:text-red-300',
  archived: 'border-muted-foreground/30 bg-muted text-muted-foreground'
};

function formatDuration(durationMs: number | null) {
  if (!durationMs || durationMs <= 0) return '—';
  const minutes = Math.floor(durationMs / (1000 * 60));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${remainingMinutes}m`;
}

function renderStatusBadge(status: string) {
  const normalized = status.toLowerCase();
  const variant =
    STATUS_BADGE_VARIANTS[normalized] ??
    'border-border/40 bg-muted text-muted-foreground dark:border-border';
  return (
    <Badge
      variant='outline'
      className={`rounded-full px-3 py-1 text-xs ${variant}`}
    >
      {status}
    </Badge>
  );
}

export const sessionHistoryColumns: ColumnDef<SessionHistoryRow>[] = [
  {
    id: 'player',
    accessorFn: (row) =>
      row.user?.name ?? row.user?.username ?? row.user?.email,
    header: 'Player',
    cell: ({ row }) => (
      <div className='flex flex-col gap-0.5'>
        <span className='font-medium'>
          {row.original.user.name ??
            row.original.user.username ??
            row.original.user.email ??
            'Unknown player'}
        </span>
        <span className='text-muted-foreground text-xs'>
          {row.original.user.email ?? row.original.user.username ?? '—'}
        </span>
      </div>
    ),
    enableSorting: true
  },
  {
    id: 'game',
    accessorFn: (row) => row.game.name,
    header: 'Game',
    cell: ({ row }) => (
      <div className='flex flex-col gap-0.5'>
        <span className='font-medium'>{row.original.game.name}</span>
        <span className='text-muted-foreground text-xs'>
          {row.original.game.provider ?? '—'}
        </span>
      </div>
    ),
    enableSorting: true
  },
  {
    accessorKey: 'createdAt',
    header: 'Started at',
    cell: ({ row }) => (
      <div className='flex flex-col gap-0.5'>
        <span className='font-medium'>
          {format(row.original.createdAt, 'PPpp')}
        </span>
        <span className='text-muted-foreground text-xs'>
          {formatTimeAgo(row.original.createdAt, { addSuffix: true })}
        </span>
      </div>
    ),
    enableSorting: true
  },
  {
    accessorKey: 'completedAt',
    header: 'Ended at',
    cell: ({ row }) => (
      <div className='flex flex-col gap-0.5'>
        <span className='font-medium'>
          {row.original.completedAt
            ? format(row.original.completedAt, 'PPpp')
            : '—'}
        </span>
        <span className='text-muted-foreground text-xs'>
          {row.original.completedAt
            ? formatTimeAgo(row.original.completedAt, { addSuffix: true })
            : 'Still open'}
        </span>
      </div>
    ),
    enableSorting: true
  },
  {
    id: 'duration',
    header: 'Duration',
    cell: ({ row }) => (
      <span className='font-medium'>
        {formatDuration(row.original.durationMs)}
      </span>
    )
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => renderStatusBadge(row.original.status),
    enableSorting: true
  },
  {
    id: 'actions',
    cell: ({ row }) => (
      <SessionActionsCell session={row.original} variant='history' />
    ),
    enableSorting: false,
    size: 60
  }
];
