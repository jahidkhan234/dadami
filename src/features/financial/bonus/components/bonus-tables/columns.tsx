'use client';
import { Badge } from '@/components/ui/badge';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import {
  Bonus,
  BonusStatus,
  BonusSystemType,
  BonusTargetWallet,
  BonusType
} from '@prisma/client';
import { ColumnDef } from '@tanstack/react-table';
import { Calendar, Gift, Wallet } from 'lucide-react';
import { CellAction } from './cell-action';

// Helper function to get bonus status colors
const getBonusStatusColor = (status: BonusStatus) => {
  switch (status) {
    case 'APPROVED':
      return 'bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-300 dark:border-green-800';
    case 'PENDING':
      return 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950 dark:text-yellow-300 dark:border-yellow-800';
    case 'CLAIMED':
      return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800';
    case 'REJECTED':
      return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-800';
    default:
      return 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-950 dark:text-gray-300 dark:border-gray-800';
  }
};

// Helper function to get bonus type colors
const getBonusTypeColor = (type: BonusType) => {
  switch (type) {
    case 'FIRST_DEPOSIT':
      return 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950 dark:text-purple-300 dark:border-purple-800';
    case 'PROMOTIONAL':
      return 'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950 dark:text-pink-300 dark:border-pink-800';
    case 'MANUAL':
      return 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950 dark:text-orange-300 dark:border-orange-800';
    case 'REFERRAL':
      return 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950 dark:text-indigo-300 dark:border-indigo-800';
    case 'REGULAR_DEPOSIT':
      return 'bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950 dark:text-cyan-300 dark:border-cyan-800';
    default:
      return 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-950 dark:text-gray-300 dark:border-gray-800';
  }
};

// Helper function to get status config
const getStatusConfig = (status: BonusStatus) => {
  switch (status) {
    case 'APPROVED':
      return {
        Icon: Gift,
        color:
          'bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-300 dark:border-green-800'
      };
    case 'PENDING':
      return {
        Icon: Calendar,
        color:
          'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950 dark:text-yellow-300 dark:border-yellow-800'
      };
    case 'CLAIMED':
      return {
        Icon: Wallet,
        color:
          'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800'
      };
    case 'REJECTED':
      return {
        Icon: Gift,
        color:
          'bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-800'
      };
    default:
      return {
        Icon: Gift,
        color:
          'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-950 dark:text-gray-300 dark:border-gray-800'
      };
  }
};

type BonusWithUser = Bonus & {
  user?: {
    id: string;
    name: string | null;
    username: string | null;
    email: string | null;
  };
};

