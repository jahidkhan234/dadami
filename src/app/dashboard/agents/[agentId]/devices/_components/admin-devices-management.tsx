'use client';

import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent
} from '@/components/ui/chart';
import {
  DeviceWithAccounts,
  getAgentDevicesForAdmin
} from '@/lib/actions/payout.actions';
import { formatTimeAgo } from '@/lib/format';
import {
  IconBolt,
  IconChevronDown,
  IconClock,
  IconCopy,
  IconDeviceMobile,
  IconGlobe,
  IconLoader2,
  IconMapPin,
  IconRefresh,
  IconWallet
} from '@tabler/icons-react';
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts';
import { format } from 'date-fns';
import { toast } from 'sonner';

const chartConfig = {
  active: { label: 'Active', color: 'hsl(142 70% 45%)' },
  inactive: { label: 'Inactive', color: 'hsl(0 72% 65%)' }
} satisfies ChartConfig;

interface AdminDevicesManagementProps {
  agentId: string;
  agentUserId: string;
  agentName: string;
  agentUsername: string;
  initialDevices: DeviceWithAccounts[];
}

export function AdminDevicesManagement({
  agentId,
  agentUserId,
  agentName,
  agentUsername,
  initialDevices
}: AdminDevicesManagementProps) {
  const [devices, setDevices] = useState<DeviceWithAccounts[]>(initialDevices);
  const [loading, setLoading] = useState(false);
  const [expandedDevices, setExpandedDevices] = useState<Set<string>>(
    new Set()
  );

  const fetchDevices = async () => {
    setLoading(true);
    try {
      const result = await getAgentDevicesForAdmin(agentId);
      if (result.success) {
        setDevices(result.devices || []);
      } else {
        toast.error(result.error || 'Failed to fetch devices');
      }
    } catch (error) {
      toast.error('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const stats = useMemo(() => {
    const totalDevices = devices.length;
    const activeDevices = devices.filter((d) => d.isActive).length;
    const totalAccounts = devices.reduce(
      (sum, device) => sum + device.payoutAccounts.length,
      0
    );
    const activeAccounts = devices.reduce(
      (sum, device) =>
        sum + device.payoutAccounts.filter((acc) => acc.isActive).length,
      0
    );
    const verifiedAccounts = devices.reduce(
      (sum, device) =>
        sum + device.payoutAccounts.filter((acc) => acc.isVerified).length,
      0
    );

    return {
      totalDevices,
      activeDevices,
      inactiveDevices: Math.max(totalDevices - activeDevices, 0),
      totalAccounts,
      activeAccounts,
      inactiveAccounts: Math.max(totalAccounts - activeAccounts, 0),
      verifiedAccounts
    };
  }, [devices]);

  const chartData = useMemo(
    () => [
      {
        label: 'Devices',
        active: stats.activeDevices,
        inactive: stats.inactiveDevices
      },
      {
        label: 'Numbers',
        active: stats.activeAccounts,
        inactive: stats.inactiveAccounts
      }
    ],
    [stats]
  );

  const toggleDeviceExpanded = (deviceId: string) => {
    setExpandedDevices((prev) => {
      const next = new Set(prev);
      if (next.has(deviceId)) {
        next.delete(deviceId);
      } else {
        next.add(deviceId);
      }
      return next;
    });
  };

  if (loading && devices.length === 0) {
    return (
      <div className='flex items-center justify-center py-12'>
        <IconLoader2 className='h-8 w-8 animate-spin text-gray-400' />
      </div>
    );
  }

  return (
    <div className='space-y-4'>
      <div className='bg-background rounded-lg border p-4 shadow-sm'>
        <div className='flex flex-col gap-1'>
          <p className='text-foreground text-sm font-semibold'>{agentName}</p>
          <p className='text-muted-foreground text-xs'>@{agentUsername}</p>
          <p className='text-muted-foreground text-xs'>
            User ID: {agentUserId}
          </p>
        </div>
      </div>

      <div className='grid gap-4 lg:grid-cols-4'>
        <InfoCard
          title='Total devices'
          primary={stats.totalDevices.toLocaleString()}
          helper={`${stats.activeDevices} active`}
        />
        <InfoCard
          title='Total numbers'
          primary={stats.totalAccounts.toLocaleString()}
          helper={`${stats.activeAccounts} active`}
        />
        <InfoCard
          title='Verified numbers'
          primary={stats.verifiedAccounts.toLocaleString()}
          helper='Awaiting verification for the rest'
        />
        <div className='bg-background rounded-lg border p-4 shadow-sm'>
          <div className='text-muted-foreground flex items-center justify-between text-sm font-medium'>
            <span>Dataset</span>
            <Button
              onClick={fetchDevices}
              disabled={loading}
              size='sm'
              variant='outline'
            >
              <IconRefresh
                className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`}
              />
              Refresh
            </Button>
          </div>
          <p className='text-muted-foreground mt-1 text-xs'>
            Pull fresh numbers before sharing with the agent.
          </p>
        </div>
      </div>

      <div className='bg-background rounded-lg border p-4 shadow-sm'>
        <div className='flex flex-col gap-1'>
          <p className='text-foreground text-sm font-semibold'>Agent health</p>
          <p className='text-muted-foreground text-xs'>
            How many devices and payout accounts are live vs inactive.
          </p>
        </div>
        <ChartContainer config={chartConfig} className='mt-4 h-[220px] w-full'>
          <BarChart data={chartData} stackOffset='expand'>
            <CartesianGrid vertical={false} strokeDasharray='3 3' />
            <XAxis
              dataKey='label'
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar
              dataKey='active'
              stackId='a'
              radius={[6, 6, 0, 0]}
              fill='var(--color-active)'
            />
            <Bar
              dataKey='inactive'
              stackId='a'
              radius={[6, 6, 0, 0]}
              fill='var(--color-inactive)'
            />
          </BarChart>
        </ChartContainer>
      </div>

      {devices.length > 0 ? (
        <div className='space-y-4'>
          {devices.map((device) => {
            const isExpanded = expandedDevices.has(device.id);
            const activeAccountsCount = device.payoutAccounts.filter(
              (acc) => acc.isActive
            ).length;
            const verifiedAccountsCount = device.payoutAccounts.filter(
              (acc) => acc.isVerified
            ).length;

            return (
              <div
                key={device.id}
                className='bg-background overflow-hidden rounded-lg border shadow-sm transition hover:shadow-md'
              >
                <button
                  type='button'
                  onClick={() => toggleDeviceExpanded(device.id)}
                  className='bg-muted/30 hover:bg-muted/50 flex w-full flex-col gap-4 border-b px-4 py-3 text-left transition sm:flex-row sm:items-center sm:justify-between'
                >
                  <div className='flex flex-1 items-start gap-4'>
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border ${
                        device.isActive
                          ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950'
                          : 'border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-950'
                      }`}
                    >
                      <IconDeviceMobile
                        className={`h-6 w-6 ${
                          device.isActive
                            ? 'text-green-600 dark:text-green-400'
                            : 'text-gray-400'
                        }`}
                      />
                    </div>
                    <div className='min-w-0 flex-1'>
                      <div className='flex flex-wrap items-center gap-2'>
                        <div>
                          <p className='text-sm font-semibold'>{device.name}</p>
                          <p className='text-muted-foreground text-xs'>
                            {device.email}
                          </p>
                        </div>
                        <Badge
                          variant={device.isActive ? 'default' : 'secondary'}
                          className='text-xs'
                        >
                          {device.isActive ? 'Active' : 'Pending'}
                        </Badge>
                        {device.isOnline && (
                          <Badge variant='outline' className='text-xs'>
                            <IconBolt className='mr-1 h-3 w-3' />
                            Online
                          </Badge>
                        )}
                      </div>
                      <div className='text-muted-foreground mt-2 flex flex-wrap items-center gap-3 text-xs'>
                        {device.lastSeen && (
                          <span className='flex items-center gap-1'>
                            <IconClock className='h-3 w-3' />
                            {formatTimeAgo(device.lastSeen, {
                              addSuffix: true
                            })}
                          </span>
                        )}
                        {device.deviceLocation && (
                          <span className='flex items-center gap-1'>
                            <IconMapPin className='h-3 w-3' />
                            {device.deviceLocation}
                          </span>
                        )}
                        {device.deviceIp && (
                          <span className='flex items-center gap-1'>
                            <IconGlobe className='h-3 w-3' />
                            {device.deviceIp}
                          </span>
                        )}
                        <span className='flex items-center gap-1'>
                          Linked numbers: {device.payoutAccounts.length} •{' '}
                          {activeAccountsCount} active / {verifiedAccountsCount}{' '}
                          verified
                        </span>
                      </div>
                    </div>
                  </div>
                  <IconChevronDown
                    className={`text-muted-foreground h-4 w-4 shrink-0 transition ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isExpanded && (
                  <div className='bg-background space-y-4 p-4'>
                    <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
                      <DetailField label='Registered'>
                        {format(new Date(device.registeredAt), 'MMM dd, yyyy')}
                      </DetailField>
                      <DetailField label='Last seen'>
                        {device.lastSeen
                          ? format(new Date(device.lastSeen), 'MMM dd, yyyy')
                          : 'Never'}
                      </DetailField>
                      <DetailField label='Total SMS'>
                        {device.totalSmsProcessed.toLocaleString()}
                      </DetailField>
                      <DetailField label='Activation key'>
                        {device.activationKey ? (
                          <span className='flex items-center gap-2 font-mono text-xs'>
                            {device.activationKey}
                            <button
                              className='text-muted-foreground hover:text-foreground'
                              onClick={() =>
                                navigator.clipboard
                                  .writeText(device.activationKey ?? '')
                                  .then(() =>
                                    toast.success('Activation key copied')
                                  )
                                  .catch(() =>
                                    toast.error('Failed to copy activation key')
                                  )
                              }
                            >
                              <IconCopy className='h-3 w-3' />
                            </button>
                          </span>
                        ) : (
                          'Not generated'
                        )}
                      </DetailField>
                    </div>

                    {device.payoutAccounts.length ? (
                      <div className='space-y-2'>
                        <p className='text-sm font-semibold'>
                          Payout accounts ({device.payoutAccounts.length})
                        </p>
                        <div className='grid gap-3 md:grid-cols-2'>
                          {device.payoutAccounts.map((account) => (
                            <div
                              key={account.id}
                              className='rounded-lg border p-3 text-xs'
                            >
                              <div className='flex flex-wrap items-center justify-between gap-2'>
                                <p className='text-foreground font-semibold'>
                                  {account.accountLabel ||
                                    `${account.provider} ${account.mobileBankingType}`}
                                </p>
                                <Badge
                                  variant={
                                    account.isActive ? 'default' : 'secondary'
                                  }
                                  className='text-[10px]'
                                >
                                  {account.isActive ? 'Active' : 'Inactive'}
                                </Badge>
                              </div>
                              <p className='text-muted-foreground mt-1'>
                                {account.accountName} •{' '}
                                {account.accountNumber.length > 10
                                  ? `${account.accountNumber.slice(0, 3)}${'•'.repeat(
                                      account.accountNumber.length - 6
                                    )}${account.accountNumber.slice(-3)}`
                                  : account.accountNumber}
                              </p>
                              <p className='text-muted-foreground mt-1'>
                                Status:{' '}
                                {account.isVerified
                                  ? 'Verified'
                                  : account.approvalStatus === 'APPROVED'
                                    ? 'Approved'
                                    : 'Pending'}
                              </p>
                              <p className='text-muted-foreground mt-1'>
                                Total payouts: {account.totalPayouts} • ৳
                                {account.totalAmountPaid.toLocaleString(
                                  undefined,
                                  {
                                    maximumFractionDigits: 0
                                  }
                                )}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className='text-muted-foreground rounded-lg border-2 border-dashed p-4 text-center text-sm'>
                        No payout accounts linked to this device.
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState />
      )}
    </div>
  );
}

function InfoCard({
  title,
  primary,
  helper
}: {
  title: string;
  primary: string;
  helper: string;
}) {
  return (
    <div className='bg-background rounded-lg border p-4 shadow-sm'>
      <p className='text-muted-foreground text-sm font-medium'>{title}</p>
      <p className='mt-2 text-3xl font-bold'>{primary}</p>
      <p className='text-muted-foreground mt-1 text-xs'>{helper}</p>
    </div>
  );
}

function DetailField({
  label,
  children
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className='text-muted-foreground text-xs uppercase'>{label}</p>
      <p className='text-sm font-medium'>{children}</p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className='bg-background rounded-lg border p-12 text-center shadow-sm'>
      <div className='bg-muted mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full'>
        <IconDeviceMobile className='text-muted-foreground h-8 w-8' />
      </div>
      <h3 className='text-xl font-semibold'>No devices found</h3>
      <p className='text-muted-foreground mt-2 text-sm'>
        Devices will appear here once this agent links their phones.
      </p>
    </div>
  );
}
