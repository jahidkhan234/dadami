'use client';
import { Badge } from '@/components/ui/badge';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import {
  BonusConfig,
  BonusSystemType,
  BonusTargetWallet
} from '@prisma/client';
import { ColumnDef } from '@tanstack/react-table';
import { CellAction } from './cell-action';

// Columns for every field in schema.prisma's BonusConfig model:
export const columns: ColumnDef<BonusConfig>[] = [
  {
    accessorKey: 'title',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Title' />
    ),
    cell: ({ cell }) => {
      const title = cell.getValue<string>();
      return (
        <span className='block max-w-[200px] truncate font-medium'>
          {title}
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
    accessorKey: 'amount',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Amount' />
    ),
    cell: ({ cell }) => {
      const amount = cell.getValue<any>();
      return (
        <span className='font-semibold text-green-600 dark:text-green-400'>
          {Number(amount).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          })}{' '}
          BDT
        </span>
      );
    },
    enableColumnFilter: false
  },
  {
    accessorKey: 'percentage',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Percentage (%)' />
    ),
    cell: ({ cell }) => {
      const perc = cell.getValue<number | null>();
      return perc !== undefined && perc !== null ? (
        <span className='font-semibold'>{Number(perc)}%</span>
      ) : (
        <span className='text-muted-foreground'>-</span>
      );
    },
    enableColumnFilter: false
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
    id: 'requiresTurnover',
    accessorKey: 'requiresTurnover',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Requires Turnover' />
    ),
    cell: ({ row }) => {
      const requiresTurnover = row.original.requiresTurnover;
      return requiresTurnover ? (
        <Badge
          className='border-yellow-200 bg-yellow-50 text-yellow-700 dark:border-yellow-800 dark:bg-yellow-950 dark:text-yellow-300'
          variant='outline'
        >
          Yes
        </Badge>
      ) : (
        <Badge
          className='border-gray-200 bg-gray-50 text-gray-600 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-300'
          variant='outline'
        >
          No
        </Badge>
      );
    },
    meta: {
      label: 'Requires Turnover',
      variant: 'multiSelect',
      options: [
        { label: 'Yes', value: 'true' },
        { label: 'No', value: 'false' }
      ]
    },
    enableColumnFilter: true,
    filterFn: (row, id, value) => {
      const requiresTurnover = row.getValue(id) as boolean;
      if (!value || value.length === 0) return true;
      return value.includes(String(requiresTurnover));
    }
  },
  {
    accessorKey: 'expiresAt',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Expires At' />
    ),
    cell: ({ cell }) => {
      const value = cell.getValue<string | null>();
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
    accessorKey: 'isActive',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Status' />
    ),
    cell: ({ cell }) => {
      const isActive = cell.getValue<boolean>();
      const colorClass = isActive
        ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-300 dark:border-green-800'
        : 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-950 dark:text-gray-300 dark:border-gray-800';
      return (
        <Badge variant='outline' className={`font-medium ${colorClass}`}>
          {isActive ? 'Active' : 'Inactive'}
        </Badge>
      );
    },
    enableColumnFilter: true,
    meta: {
      label: 'Status',
      variant: 'multiSelect',
      options: [
        { label: 'Active', value: 'true' },
        { label: 'Inactive', value: 'false' }
      ]
    }
  },
  {
    id: 'actions',
    cell: ({ row }) => <CellAction data={row.original} />
  }
];
