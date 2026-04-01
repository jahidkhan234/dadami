'use client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import {
  Channel,
  TransactionStatus,
  TransactionType,
  UserRole
} from '@prisma/client';
import { ColumnDef } from '@tanstack/react-table';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  DollarSign,
  XCircle
} from 'lucide-react';
import { CellAction } from './cell-action';

export interface DepositWithUser {
  id: string;
  amount: number;
  type: TransactionType;
  status: TransactionStatus;
  description?: string;
  referenceId?: string;
  trxId?: string;
  channel?: Channel;
  gatewayInvoiceId?: string;
  metadata?: any;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    username: string;
    email: string;
    role: UserRole;
    currency?: string;
  };
  agent?: {
    id: string;
    name: string;
    username: string;
    email: string;
  } | null;
}

const getStatusConfig = (status: TransactionStatus) => {
  const configs = {
    [TransactionStatus.SUCCESS]: {
      icon: CheckCircle2,
      color:
        'text-green-700 bg-green-50 border-green-200 dark:text-green-400 dark:bg-green-950 dark:border-green-800',
      label: 'Completed'
    },
    [TransactionStatus.PENDING]: {
      icon: Clock,
      color:
        'text-yellow-700 bg-yellow-50 border-yellow-200 dark:text-yellow-400 dark:bg-yellow-950 dark:border-yellow-800',
      label: 'Pending'
    },
    [TransactionStatus.FAILED]: {
      icon: XCircle,
      color:
        'text-red-700 bg-red-50 border-red-200 dark:text-red-400 dark:bg-red-950 dark:border-red-800',
      label: 'Failed'
    },
    [TransactionStatus.CANCELLED]: {
      icon: AlertCircle,
      color:
        'text-gray-700 bg-gray-50 border-gray-200 dark:text-gray-400 dark:bg-gray-950 dark:border-gray-800',
      label: 'Cancelled'
    }
  };
  return (
    configs[status as keyof typeof configs] ||
    configs[TransactionStatus.PENDING]
  );
};

const getPaymentMethodIcon = (method?: string) => {
  if (!method) return CreditCard;

  const lowerMethod = method.toLowerCase();
  if (lowerMethod.includes('bank')) return CreditCard;
  if (lowerMethod.includes('card')) return CreditCard;
  if (lowerMethod.includes('mobile')) return CreditCard;
  if (lowerMethod.includes('cash')) return DollarSign;
  return CreditCard;
};

