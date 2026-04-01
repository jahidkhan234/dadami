'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getDepositAnalytics } from '@/lib/actions/deposit.actions';
import { TransactionStatus } from '@prisma/client';
import { format } from 'date-fns';
import { RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { DateRange } from 'react-day-picker';

interface AnalyticsData {
  totalStats: {
    totalAmount: number;
    averageAmount: number;
    totalCount: number;
    minAmount: number;
    maxAmount: number;
  };
  statusBreakdown: Array<{
    status: string;
    count: number;
    amount: number;
  }>;
  channelBreakdown: Array<{
    channel: string;
    count: number;
    amount: number;
  }>;
  dailyStats: Array<{
    date: string;
    success_count: number;
    success_amount: number;
    non_success_count: number;
    non_success_amount: number;
  }>;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

const statusColors = {
  [TransactionStatus.SUCCESS]: '#10B981',
  [TransactionStatus.PENDING]: '#F59E0B',
  [TransactionStatus.FAILED]: '#EF4444',
  [TransactionStatus.CANCELLED]: '#6B7280',
  [TransactionStatus.REVERSED]: '#3B82F6'
};

export default function DepositAnalytics() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState<DateRange | undefined>({
    from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
    to: new Date()
  });

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const result = await getDepositAnalytics({
        dateFrom: date?.from,
        dateTo: date?.to
      });

      if (result.success) {
        setAnalytics(result.analytics ?? null);
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [date]);

  const exportData = () => {
    if (!analytics) return;

    const exportData = {
      dateRange: {
        from: date?.from?.toISOString(),
        to: date?.to?.toISOString()
      },
      ...analytics,
      exportedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `deposit-analytics-${format(new Date(), 'yyyy-MM-dd')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className='space-y-6'>
        <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className='p-6'>
                <div className='animate-pulse'>
                  <div className='mb-2 h-4 rounded bg-gray-200'></div>
                  <div className='mb-2 h-8 rounded bg-gray-200'></div>
                  <div className='h-3 rounded bg-gray-200'></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className='py-8 text-center'>
        <p className='text-muted-foreground'>Failed to load analytics data</p>
        <Button onClick={fetchAnalytics} className='mt-4'>
          <RefreshCw className='mr-2 h-4 w-4' />
          Retry
        </Button>
      </div>
    );
  }

  const pieChartData = analytics.statusBreakdown.map((item, index) => ({
    name: item.status,
    value: item.count,
    amount: item.amount,
    color:
      statusColors[item.status as TransactionStatus] ||
      COLORS[index % COLORS.length]
  }));

  const dailyChartData = analytics.dailyStats.map((item) => ({
    date: format(new Date(item.date), 'MMM dd'),
    successCount: Number(item.success_count),
    successAmount: Number(item.success_amount),
    nonSuccessCount: Number(item.non_success_count),
    nonSuccessAmount: Number(item.non_success_amount)
  }));

  return (
    <div className='space-y-6'>
      {/* Controls */}

      {/* Status Breakdown Table */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed Status Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='overflow-x-auto'>
            <table className='w-full text-sm'>
              <thead>
                <tr className='border-b'>
                  <th className='py-2 text-left'>Status</th>
                  <th className='py-2 text-right'>Count</th>
                  <th className='py-2 text-right'>Total Amount</th>
                  <th className='py-2 text-right'>Percentage</th>
                </tr>
              </thead>
              <tbody>
                {analytics.statusBreakdown.map((item) => (
                  <tr key={item.status} className='border-b'>
                    <td className='py-2'>
                      <span className='flex items-center'>
                        <div
                          className='mr-2 h-3 w-3 rounded-full'
                          style={{
                            backgroundColor:
                              statusColors[item.status as TransactionStatus] ||
                              '#6B7280'
                          }}
                        ></div>
                        {item.status}
                      </span>
                    </td>
                    <td className='py-2 text-right'>{item.count}</td>
                    <td className='py-2 text-right'>
                      ৳{item.amount.toLocaleString()}
                    </td>
                    <td className='py-2 text-right'>
                      {(
                        (item.count / analytics.totalStats.totalCount) *
                        100
                      ).toFixed(1)}
                      %
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
