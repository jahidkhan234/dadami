'use client';
import { Badge } from '@/components/ui/badge';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { TopUpProof } from '@prisma/client';
import { ColumnDef } from '@tanstack/react-table';
import { CellAction } from './cell-action';

export interface TopUpRequestWithAgent extends TopUpProof {
  verifiedBy?: {
    id: string;
    name: string;
    username: string;
    email: string;
  } | null;
  agent?: {
    id: string;
    name: string;
    username: string;
    email: string;
  } | null;
  todayUSDToBDTRate: number;
}

export const columns: ColumnDef<TopUpRequestWithAgent>[] = [
  {
    id: 'search',
    accessorKey: 'agentUserId',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Agent' />
    ),
    cell: ({ row }) => (
      <div className='flex flex-col'>
        <span className='font-medium'>
          {row.original.agent?.username || 'Unknown'}
        </span>
        <span className='text-muted-foreground font-mono text-xs'>
          {row.original.agentUserId}
        </span>
      </div>
    ),
    enableColumnFilter: true,
    meta: {
      label: 'Agent ID',
      placeholder: 'Search by agent ID...',
      variant: 'text'
    }
  },
  {
    accessorKey: 'method',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Method' />
    ),
    cell: ({ row }) => {
      const method = row.original.method;

      return (
        <Badge
          variant='outline'
          className='border-yellow-300 bg-yellow-100 text-yellow-800'
        >
          {method}
        </Badge>
      );
    },
    enableColumnFilter: true
  },
  {
    accessorKey: 'amount',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Amount' />
    ),
    cell: ({ row }) => {
      const { amount, currency } = row.original;

      // Show both USD and BDT if currency is USD, otherwise just BDT
      let display = null;
      if (currency === 'USD') {
        // Since 'await' is not allowed in this context (not an async function),
        // you must fetch the exchange rate outside rendering, e.g., via a context/provider/hook.
        // For now, fall back to a hardcoded rate or pass it as a prop.
        // TODO: Refactor to get this value dynamically.
        const USD_TO_BDT_RATE = row.original.todayUSDToBDTRate;

        const amountInBDT = Number(amount) * USD_TO_BDT_RATE;
        display = (
          <div className='flex flex-col gap-[2px]'>
            <span className='font-mono font-medium text-[#177245]'>
              $
              {Number(amount).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}{' '}
              <span className='text-muted-foreground text-xs'>USD</span>
            </span>
            <span className='font-mono font-medium text-green-900 opacity-80'>
              ৳
              {amountInBDT.toLocaleString(undefined, {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
              })}{' '}
              <span className='text-muted-foreground text-xs'>BDT</span>
            </span>
          </div>
        );
      } else {
        display = (
          <span className='font-mono font-medium text-green-900'>
            ৳
            {Number(amount).toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}{' '}
            <span className='text-muted-foreground text-xs'>BDT</span>
          </span>
        );
      }

      return display;
    },
    enableColumnFilter: false
  },
  {
    accessorKey: 'reference',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Reference' />
    ),
    cell: ({ row }) => (
      <span className='font-mono text-sm'>{row.original.reference}</span>
    ),
    enableColumnFilter: true
  },
  {
    accessorKey: 'createdAt',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Requested At' />
    ),
    cell: ({ row }) => (
      <div className='flex flex-col'>
        <span className='text-sm'>
          {new Date(row.original.createdAt).toLocaleDateString()}
        </span>
        <span className='text-muted-foreground text-xs'>
          {new Date(row.original.createdAt).toLocaleTimeString()}
        </span>
      </div>
    ),
    enableColumnFilter: false
  },
  {
    accessorKey: 'status',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Status' />
    ),
    cell: ({ row }) => {
      const isVerified = row.original.verifiedAt;
      const isApproved = row.original.verifiedBy;

      if (!isVerified) {
        return (
          <Badge
            variant='outline'
            className='border-yellow-300 bg-yellow-100 text-yellow-800'
          >
            Pending
          </Badge>
        );
      }

      if (isApproved) {
        return (
          <Badge
            variant='outline'
            className='border-green-300 bg-green-100 text-green-800'
          >
            Approved
          </Badge>
        );
      } else {
        return (
          <Badge
            variant='outline'
            className='border-red-300 bg-red-100 text-red-800'
          >
            Rejected
          </Badge>
        );
      }
    },
    enableColumnFilter: true
  },
  {
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => <CellAction data={row.original} />,
    enableColumnFilter: false
  }
];