export const columns: ColumnDef<DepositWithUser>[] = [
  {
    id: 'transactionInfo',
    accessorFn: (row) => `${row.trxId || row.id}`,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Transaction' />
    ),
    cell: ({ row }) => {
      const deposit = row.original;
      return (
        <div className='flex flex-col space-y-1'>
          <span className='font-mono text-xs font-medium'>
            {deposit.trxId || deposit.id.slice(0, 8)}
          </span>
          {deposit.referenceId && (
            <span className='text-muted-foreground text-xs'>
              Ref: {deposit.referenceId}
            </span>
          )}
        </div>
      );
    },
    meta: {
      label: 'Transaction ID',
      placeholder: 'Search by transaction ID...',
      variant: 'text'
    },
    enableColumnFilter: true
  },
  {
    id: 'userInfo',
    accessorFn: (row) =>
      `${row.user?.name || ''} ${row.user?.username || ''} ${row.user?.email || ''}`,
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

      const roleColors = {
        [UserRole.USER]:
          'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300',
        [UserRole.AGENT]:
          'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
        [UserRole.ADMIN]:
          'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
        [UserRole.SUPER_ADMIN]:
          'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
        [UserRole.MARKETER]:
          'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
        [UserRole.ACCOUNTANT]:
          'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
      };

      return (
        <div className='flex flex-col space-y-1'>
          <div className='flex items-center space-x-2'>
            <span className='font-medium'>{user.name || 'N/A'}</span>
            {user.role && (
              <Badge
                variant='outline'
                className={`text-xs ${roleColors[user.role as keyof typeof roleColors] || ''}`}
              >
                {user.role.toLowerCase()}
              </Badge>
            )}
          </div>
          <span className='text-muted-foreground text-sm'>
            @{user.username || 'N/A'}
          </span>
          <span className='text-muted-foreground text-xs'>
            {user.email || 'N/A'}
          </span>
        </div>
      );
    },
    enableColumnFilter: false
  },
  {
    id: 'agentInfo',
    accessorFn: (row) =>
      `${row.agent?.name || ''} ${row.agent?.username || ''} ${row.agent?.email || ''}`,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Agent' />
    ),
    cell: ({ row }) => {
      const agent = row.original.agent;
      if (!agent) {
        return <span className='text-muted-foreground text-sm'>—</span>;
      }
      return (
        <div className='flex flex-col space-y-1'>
          <span className='font-medium'>{agent.name || 'N/A'}</span>
          <span className='text-muted-foreground text-sm'>
            @{agent.username || 'N/A'}
          </span>
          <span className='text-muted-foreground text-xs'>
            {agent.email || 'N/A'}
          </span>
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
    cell: ({ row }) => {
      const deposit = row.original;
      const currency = deposit.user?.currency || 'BDT';
      const currencySymbol =
        currency === 'BDT' ? '৳' : currency === 'USD' ? '$' : '';

      return (
        <div className='flex flex-col space-y-1'>
          <span className='font-mono font-semibold'>
            {currencySymbol}
            {deposit.amount.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
          </span>
          <span className='text-muted-foreground text-xs'>{currency}</span>
        </div>
      );
    },
    meta: {
      label: 'Amount',
      placeholder: 'Search by amount...',
      variant: 'text',
      icon: DollarSign
    },
    enableColumnFilter: false,
    enableSorting: true
  },
  {
    id: 'status',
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
      options: Object.values(TransactionStatus).map((status) => ({
        label: getStatusConfig(status).label,
        value: status
      }))
    }
  },
  {
    id: 'paymentMethod',
    accessorFn: (row) => row.channel ?? '',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Payment Method' />
    ),
    cell: ({ row }) => {
      const method = row.original.channel;
      const Icon = getPaymentMethodIcon(method);

      if (!method) {
        return <span className='text-muted-foreground text-sm'>N/A</span>;
      }

      return (
        <div className='flex items-center space-x-2'>
          <Icon className='text-muted-foreground h-4 w-4' />
          <span className='text-sm capitalize'>
            {method.replace(/_/g, ' ')}
          </span>
        </div>
      );
    },
    enableColumnFilter: true,
    meta: {
      label: 'Payment Method',
      variant: 'multiSelect',
      options: Object.values(Channel).map((ch) => ({
        label: ch.replace(/_/g, ' '),
        value: ch
      }))
    }
  },
  {
    accessorKey: 'description',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Description' />
    ),
    cell: ({ row }) => {
      const description = row.original.description;
      if (!description) {
        return <span className='text-muted-foreground text-sm'>-</span>;
      }

      return (
        <div className='max-w-[200px]' title={description}>
          <span className='line-clamp-2 truncate text-sm text-ellipsis'>
            {description}
          </span>
        </div>
      );
    },
    enableColumnFilter: false
  },

  {
    id: 'createdAt',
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
      variant: 'dateRange',
      icon: Calendar
    },
    enableColumnFilter: true,
    enableSorting: true
  },

  {
    id: 'actions',
    cell: ({ row }) => <CellAction data={row.original} />
  }
];

// Enhanced filter component for advanced filtering
export function DepositFilters() {
  return (
    <div className='flex flex-wrap gap-2'>
      <Button variant='outline' size='sm'>
        <CheckCircle2 className='mr-2 h-4 w-4' />
        Completed
      </Button>
      <Button variant='outline' size='sm'>
        <Clock className='mr-2 h-4 w-4' />
        Pending
      </Button>
      <Button variant='outline' size='sm'>
        <XCircle className='mr-2 h-4 w-4' />
        Failed
      </Button>
      <Button variant='outline' size='sm'>
        <DollarSign className='mr-2 h-4 w-4' />
        High Value (1000)
      </Button>
    </div>
  );
}
