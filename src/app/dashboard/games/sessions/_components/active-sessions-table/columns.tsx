import type { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';

import { Badge } from '@/components/ui/badge';
import { formatTimeAgo } from '@/lib/format';

import { SessionActionsCell } from '../session-actions';
import type { ActiveSessionRow } from '../session-types';

function formatDuration(durationMs: number) {
  const minutes = Math.max(Math.floor(durationMs / (1000 * 60)), 0);
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${remainingMinutes}m`;
}

const statusBadgeVariants: Record<string, string> = {
  active:
    'border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-950 dark:text-green-300',
  running:
    'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-300',
  terminated:
    'border-red-200 bg-red-50 text-red-600 dark:border-red-800 dark:bg-red-950 dark:text-red-300'
};

function renderStatus(status: string) {
  const normalized = status.toLowerCase();
  const variant =
    statusBadgeVariants[normalized] ??
    'border-border/50 bg-muted text-muted-foreground dark:border-border';
  return (
    <Badge
      variant='outline'
      className={`rounded-full px-3 py-1 text-xs ${variant}`}
    >
      {status}
    </Badge>
  );
}

export const activeSessionColumns: ColumnDef<ActiveSessionRow>[] = [
  {
    id: 'player',
    accessorFn: (row) =>
      row.user?.name ?? row.user?.username ?? row.user?.email,
    header: 'Player',
    cell: ({ row }) => {
      const { user } = row.original;
      return (
        <div className='flex flex-col gap-0.5'>
          <span className='font-medium'>
            {user.name ?? user.username ?? user.email ?? 'Unknown player'}
          </span>
          <span className='text-muted-foreground text-xs'>
            {user.email ?? user.username ?? '—'}
          </span>
        </div>
      );
    },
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
    id: 'duration',
    header: 'Duration',
    cell: ({ row }) => (
      <span
        className={`font-medium ${row.original.isLongRunning ? 'text-orange-500 dark:text-orange-300' : ''}`}
      >
        {formatDuration(row.original.durationMs)}
      </span>
    )
  },
  {
    id: 'lastActivity',
    header: 'Last activity',
    cell: ({ row }) => (
      <div className='flex flex-col gap-0.5'>
        <span className='font-medium'>
          {format(
            row.original.lastActivityAt ?? row.original.createdAt,
            'PPpp'
          )}
        </span>
        <span className='text-muted-foreground text-xs'>
          {formatTimeAgo(
            row.original.lastActivityAt ?? row.original.createdAt,
            {
              addSuffix: true
            }
          )}
        </span>
      </div>
    )
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => renderStatus(row.original.status),
    enableSorting: true
  },
  {
    id: 'actions',
    cell: ({ row }) => (
      <SessionActionsCell session={row.original} variant='active' />
    ),
    size: 60,
    enableSorting: false
  }
];
