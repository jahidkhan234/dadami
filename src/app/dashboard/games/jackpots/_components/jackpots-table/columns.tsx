import type { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';

import { formatTimeAgo } from '@/lib/format';

import type { JackpotRow } from '../types';
import { JackpotRowActions } from './row-actions';

function formatCurrency(amount: number, currency: string) {
  if (!Number.isFinite(amount)) return '—';
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
      notation: amount >= 1_000_000 ? 'compact' : 'standard'
    }).format(amount);
  } catch (error) {
    return `${amount.toLocaleString()} ${currency}`;
  }
}

export const jackpotColumns: ColumnDef<JackpotRow>[] = [
  {
    accessorKey: 'provider',
    header: 'Provider',
    cell: ({ row }) => (
      <div className='font-medium'>{row.original.provider}</div>
    ),
    enableSorting: true
  },
  {
    id: 'jackpot',
    accessorFn: (row) => row.name ?? '—',
    header: 'Jackpot',
    cell: ({ row }) => (
      <div className='flex flex-col gap-0.5'>
        <span className='font-semibold'>
          {row.original.name ?? 'Unnamed jackpot'}
        </span>
        <span className='text-muted-foreground text-xs'>
          {row.original.provider}
        </span>
      </div>
    ),
    enableSorting: true
  },
  {
    accessorKey: 'amount',
    header: 'Current amount',
    cell: ({ row }) => (
      <span className='font-semibold'>
        {formatCurrency(row.original.amount, row.original.currency)}
      </span>
    ),
    enableSorting: true
  },
  {
    accessorKey: 'currency',
    header: 'Currency',
    cell: ({ row }) => (
      <span className='font-medium'>{row.original.currency}</span>
    )
  },
  {
    accessorKey: 'fetchedAt',
    header: 'Last updated',
    cell: ({ row }) => (
      <div className='flex flex-col gap-0.5'>
        <span className='font-medium'>
          {format(new Date(row.original.fetchedAt), 'PPpp')}
        </span>
        <span className='text-muted-foreground text-xs'>
          {formatTimeAgo(new Date(row.original.fetchedAt), { addSuffix: true })}
        </span>
      </div>
    ),
    enableSorting: true
  },
  {
    id: 'actions',
    cell: ({ row }) => <JackpotRowActions jackpot={row.original} />,
    enableSorting: false,
    size: 60
  }
];
