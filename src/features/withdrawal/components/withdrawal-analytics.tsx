'use client';

import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { getWithdrawalAnalytics } from '@/lib/actions/withdrawal.actions';
import { formatCurrency } from '@/lib/utils';
import { Channel, WithdrawalStatus } from '@prisma/client';
import {
  IconAlertCircle,
  IconCheck,
  IconClock,
  IconRefresh,
  IconTrendingDown,
  IconTrendingUp,
  IconWallet,
  IconX
} from '@tabler/icons-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface AnalyticsData {
  summary: {
    totalWithdrawals: number;
    pendingWithdrawals: number;
    completedWithdrawals: number;
    failedWithdrawals: number;
    totalAmount: number;
    pendingAmount: number;
    completedAmount: number;
  };
  channelStats: Array<{
    channel: Channel;
    _count: { channel: number };
    _sum: { amount: number };
  }>;
  statusStats: Array<{
    status: WithdrawalStatus;
    _count: { status: number };
    _sum: { amount: number };
  }>;
}

export function WithdrawalAnalytics() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const result = await getWithdrawalAnalytics();
      if (result.success && result.data) {
        setAnalytics(result.data);
      } else {
        toast.error('Failed to load analytics');
      }
    } catch (error) {
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const getStatusIcon = (status: WithdrawalStatus) => {
    switch (status) {
      case 'COMPLETED':
        return <IconCheck className='h-4 w-4 text-green-600' />;
      case 'PENDING':
      case 'ASSIGNED':
      case 'PROCESSING':
        return <IconClock className='h-4 w-4 text-yellow-600' />;
      case 'FAILED':
      case 'CANCELLED':
        return <IconX className='h-4 w-4 text-red-600' />;
      case 'DISPUTED':
        return <IconAlertCircle className='h-4 w-4 text-orange-600' />;
      default:
        return <IconClock className='h-4 w-4 text-gray-600' />;
    }
  };

  const getChannelLabel = (channel: Channel) => {
    switch (channel) {
      case 'BKASH':
        return 'bKash';
      case 'NAGAD':
        return 'Nagad';
      case 'ROCKET':
        return 'Rocket';
      case 'UPAY':
        return 'Upay';
      case 'BANK':
        return 'Bank Transfer';
      case 'BINANCE':
        return 'Binance';
      case 'CASH':
        return 'Cash';
      case 'OTHER':
        return 'Other';
      default:
        return channel;
    }
  };

  const getStatusLabel = (status: WithdrawalStatus) => {
    switch (status) {
      case 'PENDING':
        return 'Pending';
      case 'ASSIGNED':
        return 'Assigned';
      case 'PROCESSING':
        return 'Processing';
      case 'COMPLETED':
        return 'Completed';
      case 'FAILED':
        return 'Failed';
      case 'CANCELLED':
        return 'Cancelled';
      case 'DISPUTED':
        return 'Disputed';
      case 'RESOLVED':
        return 'Resolved';
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4'>
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>Loading...</CardTitle>
              <IconRefresh className='text-muted-foreground h-4 w-4 animate-spin' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>---</div>
              <p className='text-muted-foreground text-xs'>---</p>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className='flex h-32 items-center justify-center'>
        <p className='text-muted-foreground'>Failed to load analytics</p>
      </div>
    );
  }

  const { summary, channelStats, statusStats } = analytics;

  return (
    <div className='space-y-6'>
      {/* Summary Cards */}
      <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4'>
        <Link href='/dashboard/withdrawals/list'>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Total Withdrawals
              </CardTitle>
              <IconWallet className='text-muted-foreground h-4 w-4' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>
                {summary.totalWithdrawals}
              </div>
              <p className='text-muted-foreground text-xs'>
                {formatCurrency(summary.totalAmount)} total amount
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href='/dashboard/withdrawals/list?status=PENDING'>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>Pending</CardTitle>
              <IconClock className='h-4 w-4 text-yellow-600' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold text-yellow-600'>
                {summary.pendingWithdrawals}
              </div>
              <p className='text-muted-foreground text-xs'>
                {formatCurrency(summary.pendingAmount)} pending amount
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href='/dashboard/withdrawals/list?status=COMPLETED'>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>Completed</CardTitle>
              <IconCheck className='h-4 w-4 text-green-600' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold text-green-600'>
                {summary.completedWithdrawals}
              </div>
              <p className='text-muted-foreground text-xs'>
                {formatCurrency(summary.completedAmount)} completed amount
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href='/dashboard/withdrawals/list?status=FAILED'>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>Failed</CardTitle>
              <IconX className='h-4 w-4 text-red-600' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold text-red-600'>
                {summary.failedWithdrawals}
              </div>
              <p className='text-muted-foreground text-xs'>
                {summary.totalWithdrawals > 0
                  ? `${((summary.failedWithdrawals / summary.totalWithdrawals) * 100).toFixed(1)}% failure rate`
                  : '0% failure rate'}
              </p>
            </CardContent>
          </Card>
        </Link>
      </div>

      <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
        {/* Channel Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center space-x-2'>
              <IconTrendingUp className='h-5 w-5' />
              <span>Channel Distribution</span>
            </CardTitle>
            <CardDescription>Withdrawals by payment channel</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='space-y-3'>
              {channelStats.map((stat) => (
                <div
                  key={stat.channel}
                  className='flex items-center justify-between'
                >
                  <div className='flex items-center space-x-2'>
                    <Badge variant='outline'>
                      {getChannelLabel(stat.channel)}
                    </Badge>
                    <span className='text-muted-foreground text-sm'>
                      {stat._count.channel} withdrawals
                    </span>
                  </div>
                  <div className='text-right'>
                    <div className='font-medium'>
                      {formatCurrency(stat._sum.amount || 0)}
                    </div>
                    <div className='text-muted-foreground text-xs'>
                      {summary.totalAmount > 0
                        ? `${(((stat._sum.amount || 0) / summary.totalAmount) * 100).toFixed(1)}%`
                        : '0%'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center space-x-2'>
              <IconTrendingDown className='h-5 w-5' />
              <span>Status Distribution</span>
            </CardTitle>
            <CardDescription>Withdrawals by current status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='space-y-3'>
              {statusStats.map((stat) => (
                <div
                  key={stat.status}
                  className='flex items-center justify-between'
                >
                  <div className='flex items-center space-x-2'>
                    {getStatusIcon(stat.status)}
                    <span className='text-sm font-medium'>
                      {getStatusLabel(stat.status)}
                    </span>
                    <span className='text-muted-foreground text-sm'>
                      ({stat._count.status})
                    </span>
                  </div>
                  <div className='text-right'>
                    <div className='font-medium'>
                      {formatCurrency(stat._sum.amount || 0)}
                    </div>
                    <div className='text-muted-foreground text-xs'>
                      {summary.totalAmount > 0
                        ? `${(((stat._sum.amount || 0) / summary.totalAmount) * 100).toFixed(1)}%`
                        : '0%'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center space-x-2'>
            <IconTrendingUp className='h-5 w-5' />
            <span>Performance Metrics</span>
          </CardTitle>
          <CardDescription>
            Key performance indicators for withdrawal processing
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
            <div className='rounded-lg bg-green-50 p-4 text-center'>
              <div className='text-2xl font-bold text-green-600'>
                {summary.totalWithdrawals > 0
                  ? `${((summary.completedWithdrawals / summary.totalWithdrawals) * 100).toFixed(1)}%`
                  : '0%'}
              </div>
              <div className='text-sm text-green-700'>Success Rate</div>
              <div className='text-xs text-green-600'>
                {summary.completedWithdrawals} of {summary.totalWithdrawals}{' '}
                completed
              </div>
            </div>

            <div className='rounded-lg bg-yellow-50 p-4 text-center'>
              <div className='text-2xl font-bold text-yellow-600'>
                {summary.totalWithdrawals > 0
                  ? `${((summary.pendingWithdrawals / summary.totalWithdrawals) * 100).toFixed(1)}%`
                  : '0%'}
              </div>
              <div className='text-sm text-yellow-700'>Pending Rate</div>
              <div className='text-xs text-yellow-600'>
                {summary.pendingWithdrawals} pending withdrawals
              </div>
            </div>

            <div className='rounded-lg bg-blue-50 p-4 text-center'>
              <div className='text-2xl font-bold text-blue-600'>
                {formatCurrency(summary.completedAmount)}
              </div>
              <div className='text-sm text-blue-700'>Total Processed</div>
              <div className='text-xs text-blue-600'>
                Successfully processed amount
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
