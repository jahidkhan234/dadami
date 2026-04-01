'use client';
import { Badge } from '@/components/ui/badge';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import {
  Transaction,
  TransactionStatus,
  TransactionType
} from '@prisma/client';
import { ColumnDef } from '@tanstack/react-table';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Info,
  Text,
  XCircle
} from 'lucide-react';
import { CellAction } from './cell-action';

// Helper function to get transaction type colors
const getTransactionTypeColor = (type: TransactionType) => {
  switch (type) {
    case 'DEPOSIT':
    case 'WIN':
    case 'JACKPOT':
    case 'AGENT_TOP_UP':
      return 'bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-300 dark:border-green-800';
    case 'WITHDRAWAL':
    case 'BET':
      return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-800';
    case 'REFUND':
    case 'ROLLBACK':
      return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800';
    case 'BONUS':
    case 'AGENT_COMMISSION':
      return 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950 dark:text-purple-300 dark:border-purple-800';
    case 'ADJUSTMENT':
    case 'AGENT_FUND_TRANSFER':
    case 'AGENT_PAYOUT':
      return 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950 dark:text-orange-300 dark:border-orange-800';
    case 'TIP':
    case 'FREESPIN':
      return 'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950 dark:text-pink-300 dark:border-pink-800';
    default:
      return 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-950 dark:text-gray-300 dark:border-gray-800';
  }
};

// Helper function to get amount color based on type
const getAmountColor = (type: TransactionType) => {
  switch (type) {
    case 'DEPOSIT':
    case 'WIN':
    case 'JACKPOT':
    case 'AGENT_TOP_UP':
      return 'text-green-600 dark:text-green-400 font-semibold';
    case 'WITHDRAWAL':
    case 'BET':
      return 'text-red-600 dark:text-red-400 font-semibold';
    default:
      return 'text-gray-900 dark:text-gray-100';
  }
};

// Helper function to get status colors
const getStatusConfig = (status: TransactionStatus) => {
  switch (status) {
    case 'SUCCESS':
      return {
        Icon: CheckCircle2,
        color:
          'bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-300 dark:border-green-800'
      };
    case 'FAILED':
    case 'CANCELLED':
      return {
        Icon: XCircle,
        color:
          'bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-800'
      };
    case 'PENDING':
      return {
        Icon: Info,
        color:
          'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950 dark:text-yellow-300 dark:border-yellow-800'
      };
    case 'REVERSED':
      return {
        Icon: ArrowDown,
        color:
          'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800'
      };
    default:
      return {
        Icon: Info,
        color:
          'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-950 dark:text-gray-300 dark:border-gray-800'
      };
  }
};

export const columns: ColumnDef<Transaction>[] = [
  {
    id: 'search',
    accessorKey: 'referenceId',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='TRX ID' />
    ),
    cell: ({ row }) => {
      const transaction = row.original;
      const trxId = transaction.referenceId || transaction.trxId;
      return (
        <div className='flex flex-col gap-0.5'>
          <span className='text-primary font-mono text-sm font-semibold'>
            TrxID:
            <span className='font-bold text-black'>{trxId || 'N/A'}</span>
          </span>
          <span className='text-muted-foreground text-xs'>
            sTRX: {transaction.trxId}
          </span>
        </div>
      );
    },
    meta: {
      label: 'TRX ID',
      placeholder: 'Search by TRX ID...',
      variant: 'text',
      icon: Text
    },
    enableColumnFilter: true
  },
  {
    accessorKey: 'amount',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Amount' />
    ),
    cell: ({ row, cell }) => {
      const amount = Number(cell.getValue());
      const type = row.original.type;
      const currency = row.original.currency;
      const colorClass = getAmountColor(type);
      const isPositive =
        type === 'DEPOSIT' ||
        type === 'WIN' ||
        type === 'JACKPOT' ||
        type === 'AGENT_TOP_UP' ||
        type === 'BONUS' ||
        type === 'REFUND';

      return (
        <div className='flex items-center gap-1.5'>
          {isPositive ? (
            <ArrowUp className='h-3.5 w-3.5 text-green-500' />
          ) : (
            <ArrowDown className='h-3.5 w-3.5 text-red-500' />
          )}
          <span className={colorClass}>
            {isPositive ? '+' : '-'}
            {Math.abs(amount).toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}{' '}
            {currency}
          </span>
        </div>
      );
    },

    enableColumnFilter: false
  },
  {
    id: 'type',
    accessorKey: 'type',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Type' />
    ),
    cell: ({ cell }) => {
      const type = cell.getValue<TransactionType>();
      const colorClass = getTransactionTypeColor(type);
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
      options: Object.values(TransactionType).map((type) => ({
        label: type.replace(/_/g, ' ').toLowerCase(),
        value: type
      }))
    }
  },
  {
    id: 'status',
    accessorKey: 'status',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Status' />
    ),
    cell: ({ cell }) => {
      const status = cell.getValue<TransactionStatus>();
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
      options: Object.values(TransactionStatus).map((status) => ({
        label: status.toLowerCase(),
        value: status
      }))
    }
  },
  {
    accessorKey: 'channel',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Payment Method' />
    ),
    cell: ({ cell }) => {
      const channel = cell.getValue<string>();
      return (
        <span className='block max-w-[200px] truncate text-sm'>{channel}</span>
      );
    },

    enableColumnFilter: false
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Date & Time' />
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
      label: 'Date',
      variant: 'date'
    }
  },
  {
    id: 'actions',
    cell: ({ row }) => <CellAction data={row.original} />
  }
];
