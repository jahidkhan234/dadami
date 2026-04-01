'use client';
import { Badge } from '@/components/ui/badge';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { UserRole } from '@prisma/client';
import { ColumnDef } from '@tanstack/react-table';
import { CheckCircle2, DollarSign, User, XCircle } from 'lucide-react';
import { CellAction } from './cell-action';

export interface UserWithWallet {
  id: string;
  name: string;
  username: string;
  email: string;
  phone?: string;
  currency?: string;
  role: UserRole;
  isActive: boolean;
  wallet?: {
    balance: number;
    status: string;
  } | null;
}

export const columns: ColumnDef<UserWithWallet>[] = [
  {
    id: 'username',
    accessorFn: (row) => row.username,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Username' />
    ),
    cell: ({ cell, row }) => (
      <div className='flex flex-col'>
        <span className='font-medium'>{cell.getValue<string>()}</span>
        <span className='text-muted-foreground text-sm'>
          @{row.original.username}
        </span>
      </div>
    ),
    meta: {
      label: 'username',
      placeholder: 'Search username ...',
      variant: 'text',
      icon: User
    },
    enableColumnFilter: true
  },
  {
    accessorKey: 'email',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Email' />
    ),
    cell: ({ cell }) => (
      <span className='font-mono text-sm'>{cell.getValue<string>()}</span>
    ),
    enableColumnFilter: true,
    enableSorting: false
  },
  {
    accessorKey: 'phone',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Phone' />
    ),
    cell: ({ cell }) => {
      const phone = cell.getValue<string>();
      return <span>{phone || 'N/A'}</span>;
    },
    enableColumnFilter: false
  },
  {
    accessorKey: 'role',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Role' />
    ),
    cell: ({ cell }) => {
      const role = cell.getValue<UserRole>();
      return (
        <Badge
          variant='outline'
          className={`bg-red-100 text-red-800 capitalize dark:bg-red-900 dark:text-red-300`}
        >
          {role.replace(/_/g, ' ').toLowerCase()}
        </Badge>
      );
    },
    enableColumnFilter: true
  },
  {
    accessorKey: 'wallet.balance',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Balance' />
    ),
    cell: ({ row }) => {
      const wallet = row.original.wallet;
      const currency = row.original.currency || 'BDT';

      if (!wallet) {
        return <span className='text-muted-foreground'>No wallet</span>;
      }

      return (
        <span className='font-mono'>
          {currency === 'BDT' ? '৳' : currency === 'USD' ? '$' : ''}
          {wallet.balance.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          })}
        </span>
      );
    },
    meta: {
      label: 'Balance',
      placeholder: 'Search by balance...',
      variant: 'text',
      icon: DollarSign
    },
    enableColumnFilter: false
  },
  {
    id: 'isActive',
    accessorKey: 'isActive',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Status' />
    ),
    cell: ({ cell }) => {
      const isActive = cell.getValue<boolean>();
      return (
        <Badge
          variant='outline'
          className={`flex items-center gap-1 capitalize ${
            isActive
              ? 'border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-950 dark:text-green-400'
              : 'border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-400'
          }`}
        >
          {isActive ? (
            <CheckCircle2 className='h-3 w-3' />
          ) : (
            <XCircle className='h-3 w-3' />
          )}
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
    accessorKey: 'createdAt',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Created At' />
    ),
    cell: ({ cell }) => {
      const value = cell.getValue<Date>();
      return (
        <span className='text-sm'>
          {value ? new Date(value).toLocaleDateString() : ''}
        </span>
      );
    },
    meta: {
      label: 'Created At',
      variant: 'date'
    }
  },
  {
    id: 'actions',
    cell: ({ row }) => <CellAction data={row.original} />
  }
];
