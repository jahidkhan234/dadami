'use client';
import { Badge } from '@/components/ui/badge';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { TurnoverStatus } from '@prisma/client';
import { ColumnDef } from '@tanstack/react-table';
import {
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  User,
  XCircle,
  Target
} from 'lucide-react';
import { CellAction } from './cell-action';

export interface TurnoverWithUser {
  id: string;
  userId: string;
  user: {
    id: string;
    name: string;
    username: string;
  };
  deposit: {
    id: string;
    amount: number;
    channel: string | null;
    createdAt: string;
    description: string | null;
  };
  requiredAmount: number;
  fulfilledAmount: number;
  remainingAmount: number;
  multiplier: number;
  currency: string;
  status: TurnoverStatus;
  createdAt: string;
  completedAt: string | null;
  cancelledAt: string | null;
  cancelledReason: string | null;
  // Distinct events tracking
  distinctEventsCount: number;
  minDistinctEvents: number;
  eventsRemaining: number;
}

const getStatusConfig = (status: TurnoverStatus) => {
  const configs = {
    [TurnoverStatus.PENDING]: {
      icon: Clock,
      color:
        'text-yellow-700 bg-yellow-50 border-yellow-200 dark:text-yellow-400 dark:bg-yellow-950 dark:border-yellow-800',
      label: 'Pending'
    },
    [TurnoverStatus.COMPLETED]: {
      icon: CheckCircle2,
      color:
        'text-green-700 bg-green-50 border-green-200 dark:text-green-400 dark:bg-green-950 dark:border-green-800',
      label: 'Completed'
    },
    [TurnoverStatus.CANCELLED]: {
      icon: XCircle,
      color:
        'text-red-700 bg-red-50 border-red-200 dark:text-red-400 dark:bg-red-950 dark:border-red-800',
      label: 'Cancelled'
    }
  };
  return (
    configs[status as keyof typeof configs] || configs[TurnoverStatus.PENDING]
  );
};