export const columns: ColumnDef<BonusWithUser>[] = [
  {
    id: 'bonusId',
    accessorKey: 'id',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Bonus ID' />
    ),
    cell: ({ row }) => {
      const bonus = row.original;
      return (
        <div className='flex flex-col gap-0.5'>
          <span className='text-primary font-mono text-xs font-semibold'>
            {bonus.id.slice(0, 8)}...
          </span>
        </div>
      );
    },
    meta: {
      label: 'Bonus ID',
      placeholder: 'Search by Bonus ID...',
      variant: 'text',
      icon: Gift
    },
    enableColumnFilter: true
  },
  {
    accessorKey: 'title',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Title' />
    ),
    cell: ({ cell }) => {
      const title = cell.getValue<string>();
      return (
        <span className='block max-w-[200px] truncate font-medium'>
          {title || 'Bonus'}
        </span>
      );
    },
    meta: {
      label: 'Title',
      placeholder: 'Search by title...',
      variant: 'text'
    },
    enableColumnFilter: true
  },
  {
    accessorKey: 'user',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='User' />
    ),
    cell: ({ row }) => {
      const user = row.original.user;
      if (!user) {
        return <span className='text-muted-foreground'>-</span>;
      }
      return (
        <div className='flex flex-col gap-0.5'>
          <span className='font-medium'>{user.name || user.username}</span>
          <span className='text-muted-foreground text-xs'>{user.email}</span>
        </div>
      );
    },
    enableColumnFilter: false
  },
  {
    accessorKey: 'amount',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Amount' />
    ),
    cell: ({ row, cell }) => {
      const amount = Number(cell.getValue());
      const currency = row.original.currency;
      const percentage = row.original.percentage;

      return (
        <div className='flex flex-col gap-0.5'>
          <span className='font-semibold text-green-600 dark:text-green-400'>
            {amount.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}{' '}
            {currency}
          </span>
          {percentage && (
            <span className='text-muted-foreground text-xs'>
              {percentage.toFixed(2)}%
            </span>
          )}
        </div>
      );
    },
    enableColumnFilter: false
  },
  {
    accessorKey: 'type',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Type' />
    ),
    cell: ({ cell }) => {
      const type = cell.getValue<BonusType>();
      const colorClass = getBonusTypeColor(type);
      return (
        <Badge
          variant='outline'
          className={`font-medium capitalize ${colorClass}`}
        >
          {type.replace(/_/g, ' ').toLowerCase()}
        </Badge>
      );
    },
    enableColumnFilter: true,
    meta: {
      label: 'Type',
      variant: 'multiSelect',
      options: Object.values(BonusType).map((type) => ({
        label: type.replace(/_/g, ' ').toLowerCase(),
        value: type
      }))
    }
  },
  {
    accessorKey: 'systemType',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='System Type' />
    ),
    cell: ({ cell }) => {
      const systemType = cell.getValue<BonusSystemType>();
      return (
        <Badge variant='outline' className='font-medium capitalize'>
          {systemType.replace(/_/g, ' ').toLowerCase()}
        </Badge>
      );
    },
    enableColumnFilter: true,
    meta: {
      label: 'System Type',
      variant: 'multiSelect',
      options: Object.values(BonusSystemType).map((type) => ({
        label: type.replace(/_/g, ' ').toLowerCase(),
        value: type
      }))
    }
  },
  {
    accessorKey: 'targetWallet',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Target Wallet' />
    ),
    cell: ({ cell }) => {
      const targetWallet = cell.getValue<BonusTargetWallet>();
      const colorClass =
        targetWallet === 'MAIN'
          ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800'
          : 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950 dark:text-purple-300 dark:border-purple-800';
      return (
        <Badge variant='outline' className={`font-medium ${colorClass}`}>
          {targetWallet === 'MAIN' ? 'Main Wallet' : 'Bonus Wallet'}
        </Badge>
      );
    },
    enableColumnFilter: true,
    meta: {
      label: 'Target Wallet',
      variant: 'multiSelect',
      options: Object.values(BonusTargetWallet).map((wallet) => ({
        label: wallet === 'MAIN' ? 'Main Wallet' : 'Bonus Wallet',
        value: wallet
      }))
    }
  },
  {
    accessorKey: 'status',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Status' />
    ),
    cell: ({ cell }) => {
      const status = cell.getValue<BonusStatus>();
      const { Icon, color } = getStatusConfig(status);
      return (
        <Badge
          variant='outline'
          className={`flex items-center gap-1.5 font-medium capitalize ${color}`}
        >
          <Icon className='h-3.5 w-3.5' />
          {status.toLowerCase()}
        </Badge>
      );
    },
    enableColumnFilter: true,
    meta: {
      label: 'Status',
      variant: 'multiSelect',
      options: Object.values(BonusStatus).map((status) => ({
        label: status.toLowerCase(),
        value: status
      }))
    }
  },
  {
    accessorKey: 'expiresAt',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Expires At' />
    ),
    cell: ({ cell }) => {
      const value = cell.getValue<Date | null>();
      if (!value)
        return <span className='text-muted-foreground'>No expiry</span>;
      const date = new Date(value);
      const isExpired = date < new Date();
      return (
        <div className='flex flex-col'>
          <span
            className={`text-sm font-medium ${isExpired ? 'text-red-600' : ''}`}
          >
            {date.toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            })}
          </span>
          <span className='text-muted-foreground text-xs'>
            {date.toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit'
            })}
          </span>
        </div>
      );
    },
    meta: {
      label: 'Expires At',
      variant: 'date'
    }
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Created' />
    ),
    cell: ({ cell }) => {
      const value = cell.getValue<Date>();
      if (!value) return <span className='text-muted-foreground'>-</span>;
      const date = new Date(value);
      return (
        <div className='flex flex-col'>
          <span className='text-sm font-medium'>
            {date.toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            })}
          </span>
          <span className='text-muted-foreground text-xs'>
            {date.toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit'
            })}
          </span>
        </div>
      );
    },
    meta: {
      label: 'Created',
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
