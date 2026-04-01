'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ButtonGroup,
  ButtonGroupSeparator
} from '@/components/ui/button-group';
import {
  DeviceWithAccountsAndAgent,
  getAllDevicesAndNumbers
} from '@/lib/actions/payout.actions';
import {
  IconDeviceMobile,
  IconLoader2,
  IconRefresh,
  IconTrendingUp
} from '@tabler/icons-react';
import { format } from 'date-fns';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { toast } from 'sonner';

interface AllDevicesManagementProps {
  initialDevices: DeviceWithAccountsAndAgent[];
}

export function AllDevicesManagement({
  initialDevices
}: AllDevicesManagementProps) {
  const [devices, setDevices] =
    useState<DeviceWithAccountsAndAgent[]>(initialDevices);
  const [loading, setLoading] = useState(false);

  const fetchDevices = async () => {
    setLoading(true);
    try {
      const result = await getAllDevicesAndNumbers();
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

  const summary = useMemo(() => {
    const totalDevices = devices.length;
    const totalNumbers = devices.reduce(
      (sum, device) => sum + device.payoutAccounts.length,
      0
    );
    const activeNumbers = devices.reduce(
      (sum, device) =>
        sum + device.payoutAccounts.filter((acc) => acc.isActive).length,
      0
    );
    const verifiedNumbers = devices.reduce(
      (sum, device) =>
        sum + device.payoutAccounts.filter((acc) => acc.isVerified).length,
      0
    );

    return { totalDevices, totalNumbers, activeNumbers, verifiedNumbers };
  }, [devices]);

  const providerData = useMemo(() => {
    const totals = new Map<string, number>();
    devices.forEach((device) =>
      device.payoutAccounts.forEach((account) => {
        totals.set(account.provider, (totals.get(account.provider) || 0) + 1);
      })
    );
    return Array.from(totals.entries()).map(([provider, count]) => ({
      provider,
      count
    }));
  }, [devices]);

  const trendData = useMemo(() => {
    const buckets = new Map<
      string,
      { label: string; date: Date; devices: number; numbers: number }
    >();
    devices.forEach((device) => {
      const bucketDate = new Date(device.registeredAt);
      const key = bucketDate.toISOString().slice(0, 10);
      const bucket = buckets.get(key) || {
        label: format(bucketDate, 'MMM dd'),
        date: new Date(bucketDate),
        devices: 0,
        numbers: 0
      };
      bucket.devices += 1;
      bucket.numbers += device.payoutAccounts.length;
      buckets.set(key, bucket);
    });

    return Array.from(buckets.values())
      .sort((a, b) => a.date.getTime() - b.date.getTime())
      .slice(-12);
  }, [devices]);

  const colors = ['#6366F1', '#F97316', '#10B981', '#F43F5E', '#06B6D4'];

  if (loading && devices.length === 0) {
    return (
      <div className='flex items-center justify-center py-12'>
        <IconLoader2 className='h-8 w-8 animate-spin text-gray-400' />
      </div>
    );
  }

  return (
    <div className='w-full space-y-4'>
      <header className='flex flex-wrap items-center justify-between gap-3'>
        <div>
          <p className='text-foreground text-sm font-semibold'>All devices</p>
          <p className='text-muted-foreground text-xs'>
            {summary.totalDevices} devices • {summary.totalNumbers} payout
            numbers ({summary.verifiedNumbers} verified)
          </p>
        </div>
        <div>
          <ButtonGroup>
            <ButtonGroup className='hidden sm:flex'>
              <Button size='sm' variant='outline' aria-label='Go Back'>
                Numbers Management
              </Button>
            </ButtonGroup>
            <ButtonGroup>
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
              <ButtonGroupSeparator />
              <Button variant='outline' size='sm'>
                <Link href='/dashboard/devices/create'>Create device</Link>
              </Button>
            </ButtonGroup>
          </ButtonGroup>
        </div>
      </header>

      <section className='grid gap-4 md:grid-cols-6'>
        <div className='bg-background rounded-xl border p-4 shadow-sm md:col-span-4'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-muted-foreground text-xs font-semibold uppercase'>
                Total numbers overview
              </p>
              <p className='text-foreground text-sm font-semibold'>
                {summary.totalNumbers.toLocaleString()} numbers linked
              </p>
            </div>
            <span className='inline-flex items-center gap-1 text-xs font-medium text-emerald-600'>
              <IconTrendingUp className='h-4 w-4' />
              +12% vs last week
            </span>
          </div>

          {trendData.length === 0 ? (
            <p className='text-muted-foreground mt-6 text-sm'>
              Link devices to build a trend.
            </p>
          ) : (
            <div className='mt-4 h-56'>
              <ResponsiveContainer>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray='3 3' vertical={false} />
                  <XAxis
                    dataKey='label'
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    formatter={(value: number) => [
                      `${value} numbers`,
                      'Linked'
                    ]}
                  />
                  <Line
                    type='monotone'
                    dataKey='numbers'
                    stroke='#6366F1'
                    strokeWidth={2}
                    dot={{ r: 2 }}
                    activeDot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className='bg-background rounded-xl border p-4 shadow-sm md:col-span-2'>
          <div className='flex flex-col gap-1'>
            <p className='text-foreground text-sm font-semibold'>
              Numbers by provider
            </p>
            <p className='text-muted-foreground text-xs'>
              Distribution of all payout accounts
            </p>
          </div>
          {providerData.length === 0 ? (
            <p className='text-muted-foreground mt-6 text-sm'>
              No payout accounts have been linked yet.
            </p>
          ) : (
            <div className='flex flex-col gap-4 pt-4'>
              <div className='h-52'>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={providerData}
                      dataKey='count'
                      nameKey='provider'
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={4}
                    >
                      {providerData.map((entry, index) => (
                        <Cell
                          key={entry.provider}
                          fill={colors[index % colors.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => [`${value} numbers`, '']}
                      labelFormatter={(label) => label}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className='text-muted-foreground space-y-2 text-xs'>
                {providerData.map((entry, index) => (
                  <div
                    key={entry.provider}
                    className='flex items-center justify-between gap-4'
                  >
                    <div className='flex items-center gap-2'>
                      <span
                        className='h-2.5 w-2.5 rounded-full'
                        style={{ background: colors[index % colors.length] }}
                      />
                      <span className='text-foreground font-medium'>
                        {entry.provider}
                      </span>
                    </div>
                    <span>{entry.count} numbers</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {devices.length > 0 ? (
        <section className='space-y-2'>
          <div className='flex items-center justify-between'>
            <p className='text-foreground text-sm font-semibold'>
              Latest devices
            </p>
            <span className='text-muted-foreground text-xs'>
              Showing {Math.min(devices.length, 8)} of {devices.length}
            </span>
          </div>
          <div className='flex flex-wrap gap-3 pb-2'>
            {devices.slice(0, 8).map((device) => (
              <div
                key={device.id}
                className='min-w-[240px] rounded-xl border bg-white p-4 shadow-sm dark:bg-slate-900'
              >
                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-2'>
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                        device.isActive
                          ? 'bg-emerald-500/10'
                          : 'bg-amber-500/10'
                      }`}
                    >
                      <IconDeviceMobile
                        className={`h-4 w-4 ${
                          device.isActive
                            ? 'text-emerald-600'
                            : 'text-amber-600'
                        }`}
                      />
                    </div>
                    <div>
                      <p className='text-foreground text-sm font-semibold'>
                        {device.name}
                      </p>
                      <p className='text-muted-foreground text-[11px]'>
                        {format(new Date(device.registeredAt), 'MMM dd')}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={device.isActive ? 'default' : 'secondary'}
                    className='text-[10px]'
                  >
                    {device.isActive ? 'Active' : 'Pending'}
                  </Badge>
                </div>
                <div className='text-muted-foreground mt-3 space-y-1 text-xs'>
                  <p>{device.email}</p>
                  <p>
                    {device.payoutAccounts.length} numbers •{' '}
                    {
                      device.payoutAccounts.filter(
                        (acc) => acc.isActive && acc.isVerified
                      ).length
                    }{' '}
                    live
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <EmptyState />
      )}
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
        Devices will appear here once agents link their phones.
      </p>
    </div>
  );
}
