'use client';
import { Badge } from '@/components/ui/badge';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { KycStatus } from '@prisma/client';
import { ColumnDef } from '@tanstack/react-table';
import { CheckCircle2, DollarSign, User, XCircle } from 'lucide-react';
import { CellAction } from './cell-action';

export interface AgentWithProfile {
  id: string;
  name: string;
  username: string;
  email: string;
  phone?: string;
  currency?: string;
  isActive: boolean;
  agentProfile?: {
    id: string;
    depositBps: number;
    withdrawalBps: number;
    kycStatus: KycStatus;
    isActive: boolean;
    fullName?: string;
    dateOfBirth?: string;
    nidNumber?: string;
    nidFrontImage?: string;
    nidBackImage?: string;
    selfieImage?: string;
    city?: string;
    address?: string;
    country?: string;
    telegram?: string;
    whatsapp?: string;
    updatedAt: string;
    createdAt: string;
    agentWallet: {
      principalBalance: number;
      commissionBalance: number;
      currency: string;
      status: string;
      totalEarned: number;
      totalPaidOut: number;
      lastActivity?: Date;
    } | null;
    agentDevices: {
      id: string;
      name: string;
      email: string;
      deviceName: string | null;
      deviceModel: string | null;
      deviceIp: string | null;
      deviceLocation: string | null;
      isActive: boolean;
      isOnline: boolean;
      totalSmsProcessed: number;
      payoutAccounts: {
        id: string;
        accountLabel: string | null;
        provider: string;
        approvalStatus: string;
        accountNumber: string;
        accountName: string;
        mobileBankingType: string;
        isActive: boolean;
        isVerified: boolean;
        requiresDevice: boolean;
      }[];
    }[];
  } | null;
}

export const columns: ColumnDef<AgentWithProfile>[] = [
  {
    id: 'username',
    accessorFn: (row) => row.username,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Agent Details' />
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
      placeholder: 'Search agent...',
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
    accessorKey: 'wallet.balance',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Agent Balance' />
    ),
    cell: ({ row }) => {
      const wallet = row.original.agentProfile?.agentWallet;
      const currency = row.original.currency || 'BDT';

      if (!wallet) {
        return <span className='text-muted-foreground'>No wallet</span>;
      }

      const statusColors: Record<string, string> = {
        ACTIVE: 'bg-green-100 text-green-700 ',
        FROZEN: 'bg-amber-100 text-amber-700 ',
        CLOSED: 'bg-red-100 text-red-700 '
      };

      return (
        <div
          className={`flex flex-col px-1 ${statusColors[wallet.status]} rounded-xs`}
        >
          <div className='flex items-center space-x-2'>
            <span className='font-mono text-sm'>
              {currency === 'BDT' ? '৳' : currency === 'USD' ? '$' : ''}
              {wallet.principalBalance.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </span>
            {wallet.principalBalance > 0 && (
              <span className='text-xs'>{currency}</span>
            )}
          </div>
          <span className='text-muted-foreground text-xs'>{wallet.status}</span>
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
    accessorKey: 'agentProfile.depositBps',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Deposit Bps' />
    ),
    cell: ({ row }) => {
      const profile = row.original.agentProfile;
      if (!profile) return <span className='text-muted-foreground'>N/A</span>;

      const commission = profile.depositBps / 100; // Convert basis points to percentage
      return (
        <Badge variant='outline' className='text-xs'>
          {commission}%
        </Badge>
      );
    },
    enableColumnFilter: false
  },
  {
    accessorKey: 'agentProfile.withdrawalBps',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Withdrawal Bps' />
    ),
    cell: ({ row }) => {
      const profile = row.original.agentProfile;
      if (!profile) return <span className='text-muted-foreground'>N/A</span>;

      const commission = profile.withdrawalBps / 100; // Convert basis points to percentage
      return (
        <Badge variant='outline' className='text-xs'>
          {commission}%
        </Badge>
      );
    },
    enableColumnFilter: false
  },
  {
    id: 'agentDevices',
    accessorFn: (row) => row.agentProfile?.agentDevices || [],
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Devices & Numbers' />
    ),
    cell: ({ row }) => {
      const devices = row.original.agentProfile?.agentDevices || [];
      if (!devices || devices.length === 0) {
        return (
          <div className='flex flex-col gap-1'>
            <span className='text-muted-foreground text-xs'>No devices</span>
          </div>
        );
      }

      const activeDevices = devices.filter((d) => d?.isActive);
      const totalAccounts = devices.reduce(
        (sum, device) => sum + (device.payoutAccounts?.length || 0),
        0
      );
      const activeAccounts = devices.reduce(
        (sum, device) =>
          sum +
          (device.payoutAccounts?.filter(
            (acc) => acc?.isActive && acc?.isVerified
          ).length || 0),
        0
      );

      return (
        <div className='flex flex-col gap-1'>
          <div className='flex items-center gap-2'>
            <span className='text-xs font-medium'>
              {activeDevices.length}/{devices.length} Devices
            </span>
            <Badge
              variant='outline'
              className={`text-xs ${
                activeDevices.length > 0
                  ? 'border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-950 dark:text-green-400'
                  : 'border-gray-200 bg-gray-50 text-gray-700 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-400'
              }`}
            >
              {activeDevices.length > 0 ? 'Active' : 'Inactive'}
            </Badge>
          </div>
          <div className='flex items-center gap-2'>
            <span className='text-xs font-medium'>
              {activeAccounts}/{totalAccounts} Numbers
            </span>
            <Badge
              variant='outline'
              className={`text-xs ${
                activeAccounts > 0
                  ? 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-400'
                  : 'border-gray-200 bg-gray-50 text-gray-700 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-400'
              }`}
            >
              {activeAccounts > 0 ? 'Active' : 'None'}
            </Badge>
          </div>
        </div>
      );
    },
    enableColumnFilter: false
  },
  {
    accessorKey: 'agentProfile.kycStatus',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='KYC Status' />
    ),
    cell: ({ row }) => {
      const status =
        row.original.agentProfile?.kycStatus || KycStatus.NOT_STARTED;
      const statusColors = {
        [KycStatus.PENDING]:
          'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300 border-yellow-300',
        [KycStatus.APPROVED]:
          'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300 border-green-300',
        [KycStatus.REJECTED]:
          'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300 border-red-300',
        [KycStatus.EXPIRED]:
          'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300 border-gray-300',
        [KycStatus.NOT_STARTED]:
          'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300 border-blue-300'
      };

      const statusIcons = {
        [KycStatus.PENDING]: '⏳',
        [KycStatus.APPROVED]: '✅',
        [KycStatus.REJECTED]: '❌',
        [KycStatus.EXPIRED]: '⏰',
        [KycStatus.NOT_STARTED]: '🆕'
      };

      return (
        <Badge
          variant='outline'
          className={`capitalize ${statusColors[status]}`}
        >
          <span className='mr-1'>{statusIcons[status!]}</span>
          {status?.toLowerCase()}
        </Badge>
      );
    },
    enableColumnFilter: true,
    meta: {
      label: 'KYC Status',
      variant: 'multiSelect',
      options: [
        KycStatus.PENDING,
        KycStatus.APPROVED,
        KycStatus.REJECTED,
        KycStatus.EXPIRED
      ].map((status) => ({
        label: status.toLowerCase(),
        value: status
      }))
    }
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