export const columns: ColumnDef<TurnoverWithUser>[] = [
  {
    id: 'userInfo',
    accessorFn: (row) => `${row.user?.name || ''} ${row.user?.username || ''}`,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='User' />
    ),
    cell: ({ row }) => {
      const user = row.original.user;

      if (!user) {
        return (
          <span className='text-muted-foreground text-sm'>No user found</span>
        );
      }

      return (
        <div className='flex flex-col space-y-1'>
          <div className='flex items-center space-x-2'>
            <span className='font-medium'>{user.name || 'N/A'}</span>
          </div>
          <span className='text-muted-foreground text-sm'>
            @{user.username || 'N/A'}
          </span>
        </div>
      );
    },
    meta: {
      label: 'User',
      placeholder: 'Search users...',
      variant: 'text',
      icon: User
    },
    enableColumnFilter: true
  },
  {
    id: 'depositInfo',
    accessorFn: (row) => `${row.deposit?.amount || 0}`,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Deposit' />
    ),
    cell: ({ row }) => {
      const deposit = row.original.deposit;
      const currency = row.original.currency || 'BDT';
      const currencySymbol = currency === 'BDT' ? '৳' : '$';

      return (
        <div className='flex flex-col space-y-1'>
          <span className='font-mono font-semibold'>
            {currencySymbol}
            {deposit.amount.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
          </span>
          {deposit.channel && (
            <span className='text-muted-foreground text-xs capitalize'>
              {deposit.channel.replace(/_/g, ' ')}
            </span>
          )}
        </div>
      );
    },
    meta: {
      label: 'Deposit Amount',
      placeholder: 'Search by amount...',
      variant: 'text',
      icon: DollarSign
    },
    enableColumnFilter: false,
    enableSorting: true
  },
  {
    id: 'turnoverAmounts',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Turnover' />
    ),
    cell: ({ row }) => {
      const turnover = row.original;
      const currency = turnover.currency || 'BDT';
      const currencySymbol = currency === 'BDT' ? '৳' : '$';

      return (
        <div className='flex flex-col space-y-1'>
          <div className='text-xs'>
            <span className='text-muted-foreground'>Required: </span>
            <span className='font-mono font-medium'>
              {currencySymbol}
              {turnover.requiredAmount.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </span>
          </div>
          <div className='text-xs'>
            <span className='text-muted-foreground'>Fulfilled: </span>
            <span className='font-mono'>
              {currencySymbol}
              {turnover.fulfilledAmount.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </span>
          </div>
          <div className='text-xs font-semibold'>
            <span className='text-muted-foreground'>Remaining: </span>
            <span className='font-mono text-orange-600 dark:text-orange-400'>
              {currencySymbol}
              {turnover.remainingAmount.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </span>
          </div>
        </div>
      );
    },
    enableColumnFilter: false,
    enableSorting: false
  },
  {
    id: 'distinctEvents',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Live Matches' />
    ),
    cell: ({ row }) => {
      const turnover = row.original;
      const progress = Math.min(
        100,
        Math.round(
          (turnover.distinctEventsCount / turnover.minDistinctEvents) * 100
        )
      );
      const isComplete =
        turnover.distinctEventsCount >= turnover.minDistinctEvents;

      return (
        <div className='flex flex-col space-y-1'>
          <div className='flex items-center gap-1'>
            <Target className='h-3 w-3 text-amber-500' />
            <span className='font-mono font-semibold'>
              {turnover.distinctEventsCount} / {turnover.minDistinctEvents}
            </span>
          </div>
          <div className='text-xs'>
            <span className='text-muted-foreground'>Progress: </span>
            <span
              className={`font-medium ${isComplete ? 'text-green-500' : 'text-amber-500'}`}
            >
              {progress}%
            </span>
          </div>
          {turnover.eventsRemaining > 0 && (
            <span className='text-xs text-amber-600 dark:text-amber-400'>
              {turnover.eventsRemaining} more needed
            </span>
          )}
          {isComplete && (
            <Badge
              variant='outline'
              className='w-fit text-[10px] text-green-600 dark:text-green-400'
            >
              ✓ Matches OK
            </Badge>
          )}
        </div>
      );
    },
    enableColumnFilter: false,
    enableSorting: false
  },
  {
    accessorKey: 'multiplier',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Multiplier' />
    ),
    cell: ({ row }) => {
      const multiplier = row.original.multiplier;
      return (
        <div className='flex flex-col space-y-1'>
          <span className='font-mono font-semibold'>
            {multiplier.toFixed(2)}x
          </span>
          <span className='text-muted-foreground text-xs'>
            {((multiplier - 1) * 100).toFixed(0)}% bonus
          </span>
        </div>
      );
    },
    meta: {
      label: 'Multiplier',
      placeholder: 'Search by multiplier...',
      variant: 'text'
    },
    enableColumnFilter: false,
    enableSorting: true
  },
  {
    accessorKey: 'status',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Status' />
    ),
    cell: ({ row }) => {
      const status = row.original.status;
      const config = getStatusConfig(status);
      const Icon = config.icon;

      return (
        <Badge
          variant='outline'
          className={`flex items-center gap-1 ${config.color}`}
        >
          <Icon className='h-3 w-3' />
          {config.label}
        </Badge>
      );
    },
    enableColumnFilter: true,
    meta: {
      label: 'Status',
      variant: 'multiSelect',
      options: Object.values(TurnoverStatus).map((status) => ({
        label: getStatusConfig(status).label,
        value: status
      }))
    }
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Created' />
    ),
    cell: ({ row }) => {
      const date = new Date(row.original.createdAt);
      return (
        <div className='flex flex-col space-y-1'>
          <span className='text-sm font-medium'>
            {date.toLocaleDateString()}
          </span>
          <span className='text-muted-foreground text-xs'>
            {date.toLocaleTimeString()}
          </span>
        </div>
      );
    },
    meta: {
      label: 'Created At',
      variant: 'date',
      icon: Calendar
    },
    enableSorting: true
  },
  {
    id: 'actions',
    cell: ({ row }) => <CellAction data={row.original} />
  }
];
