import type { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';

import { Badge } from '@/components/ui/badge';

import type { SyncHistoryRow } from '../types';
import { SyncRowActions } from './row-actions';

const STATUS_VARIANTS: Record<string, 'default' | 'outline' | 'destructive'> = {
  completed: 'default',
  running: 'outline',
  failed: 'destructive'
};

export const syncHistoryColumns: ColumnDef<SyncHistoryRow>[] = [
  {
    accessorKey: 'startedAt',
    header: 'Date / time',
    cell: ({ row }) => {
      const startedAt = new Date(row.original.startedAt);
      return (
        <div className='flex flex-col gap-1'>
          <span className='font-medium'>{format(startedAt, 'PPpp')}</span>
          {row.original.completedAt ? (
            <span className='text-muted-foreground text-xs'>
              Completed {format(new Date(row.original.completedAt), 'PPpp')}
            </span>
          ) : null}
        </div>
      );
    }
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const status = row.original.status;
      const variant = STATUS_VARIANTS[status] ?? 'outline';
      return <Badge variant={variant}>{status}</Badge>;
    }
  },
  {
    accessorKey: 'totalGames',
    header: 'Total games',
    cell: ({ row }) => row.original.totalGames.toLocaleString(),
    enableSorting: true
  },
  {
    accessorKey: 'processedGames',
    header: 'Processed',
    cell: ({ row }) => row.original.processedGames.toLocaleString(),
    enableSorting: true
  },
  {
    accessorKey: 'newGames',
    header: 'Added',
    cell: ({ row }) => row.original.newGames.toLocaleString(),
    enableSorting: true
  },
  {
    accessorKey: 'updatedGames',
    header: 'Updated',
    cell: ({ row }) => row.original.updatedGames.toLocaleString(),
    enableSorting: true
  },
  {
    accessorKey: 'failedGames',
    header: 'Failed',
    cell: ({ row }) => row.original.failedGames.toLocaleString(),
    enableSorting: true
  },
  {
    accessorKey: 'durationMs',
    header: 'Duration',
    cell: ({ row }) =>
      formatDuration(
        row.original.durationMs,
        row.original.startedAt,
        row.original.completedAt
      )
  },
  {
    id: 'actions',
    cell: ({ row }) => <SyncRowActions row={row.original} />,
    enableSorting: false
  }
];

function formatDuration(
  durationMs: number | null,
  startedAt: string,
  completedAt: string | null
) {
  const started = new Date(startedAt).getTime();
  const finished = completedAt ? new Date(completedAt).getTime() : null;

  const ms = durationMs ?? (finished ? finished - started : null);
  if (!ms || ms <= 0) {
    return '—';
  }

  const totalSeconds = Math.round(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (minutes === 0) {
    return `${seconds}s`;
  }

  return `${minutes}m ${seconds.toString().padStart(2, '0')}s`;
}
