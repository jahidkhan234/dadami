'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  IconChartBar,
  IconDownload,
  IconLoader2,
  IconEye,
  IconClick,
  IconLink,
  IconUsers,
  IconUserPlus,
  IconCash,
  IconWallet,
  IconPercentage,
  IconTrendingUp,
  IconTrendingDown,
  IconCalendar,
  IconRefresh
} from '@tabler/icons-react';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { getPartnerReports } from '@/lib/actions/partner.actions';
import { toast } from 'sonner';

interface ReportData {
  // Traffic
  views: number;
  clicks: number;
  directLinks: number;
  clicksViewsRatio: number;

  // Registrations
  registrations: number;
  totalRegistrations: number;
  registrationsClicksRatio: number;
  registrationsWithDeposits: number;
  depositRegistrationRatio: number;

  // Deposits
  totalNewDepositAmount: number;
  newDepositors: number;
  accountsWithDeposits: number;
  sumAllDeposits: number;
  numberOfDeposits: number;

  // Revenue & Players
  revenue: number;
  activePlayers: number;
  avgProfitPerPlayer: number;

  // Commission
  bonusAmount: number;
  rsCommission: number;
  cpaCommission: number;
  referralCommission: number;
  overallCommission: number;

  // Affiliate breakdown
  affiliatePerformance: Array<{
    name: string;
    referrals: number;
    registrationsWithDeposits: number;
    deposits: number;
    commission: number;
    revenue: number;
  }>;

  // Period
  period: string;
  startDate: string;
  endDate: string;
}

