'use client';

import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/table/data-table';
import { useDataTable } from '@/hooks/use-data-table';
import { Channel, SmsLog, SmsLogStatus } from '@prisma/client';
import { ColumnDef } from '@tanstack/react-table';
import { formatDistanceToNow } from 'date-fns';
import { CheckCircle2, Clock, Loader2, XCircle } from 'lucide-react';

export type SmsLogClient = Omit<SmsLog, 'detectedAmount'> & {
  detectedAmount: number | null;
};

export function SmsLogsTable({ data }: { data: SmsLogClient[] }) {
  const columns: ColumnDef<SmsLogClient>[] = [
    {
      accessorKey: 'sender',
      header: 'Sender',
      cell: ({ row }) => (
        <div className='font-mono text-sm'>{row.original.sender}</div>
      )
    },
    {
      accessorKey: 'detectedMethod',
      header: 'Method',
      cell: ({ row }) => {
        const method = row.original.detectedMethod;
        if (!method)
          return <span className='text-muted-foreground text-xs'>—</span>;

        const config: Record<
          any,
          { label: string; img: string; color: string }
        > = {
          [Channel.BKASH]: {
            label: 'bKash',
            img: '/assets/bKash.png',
            color: 'bg-pink-100 text-pink-700 border-pink-300'
          },
          [Channel.NAGAD]: {
            label: 'Nagad',
            img: '/assets/nagad.png',
            color: 'bg-orange-100 text-orange-700 border-orange-300'
          },
          [Channel.ROCKET]: {
            label: 'Rocket',
            img: '/assets/rocket.png',
            color: 'bg-purple-100 text-purple-700 border-purple-300'
          },
          [Channel.UPAY]: {
            label: 'Upay',
            img: '/assets/upay.png',
            color: 'bg-green-100 text-green-700 border-green-300'
          },
          [Channel.BANK]: {
            label: 'Bank',
            img: '/assets/bank.png',
            color: 'bg-gray-100 text-gray-700 border-gray-300'
          }
        };

        const { label, img, color } = config[method] ?? config.BANK;

        return (
          <Badge
            variant='outline'
            className={`flex items-center gap-2 rounded-md border px-2.5 py-1 ${color}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={img}
              alt={label}
              className='h-4 w-4 rounded-sm object-contain'
            />
            <span className='text-xs font-medium'>{label}</span>
          </Badge>
        );
      }
    },
    {
      accessorKey: 'detectedAmount',
      header: 'Amount',
      cell: ({ row }) => (
        <div>
          {row.original.detectedAmount !== null ? (
            <span className='font-semibold'>
              {row.original.detectedAmount.toFixed(2)} BDT
            </span>
          ) : (
            <span className='text-muted-foreground'>-</span>
          )}
        </div>
      )
    },
    {
      accessorKey: 'detectedPayer',
      header: 'Payer',
      cell: ({ row }) => (
        <div className='font-mono text-sm'>
          {row.original.detectedPayer || (
            <span className='text-muted-foreground'>-</span>
          )}
        </div>
      )
    },
    {
      accessorKey: 'detectedTrx',
      header: 'TRX ID',
      cell: ({ row }) => (
        <div className='font-mono text-xs'>
          {row.original.detectedTrx || (
            <span className='text-muted-foreground'>-</span>
          )}
        </div>
      )
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.original.status as SmsLogStatus;

        const config: Record<
          SmsLogStatus,
          { label: string; icon: any; color: string }
        > = {
          PENDING: {
            label: 'Pending',
            icon: Loader2,
            color: 'text-yellow-500 border-yellow-500'
          },
          SUCCESS: {
            label: 'Success',
            icon: CheckCircle2,
            color: 'text-green-500 border-green-500'
          },
          FAILED: {
            label: 'Failed',
            icon: XCircle,
            color: 'text-red-500 border-red-500'
          },
          EXPIRED: {
            label: 'Expired',
            icon: Clock,
            color: 'text-gray-500 border-gray-500'
          }
        };

        const { label, icon: Icon, color } = config[status] ?? config.FAILED;

        return (
          <Badge
            variant='outline'
            className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium ${color}`}
          >
            <Icon className='h-3 w-3' />
            {label}
          </Badge>
        );
      }
    },
    {
      accessorKey: 'rawText',
      header: 'SMS Text',
      cell: ({ row }) => (
        <div className='text-muted-foreground max-w-xs truncate text-sm'>
          {row.original.rawText}
        </div>
      )
    },
    {
      accessorKey: 'receivedAt',
      header: 'Received',
      cell: ({ row }) => (
        <div className='text-muted-foreground text-sm'>
          {formatDistanceToNow(new Date(row.original.receivedAt), {
            addSuffix: true
          })}
        </div>
      )
    }
  ];

  const { table } = useDataTable({
    data,
    columns,
    pageCount: Math.ceil(data.length / 10)
  });

  return <DataTable table={table} />;
}
