'use client';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { Channel, WithdrawalStatus } from '@prisma/client';
import { ColumnDef } from '@tanstack/react-table';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  User,
  XCircle
} from 'lucide-react';
import { WithdrawalWithDetails } from '../../types';
import { CellAction } from './cell-action';

export const columns: ColumnDef<WithdrawalWithDetails>[] = [
  {
    id: 'id',
    accessorKey: 'id',
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && 'indeterminate')
        }
        className='bg-primary/10 text-primary border-primary'
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label='Select all'
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label='Select row'
      />
    ),
    meta: {
      label: 'Assign RQ',
      variant: 'bulkSelectAction'
    },
    size: 30,
    enableSorting: true,
    enableColumnFilter: true
  },
  {
    id: 'user',
    accessorFn: (row) => row.user.name || row.user.username,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='User Details' />
    ),
    cell: ({ row }) => (
      <div className='flex flex-col'>
        <span className='font-medium'>
          {row.original.user.name || row.original.user.username}
        </span>
        <span className='text-muted-foreground text-sm'>
          {row.original.user.email}
        </span>
        <span className='text-muted-foreground text-xs'>
          {row.original.userAccountNumber}
        </span>
      </div>
    ),
    meta: {
      label: 'User',
      placeholder: 'Search user...',
      variant: 'text',
      icon: User
    },
    enableColumnFilter: true
  },
  {
    accessorKey: 'amount',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Amount' />
    ),
    cell: ({ cell }) => {
      const amount = cell.getValue<number>();
      return (
        <div className='flex items-center space-x-2'>
          <span className='font-mono text-sm font-medium'>
            ৳
            {amount.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
          </span>
        </div>
      );
    },
    meta: {
      label: 'Amount',
      placeholder: 'Search by amount...',
      variant: 'text',
      icon: DollarSign
    },
    enableColumnFilter: false
  },
  {
    id: 'payInfo',
    accessorFn: (row) => `${row.userAccountNumber} ${row.userAccountName}`,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Pay info' />
    ),
    cell: ({ row }) => {
      const withdrawal = row.original;
      const {
        channel,
        userAccountNumber,
        userAccountName,
        bankName,
        bankRoutingNumber,
        bankBranch,
        user
      } = withdrawal;

      const renderPayInfo = () => {
        switch (channel) {
          case Channel.BKASH:
          case Channel.NAGAD:
          case Channel.ROCKET:
          case Channel.UPAY:
          case Channel.OK_WALLET:
          case Channel.SURE_CASH:
            return (
              <div className='flex flex-col space-y-1'>
                <span className='text-sm font-medium'>@{user.username}</span>
                <span className='text-muted-foreground font-mono text-xs'>
                  {userAccountNumber}
                </span>
              </div>
            );

          case Channel.BANK:
            return (
              <div className='flex flex-col space-y-1'>
                <span className='text-sm font-medium'>{userAccountName}</span>
                <span className='text-muted-foreground text-xs'>
                  {bankName}
                </span>
                <span className='text-muted-foreground font-mono text-xs'>
                  {userAccountNumber}
                </span>
                {bankRoutingNumber && (
                  <span className='text-muted-foreground text-xs'>
                    Routing: {bankRoutingNumber}
                  </span>
                )}
                {bankBranch && (
                  <span className='text-muted-foreground text-xs'>
                    Branch: {bankBranch}
                  </span>
                )}
              </div>
            );

          case Channel.BINANCE:
          case Channel.CRYPTO:
            return (
              <div className='flex flex-col space-y-1'>
                <span className='text-sm font-medium'>{userAccountName}</span>
                <span className='text-muted-foreground font-mono text-xs break-all'>
                  {userAccountNumber}
                </span>
              </div>
            );

          default:
            return (
              <div className='flex flex-col space-y-1'>
                <span className='text-sm font-medium'>{userAccountName}</span>
                <span className='text-muted-foreground font-mono text-xs'>
                  {userAccountNumber}
                </span>
              </div>
            );
        }
      };

      return <div className='max-w-[200px]'>{renderPayInfo()}</div>;
    },
    meta: {
      label: 'Pay Info',
      placeholder: 'Search payment info...',
      variant: 'text'
    },
    enableColumnFilter: false
  },
  {
    id: 'channel',
    accessorKey: 'channel',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Channel' />
    ),
    cell: ({ cell }) => {
      const channel = cell.getValue<Channel>();
      const channelLabels = {
        [Channel.BKASH]: 'bKash',
        [Channel.NAGAD]: 'Nagad',
        [Channel.ROCKET]: 'Rocket',
        [Channel.UPAY]: 'Upay',
        [Channel.BANK]: 'Bank Transfer',
        [Channel.BINANCE]: 'Binance',
        [Channel.MANUAL]: 'Manual',
        [Channel.SYSTEM]: 'System',
        [Channel.OK_WALLET]: 'OK Wallet',
        [Channel.SURE_CASH]: 'Sure Cash',
        [Channel.CRYPTO]: 'Crypto'
      };

      return (
        <Badge variant='outline'>{channelLabels[channel] || channel}</Badge>
      );
    },
    enableColumnFilter: true,
    meta: {
      label: 'Channel',
      variant: 'multiSelect',
      options: Object.values(Channel).map((channel) => ({
        label:
          channel === Channel.BKASH
            ? 'bKash'
            : channel === Channel.NAGAD
              ? 'Nagad'
              : channel === Channel.ROCKET
                ? 'Rocket'
                : channel === Channel.UPAY
                  ? 'Upay'
                  : channel === Channel.BANK
                    ? 'Bank Transfer'
                    : channel === Channel.BINANCE
                      ? 'Binance'
                      : channel === Channel.MANUAL
                        ? 'Manual'
                        : channel === Channel.SYSTEM
                          ? 'System'
                          : channel === Channel.OK_WALLET
                            ? 'OK Wallet'
                            : channel === Channel.SURE_CASH
                              ? 'Sure Cash'
                              : channel === Channel.CRYPTO
                                ? 'Crypto'
                                : channel,
        value: channel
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
      const status = cell.getValue<WithdrawalStatus>();
      const statusConfig: Record<
        WithdrawalStatus,
        { color: string; icon: any; label: string }
      > = {
        [WithdrawalStatus.PENDING]: {
          color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
          icon: Clock,
          label: 'Pending'
        },
        [WithdrawalStatus.ASSIGNED]: {
          color: 'bg-blue-100 text-blue-800 border-blue-200',
          icon: User,
          label: 'Assigned'
        },
        [WithdrawalStatus.PROCESSING]: {
          color: 'bg-orange-100 text-orange-800 border-orange-200',
          icon: Clock,
          label: 'Processing'
        },
        [WithdrawalStatus.COMPLETED]: {
          color: 'bg-green-100 text-green-800 border-green-200',
          icon: CheckCircle2,
          label: 'Completed'
        },
        [WithdrawalStatus.FAILED]: {
          color: 'bg-red-100 text-red-800 border-red-200',
          icon: XCircle,
          label: 'Failed'
        },
        [WithdrawalStatus.CANCELLED]: {
          color: 'bg-gray-100 text-gray-800 border-gray-200',
          icon: XCircle,
          label: 'Cancelled'
        },
        [WithdrawalStatus.DISPUTED]: {
          color: 'bg-orange-100 text-orange-800 border-orange-200',
          icon: AlertCircle,
          label: 'Disputed'
        },
        [WithdrawalStatus.RESOLVED]: {
          color: 'bg-green-100 text-green-800 border-green-200',
          icon: CheckCircle2,
          label: 'Resolved'
        }
      };

      const config = statusConfig[status];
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
      options: Object.values(WithdrawalStatus).map((status) => ({
        label:
          status === WithdrawalStatus.PENDING
            ? 'Pending'
            : status === WithdrawalStatus.ASSIGNED
              ? 'Assigned'
              : status === WithdrawalStatus.PROCESSING
                ? 'Processing'
                : status === WithdrawalStatus.COMPLETED
                  ? 'Completed'
                  : status === WithdrawalStatus.FAILED
                    ? 'Failed'
                    : status === WithdrawalStatus.CANCELLED
                      ? 'Cancelled'
                      : status === WithdrawalStatus.DISPUTED
                        ? 'Disputed'
                        : status === WithdrawalStatus.RESOLVED
                          ? 'Resolved'
                          : status,
        value: status
      }))
    }
  },
  {
    id: 'assignedAgent',
    accessorKey: 'assignedAgent',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Assigned Agent' />
    ),
    cell: ({ row }) => {
      const agent = row.original.assignedAgent;
      const assignedBy = row.original.assignedByAdmin;

      if (!agent) {
        return <span className='text-muted-foreground'>Unassigned</span>;
      }

      return (
        <div className='flex flex-col'>
          <span className='font-medium'>{agent.name || agent.username}</span>
          {assignedBy && (
            <span className='text-muted-foreground text-xs'>
              by {assignedBy.name || assignedBy.username}
            </span>
          )}
        </div>
      );
    },
    enableColumnFilter: false
  },
  {
    id: 'createdAt',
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
      label: 'Date',
      variant: 'date',
      icon: Calendar
    },
    enableSorting: true,
    enableColumnFilter: true
  },
  {
    id: 'actions',
    cell: ({ row }) => <CellAction data={row.original} />
  }
];