export default function PartnerReportsPage() {
  const { data: session } = useSession();
  const [selectedPeriod, setSelectedPeriod] = useState('this_month');
  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isManager = session?.user?.role === 'AFFILIATE_MANAGER';

  useEffect(() => {
    loadData();
  }, [selectedPeriod]);

  async function loadData() {
    try {
      setLoading(true);
      setError(null);
      const result = await getPartnerReports(selectedPeriod);
      if (result.success && result.data) {
        setReportData(result.data as ReportData);
      } else {
        setError(result.message || 'Failed to load reports');
      }
    } catch (error) {
      console.error('Failed to load reports:', error);
      setError('Failed to load reports');
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className='flex h-96 items-center justify-center'>
        <IconLoader2 className='h-8 w-8 animate-spin text-indigo-600' />
      </div>
    );
  }

  if (error || !reportData) {
    return (
      <div className='flex h-96 flex-col items-center justify-center gap-4'>
        <p className='text-slate-500'>
          {error || 'Failed to load report data'}
        </p>
        <Button onClick={loadData} variant='outline'>
          <IconRefresh className='mr-2 h-4 w-4' />
          Try Again
        </Button>
      </div>
    );
  }

  // Report rows data
  const reportRows = [
    {
      label: 'Views',
      value: reportData.views,
      icon: IconEye,
      category: 'traffic'
    },
    {
      label: 'Clicks',
      value: reportData.clicks,
      icon: IconClick,
      category: 'traffic'
    },
    {
      label: 'Direct links',
      value: reportData.directLinks,
      icon: IconLink,
      category: 'traffic'
    },
    {
      label: 'Clicks/Views',
      value: `${reportData.clicksViewsRatio}%`,
      icon: IconPercentage,
      category: 'traffic'
    },
    {
      label: 'Registrations',
      value: reportData.registrations,
      icon: IconUserPlus,
      category: 'registration',
      highlight: true
    },
    {
      label: 'Registrations/clicks ratio',
      value: `${reportData.registrationsClicksRatio}%`,
      icon: IconPercentage,
      category: 'registration'
    },
    {
      label: 'Registrations with deposits',
      value: reportData.registrationsWithDeposits,
      icon: IconUsers,
      category: 'registration',
      highlight: true
    },
    {
      label: 'Registrations with deposits/Registrations ratio',
      value: `${reportData.depositRegistrationRatio}%`,
      icon: IconPercentage,
      category: 'registration'
    },
    {
      label: 'Total new deposit amount',
      value: formatCurrency(reportData.totalNewDepositAmount),
      icon: IconCash,
      category: 'deposit',
      highlight: true
    },
    {
      label: 'New depositors',
      value: reportData.newDepositors,
      icon: IconUserPlus,
      category: 'deposit'
    },
    {
      label: 'Accounts with deposits',
      value: reportData.accountsWithDeposits,
      icon: IconUsers,
      category: 'deposit'
    },
    {
      label: 'Sum of all deposits',
      value: formatCurrency(reportData.sumAllDeposits),
      icon: IconWallet,
      category: 'deposit',
      highlight: true
    },
    {
      label: 'Revenue',
      value: formatCurrency(reportData.revenue),
      icon: reportData.revenue >= 0 ? IconTrendingUp : IconTrendingDown,
      category: 'revenue',
      highlight: true,
      color: reportData.revenue >= 0 ? 'text-emerald-600' : 'text-red-500'
    },
    {
      label: 'Number of deposits',
      value: reportData.numberOfDeposits,
      icon: IconChartBar,
      category: 'revenue'
    },
    {
      label: 'Active players',
      value: reportData.activePlayers,
      icon: IconUsers,
      category: 'revenue'
    },
    {
      label: 'Average profit per player',
      value: formatCurrency(reportData.avgProfitPerPlayer),
      icon: IconTrendingUp,
      category: 'revenue',
      color:
        reportData.avgProfitPerPlayer >= 0 ? 'text-emerald-600' : 'text-red-500'
    },
    {
      label: 'Bonus amount',
      value: formatCurrency(reportData.bonusAmount),
      icon: IconCash,
      category: 'commission',
      color: reportData.bonusAmount < 0 ? 'text-red-500' : undefined
    },
    {
      label: 'Total RS commission',
      value: formatCurrency(reportData.rsCommission),
      icon: IconCash,
      category: 'commission',
      highlight: true,
      color: reportData.rsCommission >= 0 ? 'text-emerald-600' : 'text-red-500'
    },
    {
      label: 'CPA',
      value: formatCurrency(reportData.cpaCommission),
      icon: IconCash,
      category: 'commission'
    },
    {
      label: 'Referral commission',
      value: formatCurrency(reportData.referralCommission),
      icon: IconCash,
      category: 'commission'
    },
    {
      label: 'Overall commission',
      value: formatCurrency(reportData.overallCommission),
      icon: IconWallet,
      category: 'commission',
      highlight: true,
      color:
        reportData.overallCommission >= 0 ? 'text-emerald-600' : 'text-red-500'
    }
  ];

  return (
    <div className='space-y-4'>
      {/* Header */}
      <div className='flex flex-col gap-2 md:flex-row md:items-center md:justify-between'>
        <div>
          <h1 className='text-lg font-bold text-slate-900'>Short Summary</h1>
          <p className='text-xs text-slate-500'>
            Performance analytics and statistics
          </p>
        </div>
        <div className='flex items-center gap-3'>
          <Button variant='outline' size='sm' onClick={loadData}>
            <IconRefresh className='mr-2 h-4 w-4' />
            Refresh
          </Button>
          <Button variant='outline' size='sm'>
            <IconDownload className='mr-2 h-4 w-4' />
            Export
          </Button>
        </div>
      </div>

      {/* Filters Card */}
      <Card className='border-slate-200'>
        <CardContent className='p-4'>
          <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
            <div>
              <label className='mb-1 block text-sm font-medium text-slate-700'>
                Currency
              </label>
              <Select defaultValue='USD'>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='USD'>USD</SelectItem>
                  <SelectItem value='EUR'>EUR</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className='mb-1 block text-sm font-medium text-slate-700'>
                Website
              </label>
              <Select defaultValue='all'>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>All</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className='mb-1 block text-sm font-medium text-slate-700'>
                Marketing tool ID
              </label>
              <input
                type='text'
                className='w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none'
                placeholder='Enter ID'
              />
            </div>
            <div>
              <label className='mb-1 block text-sm font-medium text-slate-700'>
                Time interval
              </label>
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='today'>Today</SelectItem>
                  <SelectItem value='this_week'>This Week</SelectItem>
                  <SelectItem value='this_month'>Current month</SelectItem>
                  <SelectItem value='last_month'>Last month</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Date Range Display */}
          <div className='mt-4 flex items-center gap-2 text-sm text-slate-600'>
            <IconCalendar className='h-4 w-4' />
            <span>{formatDate(reportData.startDate)}</span>
            <span>→</span>
            <span>{formatDate(reportData.endDate)}</span>
          </div>

          <Button className='mt-4 w-full bg-indigo-600 hover:bg-indigo-700'>
            GENERATE REPORT
          </Button>
        </CardContent>
      </Card>

      {/* Report Table */}
      <Card className='overflow-hidden border-slate-200'>
        <CardContent className='p-0'>
          <div className='divide-y divide-slate-100'>
            {reportRows.map((row, index) => {
              const Icon = row.icon;
              return (
                <div
                  key={index}
                  className={`flex items-center justify-between px-3 py-2 ${row.highlight ? 'bg-slate-50' : ''}`}
                >
                  <div className='flex items-center gap-2'>
                    <Icon className='h-3.5 w-3.5 text-slate-400' />
                    <span className='text-xs text-slate-700'>{row.label}</span>
                  </div>
                  <span
                    className={`text-xs font-medium ${row.color || 'text-slate-900'}`}
                  >
                    {row.value}
                  </span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Affiliate Performance - Only for Managers */}
      {isManager &&
        reportData.affiliatePerformance &&
        reportData.affiliatePerformance.length > 0 && (
          <Card className='border-slate-200'>
            <CardHeader className='py-3'>
              <CardTitle className='flex items-center gap-2 text-sm'>
                <IconUsers className='h-4 w-4 text-purple-500' />
                Affiliate Performance
              </CardTitle>
              <CardDescription className='text-xs'>
                Performance breakdown by affiliate
              </CardDescription>
            </CardHeader>
            <CardContent className='pt-0'>
              <div className='overflow-x-auto'>
                <table className='w-full'>
                  <thead>
                    <tr className='border-b border-slate-200 bg-slate-50'>
                      <th className='px-3 py-2 text-left text-[10px] font-medium text-slate-500 uppercase'>
                        Affiliate
                      </th>
                      <th className='px-3 py-2 text-right text-[10px] font-medium text-slate-500 uppercase'>
                        Registrations
                      </th>
                      <th className='px-3 py-2 text-right text-[10px] font-medium text-slate-500 uppercase'>
                        With Deposits
                      </th>
                      <th className='px-3 py-2 text-right text-[10px] font-medium text-slate-500 uppercase'>
                        Deposits
                      </th>
                      <th className='px-3 py-2 text-right text-[10px] font-medium text-slate-500 uppercase'>
                        Revenue
                      </th>
                      <th className='px-3 py-2 text-right text-[10px] font-medium text-slate-500 uppercase'>
                        Commission
                      </th>
                    </tr>
                  </thead>
                  <tbody className='divide-y divide-slate-100'>
                    {reportData.affiliatePerformance.map((affiliate, index) => (
                      <tr key={index} className='hover:bg-slate-50'>
                        <td className='px-3 py-2'>
                          <div className='flex items-center gap-2'>
                            <div className='flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100'>
                              <span className='text-[10px] font-medium text-indigo-700'>
                                {affiliate.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <span className='text-xs font-medium text-slate-900'>
                              {affiliate.name}
                            </span>
                          </div>
                        </td>
                        <td className='px-3 py-2 text-right text-xs text-slate-600'>
                          {affiliate.referrals}
                        </td>
                        <td className='px-3 py-2 text-right text-xs text-slate-600'>
                          {affiliate.registrationsWithDeposits}
                        </td>
                        <td className='px-3 py-2 text-right text-xs text-slate-900'>
                          {formatCurrency(affiliate.deposits)}
                        </td>
                        <td
                          className={`px-3 py-2 text-right text-xs font-medium ${affiliate.revenue >= 0 ? 'text-emerald-600' : 'text-red-500'}`}
                        >
                          {formatCurrency(affiliate.revenue)}
                        </td>
                        <td
                          className={`px-3 py-2 text-right text-xs font-medium ${affiliate.commission >= 0 ? 'text-emerald-600' : 'text-red-500'}`}
                        >
                          {formatCurrency(affiliate.commission)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

      {/* Summary Cards */}
      <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
        <Card className='border-l-4 border-l-blue-500'>
          <CardContent className='p-3'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-[10px] text-slate-500'>Registrations</p>
                <p className='text-lg font-bold text-slate-900'>
                  {reportData.registrations}
                </p>
              </div>
              <IconUserPlus className='h-6 w-6 text-blue-500' />
            </div>
          </CardContent>
        </Card>

        <Card className='border-l-4 border-l-emerald-500'>
          <CardContent className='p-3'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-[10px] text-slate-500'>Sum Deposits</p>
                <p className='text-lg font-bold text-slate-900'>
                  {formatCurrency(reportData.sumAllDeposits)}
                </p>
              </div>
              <IconCash className='h-6 w-6 text-emerald-500' />
            </div>
          </CardContent>
        </Card>

        <Card
          className={`border-l-4 ${reportData.revenue >= 0 ? 'border-l-amber-500' : 'border-l-red-500'}`}
        >
          <CardContent className='p-3'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-[10px] text-slate-500'>Revenue</p>
                <p
                  className={`text-lg font-bold ${reportData.revenue >= 0 ? 'text-slate-900' : 'text-red-500'}`}
                >
                  {formatCurrency(reportData.revenue)}
                </p>
              </div>
              {reportData.revenue >= 0 ? (
                <IconTrendingUp className='h-6 w-6 text-amber-500' />
              ) : (
                <IconTrendingDown className='h-6 w-6 text-red-500' />
              )}
            </div>
          </CardContent>
        </Card>

        <Card
          className={`border-l-4 ${reportData.overallCommission >= 0 ? 'border-l-purple-500' : 'border-l-red-500'}`}
        >
          <CardContent className='p-3'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-[10px] text-slate-500'>Commission</p>
                <p
                  className={`text-lg font-bold ${reportData.overallCommission >= 0 ? 'text-slate-900' : 'text-red-500'}`}
                >
                  {formatCurrency(reportData.overallCommission)}
                </p>
              </div>
              <IconWallet className='h-6 w-6 text-purple-500' />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
