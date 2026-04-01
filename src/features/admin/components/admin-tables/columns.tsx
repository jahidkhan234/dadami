'use client';
import { Badge } from '@/components/ui/badge';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { UserRole } from '@prisma/client';
import { ColumnDef } from '@tanstack/react-table';
import { CheckCircle2, DollarSign, Shield, XCircle } from 'lucide-react';
import { CellAction } from './cell-action';

export interface AdminWithWallet {
  id: string;
  name: string;
  username: string;
  email: string;
  phone?: string;
  currency?: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  wallet?: {
    balance: number;
    status: string;
  } | null;
}

export const columns: ColumnDef<AdminWithWallet>[] = [
  {
    id: 'username',
    accessorFn: (row) => row.username,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Admin Details' />
    ),
    cell: ({ cell, row }) => (
      <div className='flex flex-col'>
        <span className='font-medium'>{row.original.name}</span>
        <span className='text-muted-foreground text-sm'>
          @{cell.getValue<string>()}
        </span>
      </div>
    ),
    meta: {
      label: 'username',
      placeholder: 'Search admin...',
      variant: 'text',
      icon: Shield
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
      const roleColors = {
        [UserRole.SUPER_ADMIN]:
          'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300 border-purple-300',
        [UserRole.ADMIN]:
          'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300 border-red-300',
        [UserRole.ACCOUNTANT]:
          'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300 border-blue-300',
        [UserRole.MARKETER]:
          'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300 border-green-300',
        [UserRole.AGENT]:
          'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300 border-yellow-300',
        [UserRole.USER]:
          'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300 border-gray-300'
      };

      const roleIcons = {
        [UserRole.SUPER_ADMIN]: '👑',
        [UserRole.ADMIN]: '🛡️',
        [UserRole.ACCOUNTANT]: '📊',
        [UserRole.MARKETER]: '📈',
        [UserRole.AGENT]: '🎯',
        [UserRole.USER]: '👤'
      };

      return (
        <Badge variant='outline' className={`capitalize ${roleColors[role]}`}>
          <span className='mr-1'>{roleIcons[role]}</span>
          {role.replace(/_/g, ' ').toLowerCase()}
        </Badge>
      );
    },
    enableColumnFilter: true,
    meta: {
      label: 'Role',
      variant: 'multiSelect',
      options: [
        UserRole.SUPER_ADMIN,
        UserRole.ADMIN,
        UserRole.MARKETER,
        UserRole.ACCOUNTANT
      ].map((role) => ({
        label: role.replace(/_/g, ' ').toLowerCase(),
        value: role
      }))
    }
  },
  {
    accessorKey: 'wallet.balance',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Wallet Balance' />
    ),
    cell: ({ row }) => {
      const wallet = row.original.wallet;
      const currency = row.original.currency || 'BDT';

      if (!wallet) {
        return <span className='text-muted-foreground'>No wallet</span>;
      }

      return (
        <div className='flex items-center space-x-2'>
          <span className='font-mono text-sm'>
            {currency === 'BDT' ? '৳' : currency === 'USD' ? '$' : ''}
            {wallet.balance.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
          </span>
          {wallet.balance > 0 && (
            <Badge variant='outline' className='text-xs'>
              {currency}
            </Badge>
          )}
        </div>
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
        <div className='flex flex-col'>
          <span className='text-sm'>
            {value ? new Date(value).toLocaleDateString() : ''}
          </span>
          <span className='text-muted-foreground text-xs'>
            {value ? new Date(value).toLocaleTimeString() : ''}
          </span>
        </div>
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
