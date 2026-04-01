'use client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent
} from '@/components/ui/chart';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  IconArrowDown,
  IconArrowUp,
  IconReceipt,
  IconTrendingUp,
  IconWallet
} from '@tabler/icons-react';
import { DollarSign } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';

interface UserStatsCardsProps {
  stats: {
    totalAmount: number;
    totalTransactions: number;
  };
  typeBreakdown: Array<{
    type: string;
    count: number;
    totalAmount: number;
  }>;
  statusBreakdown: Array<{
    status: string;
    count: number;
    totalAmount: number;
  }>;
  currency?: string;
}

export const UserStatsCards: React.FC<UserStatsCardsProps> = ({
  stats,
  typeBreakdown,
  statusBreakdown,
  currency = 'BDT'
}) => {
  const getTransactionTypeIcon = (type: string) => {
    switch (type) {
      case 'DEPOSIT':
        return <IconArrowUp className='h-4 w-4 text-green-600' />;
      case 'WITHDRAWAL':
        return <IconArrowDown className='h-4 w-4 text-red-600' />;
      case 'BET':
        return <DollarSign className='h-4 w-4 text-blue-600' />;
      case 'WIN':
        return <IconTrendingUp className='h-4 w-4 text-green-600' />;
      case 'REFUND':
        return <IconReceipt className='h-4 w-4 text-yellow-600' />;
      case 'BONUS':
        return <IconWallet className='h-4 w-4 text-purple-600' />;
      default:
        return <IconReceipt className='h-4 w-4 text-gray-600' />;
    }
  };

  const getTransactionTypeColor = (type: string) => {
    switch (type) {
      case 'DEPOSIT':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'WITHDRAWAL':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'BET':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'WIN':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'REFUND':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'BONUS':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    if (status === 'SUCCESS') status = 'COMPLETED';
    if (status === 'REVERSED') status = 'CANCELLED';
    switch (status) {
      case 'COMPLETED':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'PENDING':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'FAILED':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'CANCELLED':
        return 'text-gray-600 bg-gray-50 border-gray-200';
      case 'PROCESSING':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const formatTransactionType = (type: string) => {
    return type.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  };

  const formatStatus = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
  };

  return (
    <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4'>
      {/* Total Transactions */}
      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>
            Total Transactions
          </CardTitle>
          <IconReceipt className='text-muted-foreground h-4 w-4' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{stats.totalTransactions}</div>
          <p className='text-muted-foreground text-xs'>All time transactions</p>
        </CardContent>
      </Card>

      {/* Total Amount */}
      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Total Volume</CardTitle>
          <DollarSign className='text-muted-foreground h-4 w-4' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>
            {stats.totalAmount.toFixed(2)} {currency}
          </div>
          <p className='text-muted-foreground text-xs'>All time volume</p>
        </CardContent>
      </Card>

      {/* Average Transaction */}
      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>
            Average Transaction
          </CardTitle>
          <IconTrendingUp className='text-muted-foreground h-4 w-4' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>
            {stats.totalTransactions > 0
              ? (stats.totalAmount / stats.totalTransactions).toFixed(2)
              : '0.00'}{' '}
            {currency}
          </div>
          <p className='text-muted-foreground text-xs'>Per transaction</p>
        </CardContent>
      </Card>

      {/* Transaction Success Rate */}
      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Success Rate</CardTitle>
          <IconTrendingUp className='text-muted-foreground h-4 w-4' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>
            {(() => {
              const completed = statusBreakdown.find(
                (s) => s.status === 'COMPLETED'
              );
              const total = statusBreakdown.reduce(
                (sum, s) => sum + s.count,
                0
              );
              return total > 0
                ? (((completed?.count || 0) / total) * 100).toFixed(1)
                : '0.0';
            })()}
            %
          </div>
          <p className='text-muted-foreground text-xs'>
            Completed transactions
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export const TransactionTypeBreakdown: React.FC<{
  typeBreakdown: Array<{
    type: string;
    count: number;
    totalAmount: number;
  }>;
  currency?: string;
}> = ({ typeBreakdown, currency = 'BDT' }) => {
  const getTransactionTypeIcon = (type: string) => {
    switch (type) {
      case 'DEPOSIT':
        return <IconArrowUp className='h-4 w-4 text-green-600' />;
      case 'WITHDRAWAL':
        return <IconArrowDown className='h-4 w-4 text-red-600' />;
      case 'BET':
        return <DollarSign className='h-4 w-4 text-blue-600' />;
      case 'WIN':
        return <IconTrendingUp className='h-4 w-4 text-green-600' />;
      case 'REFUND':
        return <IconReceipt className='h-4 w-4 text-yellow-600' />;
      case 'BONUS':
        return <IconWallet className='h-4 w-4 text-purple-600' />;
      default:
        return <IconReceipt className='h-4 w-4 text-gray-600' />;
    }
  };

  const formatTransactionType = (type: string) => {
    return type.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  };

  const pieData = typeBreakdown.map((item) => ({
    name: formatTransactionType(item.type),
    value: item.totalAmount
  }));

  const COLORS = [
    'hsl(var(--primary))',
    'hsl(var(--secondary))',
    '#22c55e',
    '#eab308',
    '#ec4899',
    '#6366f1'
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <IconReceipt className='h-5 w-5' />
          Transaction Types
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Pie chart */}
        {pieData.length > 0 && (
          <div className='mb-6 h-64'>
            <ChartContainer className='h-full' config={{}}>
              <ResponsiveContainer width='100%' height='100%'>
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Pie
                    data={pieData}
                    dataKey='value'
                    nameKey='name'
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                  >
                    {pieData.map((entry, index) => (
                      <Cell
                        key={`type-slice-${entry.name}-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        )}

        {/* List with percentages */}
        <ScrollArea className='h-[200px] space-y-1'>
          {typeBreakdown.length === 0 && (
            <div className='text-center'>
              <IconReceipt className='mx-auto mb-1 size-7 text-gray-400' />
              <h3 className='mb-2 text-lg font-medium text-gray-900'>
                No data available
              </h3>
              <p className='text-muted-foreground'>
                This user has no transaction type breakdown yet.
              </p>
            </div>
          )}
          {typeBreakdown.map((item) => (
            <div
              key={item.type}
              className='flex items-center justify-between rounded-lg border p-3'
            >
              <div className='flex items-center gap-3'>
                {getTransactionTypeIcon(item.type)}
                <div>
                  <p className='flex items-center gap-1 font-medium text-gray-900'>
                    <span>{formatTransactionType(item.type)}</span>
                  </p>
                  <p className='text-sm text-gray-500'>
                    {item.count} transactions
                  </p>
                </div>
              </div>
              <div className='text-right'>
                <p className='font-semibold text-gray-900'>
                  {item.totalAmount.toFixed(2)} {currency}
                </p>
                <p className='text-sm text-gray-500'>
                  {(
                    (item.totalAmount /
                      typeBreakdown.reduce(
                        (sum, t) => sum + t.totalAmount,
                        0
                      )) *
                    100
                  ).toFixed(1)}
                  % of total
                </p>
              </div>
            </div>
          ))}
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export const TransactionStatusBreakdown: React.FC<{
  statusBreakdown: Array<{
    status: string;
    count: number;
    totalAmount: number;
  }>;
  currency?: string;
}> = ({ statusBreakdown, currency = 'BDT' }) => {
  const getStatusColor = (status: string) => {
    if (status === 'SUCCESS') status = 'COMPLETED';
    if (status === 'REVERSED') status = 'CANCELLED';
    switch (status) {
      case 'COMPLETED':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'PENDING':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'FAILED':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'CANCELLED':
        return 'text-gray-600 bg-gray-50 border-gray-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const formatStatus = (status: string) => {
    if (status === 'SUCCESS') status = 'COMPLETED';
    if (status === 'REVERSED') status = 'CANCELLED';
    return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
  };

  const pieData = statusBreakdown.map((item) => ({
    name: formatStatus(item.status),
    value: item.totalAmount
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <IconTrendingUp className='h-5 w-5' />
          Transaction Status
        </CardTitle>
      </CardHeader>
      <CardContent>
        {statusBreakdown.length === 0 && (
          <div className='text-center'>
            <IconReceipt className='mx-auto mb-1 size-7 text-gray-400' />
            <h3 className='mb-2 text-lg font-medium text-gray-900'>
              No data available
            </h3>
            <p className='text-muted-foreground'>
              This user has no transaction status breakdown yet.
            </p>
          </div>
        )}

        {pieData.length > 0 && (
          <div className='mb-6 h-64'>
            <ChartContainer className='h-full' config={{}}>
              <ResponsiveContainer width='100%' height='100%'>
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Pie
                    data={pieData}
                    dataKey='value'
                    nameKey='name'
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                  >
                    {pieData.map((entry, index) => (
                      <Cell
                        key={`status-slice-${entry.name}-${index}`}
                        fill={
                          [
                            'hsl(var(--primary))',
                            '#22c55e',
                            '#eab308',
                            '#ef4444',
                            '#6366f1'
                          ][index % 5]
                        }
                      />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        )}

        <ScrollArea className='h-[200px] space-y-1'>
          {statusBreakdown.map((item) => (
            <div
              key={item.status}
              className='flex items-center justify-between rounded-lg border p-3'
            >
              <div className='flex items-center gap-3'>
                <div
                  className={`rounded-full border px-2 py-1 text-xs font-medium ${getStatusColor(item.status)}`}
                >
                  {formatStatus(item.status)}
                </div>
                <div>
                  <p className='font-medium text-gray-900'>
                    {item.count} transactions
                  </p>
                </div>
              </div>
              <div className='text-right'>
                <p className='font-semibold text-gray-900'>
                  {item.totalAmount.toFixed(2)} {currency}
                </p>
                <p className='text-sm text-gray-500'>
                  {(
                    (item.totalAmount /
                      statusBreakdown.reduce(
                        (sum, s) => sum + s.totalAmount,
                        0
                      )) *
                    100
                  ).toFixed(1)}
                  %
                </p>
              </div>
            </div>
          ))}
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
