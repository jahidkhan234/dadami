'use client';

import { Badge } from '@/components/ui/badge';
import { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

import { formatDate, formatTimeAgo } from '@/lib/format';

import { CampaignActionsCell } from './row-actions';
import type { FreespinCampaignRow } from './types';

const STATUS_VARIANTS: Record<
  string,
  { label: string; className: string; icon?: React.ComponentType }
> = {
  active: {
    label: 'Active',
    className:
      'border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-950 dark:text-green-300'
  },
  completed: {
    label: 'Completed',
    className:
      'border-primary/20 bg-primary/10 text-primary dark:border-primary/40 dark:bg-primary/15 dark:text-primary-100'
  },
  expired: {
    label: 'Expired',
    className:
      'border-yellow-200 bg-yellow-50 text-yellow-700 dark:border-yellow-900 dark:bg-yellow-950 dark:text-yellow-300'
  },
  cancelled: {
    label: 'Cancelled',
    className:
      'border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300'
  }
};

function renderStatusBadge(status: string | null | undefined) {
  const normalized = status?.toLowerCase() ?? 'unknown';
  const variant = STATUS_VARIANTS[normalized] ?? {
    label: status ? status : 'Unknown',
    className:
      'border-border/40 bg-muted text-muted-foreground dark:border-border dark:bg-muted/60'
  };

  return (
    <Badge
      variant='outline'
      className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold capitalize ${variant.className}`}
    >
      {variant.label}
    </Badge>
  );
}

export const columns: ColumnDef<FreespinCampaignRow>[] = [
  {
    id: 'title',
    accessorFn: (row) => row.title ?? row.templateKey ?? row.game.name,
    header: 'Title',
    cell: ({ row }) => {
      const campaign = row.original;
      const title =
        campaign.title ?? campaign.templateKey ?? campaign.game.name;
      return (
        <div className='flex flex-col gap-1'>
          <span className='font-semibold'>{title}</span>
          <span className='text-muted-foreground text-xs'>
            #{campaign.freespinId}
          </span>
        </div>
      );
    },
    sortingFn: 'alphanumeric'
  },
  {
    id: 'player',
    accessorFn: (row) => row.playerName,
    header: 'Player',
    cell: ({ row }) => {
      const { user, playerName } = row.original;
      return (
        <div className='flex flex-col gap-0.5'>
          <span className='font-medium'>{playerName}</span>
          <span className='text-muted-foreground text-xs'>
            {user.email ?? user.username}
          </span>
        </div>
      );
    },
    sortingFn: 'alphanumeric'
  },
  {
    id: 'game',
    accessorFn: (row) => row.game.name,
    header: 'Game',
    cell: ({ row }) => {
      const { game } = row.original;
      return (
        <div className='flex flex-col gap-0.5'>
          <span className='font-medium'>{game.name}</span>
          <span className='text-muted-foreground text-xs'>{game.provider}</span>
        </div>
      );
    },
    enableSorting: true
  },
  {
    id: 'spins',
    accessorFn: (row) => row.quantity,
    header: 'Spins',
    cell: ({ row }) => {
      const { quantity, quantityLeft } = row.original;
      const used = quantity - quantityLeft;
      const trendIcon = used > quantityLeft ? ArrowUpRight : ArrowDownRight;
      return (
        <div className='flex items-center gap-2'>
          <div className='font-semibold'>{quantity}</div>
          <div className='text-muted-foreground flex items-center gap-1 text-xs'>
            <trendIcon className='h-3 w-3 opacity-70' />
            {used} used
          </div>
        </div>
      );
    },
    enableSorting: true
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => renderStatusBadge(row.original.status),
    enableSorting: true
  },
  {
    accessorKey: 'validUntil',
    header: 'Valid until',
    cell: ({ row }) => (
      <div className='flex flex-col gap-0.5'>
        <span className='font-medium'>
          {format(row.original.validUntil, 'PPpp')}
        </span>
        <span className='text-muted-foreground text-xs'>
          {formatTimeAgo(row.original.validUntil, { addSuffix: true })}
        </span>
      </div>
    ),
    enableSorting: true
  },
  {
    accessorKey: 'createdAt',
    header: 'Created',
    cell: ({ row }) => (
      <div className='flex flex-col gap-0.5'>
        <span className='font-medium'>
          {formatDate(row.original.createdAt)}
        </span>
        <span className='text-muted-foreground text-xs'>
          {formatTimeAgo(row.original.createdAt, { addSuffix: true })}
        </span>
      </div>
    ),
    enableSorting: true
  },
  {
    id: 'actions',
    cell: ({ row }) => <CampaignActionsCell campaign={row.original} />,
    size: 60,
    enableSorting: false,
    enableHiding: false
  }
];
