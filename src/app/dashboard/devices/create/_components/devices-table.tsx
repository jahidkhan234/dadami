'use client';

import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/table/data-table';
import { useDataTable } from '@/hooks/use-data-table';
import { ColumnDef } from '@tanstack/react-table';
import { formatDistanceToNow } from 'date-fns';
import { CheckCircle2, Clock, Copy, Wifi, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { CellAction } from './cell-action';
import { DeviceTableDevice } from './types';

interface DevicesTableProps {
  data: DeviceTableDevice[];
  adminId: string;
}

export function DevicesTable({ data, adminId }: DevicesTableProps) {
  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const columns: ColumnDef<DeviceTableDevice>[] = [
    {
      accessorKey: 'name',
      header: 'Device',
      cell: ({ row }) => (
        <div>
          <div className='font-medium'>{row.original.name}</div>
          <div className='text-muted-foreground flex items-center gap-2 text-xs'>
            {row.original.email}
            <button
              className='hover:text-primary h-4 w-4 border-none bg-transparent p-0 hover:bg-transparent'
              onClick={() => copyToClipboard(row.original.email, 'Email')}
            >
              <Copy className='h-3 w-3' />
            </button>
          </div>
        </div>
      )
    },
    {
      id: 'activationKey',
      header: 'Activation Key',
      cell: ({ row }) => (
        <div className='flex items-center gap-2'>
          <span className='text-muted-foreground font-mono text-xs'>
            {row.original.activationKey
              ? ` ${row.original.activationKey.slice(0, 6)}••••••••${row.original.activationKey.slice(-4)}`
              : 'Not Set'}
          </span>
          {!row.original.isOnline && row.original.activationKey && (
            <button
              className='hover:text-primary h-4 w-4 border-none bg-transparent p-0 hover:bg-transparent'
              onClick={() =>
                copyToClipboard(
                  row.original.activationKey || '',
                  'Activation Key'
                )
              }
            >
              <Copy className='h-3 w-3' />
            </button>
          )}
        </div>
      )
    },
    {
      accessorKey: 'deviceName',
      header: 'Device Model',
      cell: ({ row }) => (
        <div className='font-mono text-sm'>
          {row.original.deviceName || (
            <span className='text-muted-foreground'>N/A</span>
          )}
        </div>
      )
    },
    {
      accessorKey: 'isActive',
      header: 'Status',
      cell: ({ row }) => {
        const isActive = row.original.isActive;
        return isActive ? (
          <Badge variant='outline' className='border-green-500 text-green-500'>
            <CheckCircle2 className='mr-1 h-3 w-3' />
            Active
          </Badge>
        ) : (
          <Badge variant='outline' className='border-red-500 text-red-500'>
            <XCircle className='mr-1 h-3 w-3' />
            Inactive
          </Badge>
        );
      }
    },
    {
      accessorKey: 'isOnline',
      header: 'Connectivity',
      cell: ({ row }) => {
        const isOnline = row.original.isOnline;
        const lastSeen = row.original.lastSeen;

        // Check if online AND seen recently (e.g., within 5 minutes)
        // For now we trust the isOnline flag, but UI shows both
        return (
          <div className='flex flex-col gap-1'>
            {isOnline ? (
              <Badge
                variant='outline'
                className='w-fit border-emerald-500 text-emerald-500'
              >
                <Wifi className='mr-1 h-3 w-3' />
                Online
              </Badge>
            ) : (
              <Badge
                variant='outline'
                className='w-fit border-slate-400 text-slate-500'
              >
                Offline
              </Badge>
            )}

            {lastSeen && (
              <div className='text-muted-foreground flex items-center gap-1 text-xs'>
                <Clock className='h-3 w-3' />
                {formatDistanceToNow(new Date(lastSeen), { addSuffix: true })}
              </div>
            )}
          </div>
        );
      }
    },
    {
      accessorKey: 'payoutAccounts.length',
      header: 'Numbers',
      cell: ({ row }) => {
        return (
          <div className='text-muted-foreground text-sm'>
            {row.original.payoutAccounts.length}
          </div>
        );
      }
    },
    {
      accessorKey: 'lastSeen',
      header: 'Last Seen',
      cell: ({ row }) => {
        return (
          <div className='text-muted-foreground text-sm'>
            {row.original.lastSeen
              ? new Date(row.original.lastSeen).toLocaleDateString()
              : 'Never'}
          </div>
        );
      }
    },
    {
      accessorKey: 'totalSmsProcessed',
      header: 'SMS',
      cell: ({ row }) => {
        return (
          <div className='text-muted-foreground text-sm'>
            {row.original.totalSmsProcessed}
          </div>
        );
      }
    },
    {
      accessorKey: 'createdAt',
      header: 'Created',
      cell: ({ row }) => {
        return (
          <div className='text-muted-foreground text-sm'>
            {new Date(row.original.createdAt).toLocaleDateString()}
          </div>
        );
      }
    },
    {
      accessorKey: 'actions',
      header: 'Actions',
      cell: ({ row }) => <CellAction data={row.original} adminId={adminId} />
    }
  ];

  const { table } = useDataTable({
    data,
    columns,
    pageCount: Math.ceil(data.length / 10)
  });

  return <DataTable table={table} />;
}
