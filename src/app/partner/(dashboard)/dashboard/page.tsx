'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { getPartnerDashboardStats } from '@/lib/actions/partner.actions';
import { copyToClipboard } from '@/lib/copy';
import {
  IconArrowRight,
  IconCheck,
  IconClick,
  IconCopy,
  IconLoader2,
  IconRefresh,
  IconTrendingDown,
  IconTrendingUp,
  IconUserPlus,
  IconUsers,
  IconWallet
} from '@tabler/icons-react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface DashboardStats {
  promoCode: string;
  affiliateType: string;
  isManager: boolean;
  affiliatesCount: number;
  totalReferrals: number;
  todayReferrals: number;
  weekReferrals: number;
  monthReferrals: number;
  activeReferrals: number;
  totalClicks: number;
  todayClicks: number;
  weekClicks: number;
  monthClicks: number;
  convertedClicks: number;
  conversionRate: number;
  walletBalance: number;
  totalEarned: number;
  totalWithdrawn: number;
  totalCommission: number;
  todayCommission: number;
  weekCommission: number;
  monthlyCommission: number;
  totalNetLoss: number;
  todayNetLoss: number;
  weekNetLoss: number;
  monthNetLoss: number;
  userDeposits: number;
  userWithdrawals: number;
  netUserLoss: number;
  depositCount: number;
  withdrawalCount: number;
}

const fmt = (v: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2
  }).format(v);

type Period = 'today' | 'week' | 'month' | 'all';

export default function PartnerDashboardPage() {
  const { data: session } = useSession();
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [period, setPeriod] = useState<Period>('month');
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData(showRefresh = false) {
    if (showRefresh) setRefreshing(true);
    try {
      const result = await getPartnerDashboardStats();
      if (result.success && result.data)
        setStats(result.data as DashboardStats);
    } catch {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  const promoCode = stats?.promoCode || '';
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const referralLink = `${baseUrl}/ref/${promoCode}`;

  const copy = async (
    text: string,
    setter: (v: boolean) => void,
    msg: string
  ) => {
    await copyToClipboard(text);
    setter(true);
    toast.success(msg);
    setTimeout(() => setter(false), 2000);
  };

  if (loading) {
    return (
      <div className='flex h-96 items-center justify-center'>
        <IconLoader2 className='h-8 w-8 animate-spin text-indigo-600' />
      </div>
    );
  }

  const s = stats;
  const periodStats = {
    referrals:
      period === 'today'
        ? s?.todayReferrals
        : period === 'week'
          ? s?.weekReferrals
          : period === 'month'
            ? s?.monthReferrals
            : s?.totalReferrals,
    clicks:
      period === 'today'
        ? s?.todayClicks
        : period === 'week'
          ? s?.weekClicks
          : period === 'month'
            ? s?.monthClicks
            : s?.totalClicks,
    commission:
      period === 'today'
        ? s?.todayCommission
        : period === 'week'
          ? s?.weekCommission
          : period === 'month'
            ? s?.monthlyCommission
            : s?.totalCommission,
    netLoss:
      period === 'today'
        ? s?.todayNetLoss
        : period === 'week'
          ? s?.weekNetLoss
          : period === 'month'
            ? s?.monthNetLoss
            : s?.totalNetLoss
  };

  const tabs: Array<{ value: Period; label: string }> = [
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
    { value: 'all', label: 'All Time' }
  ];

  const isManager = s?.isManager ?? false;

  return (
    <div className='space-y-4'>
      {/* ── Top Header Bar ─────────────────────────────────────── */}
      <div className='flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3'>
        <div className='flex items-center gap-1.5 rounded-md bg-amber-50 px-3 py-1.5'>
          <span className='text-xs text-amber-600'>Pending Commission</span>
          <span className='text-sm font-bold text-amber-700'>
            {fmt(s?.walletBalance ?? 0)}
          </span>
        </div>
        <div className='flex items-center gap-1.5 rounded-md bg-blue-50 px-3 py-1.5'>
          <span className='text-xs text-blue-600'>CPA</span>
          <span className='text-sm font-bold text-blue-700'>{fmt(0)}</span>
        </div>
        <div className='flex items-center gap-1.5 rounded-md bg-emerald-50 px-3 py-1.5'>
          <span className='text-xs text-emerald-600'>Balance</span>
          <span className='text-sm font-bold text-emerald-700'>
            {fmt(s?.walletBalance ?? 0)}
          </span>
        </div>
        <div className='ml-auto flex items-center gap-2'>
          <Button
            variant='ghost'
            size='sm'
            onClick={() => loadData(true)}
            disabled={refreshing}
          >
            <IconRefresh
              className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
            />
          </Button>
          <Badge variant='outline' className='text-xs'>
            {isManager ? 'MANAGER' : 'AFFILIATE'}
          </Badge>
          <Badge variant='secondary' className='font-mono text-xs'>
            {promoCode}
          </Badge>
        </div>
      </div>

      {/* ── Period Tabs ─────────────────────────────────────────── */}
      <div className='flex w-fit gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1'>
        {tabs.map((t) => (
          <button
            key={t.value}
            onClick={() => setPeriod(t.value)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              period === t.value
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Stats Row ──────────────────────────────────────────── */}
      <div className='grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6'>
        {[
          {
            label: 'New Registered',
            value: (periodStats.referrals ?? 0).toString(),
            sub: `All: ${s?.totalReferrals ?? 0}`,
            icon: IconUserPlus,
            color: 'text-emerald-600',
            bg: 'bg-emerald-50'
          },
          {
            label: 'Commissions',
            value: fmt(periodStats.commission ?? 0),
            sub: `All: ${fmt(s?.totalCommission ?? 0)}`,
            icon: IconWallet,
            color: 'text-amber-600',
            bg: 'bg-amber-50',
            negative: (periodStats.commission ?? 0) < 0
          },
          {
            label: 'Clicks from links',
            value: (periodStats.clicks ?? 0).toString(),
            sub: `Converted: ${s?.convertedClicks ?? 0}`,
            icon: IconClick,
            color: 'text-blue-600',
            bg: 'bg-blue-50'
          },
          {
            label: 'All Players',
            value: (s?.totalReferrals ?? 0).toString(),
            sub: 'Total referred',
            icon: IconUsers,
            color: 'text-purple-600',
            bg: 'bg-purple-50'
          },
          {
            label: 'Net Revenue',
            value: fmt(periodStats.netLoss ?? 0),
            sub: `All: ${fmt(s?.totalNetLoss ?? 0)}`,
            icon:
              (periodStats.netLoss ?? 0) >= 0
                ? IconTrendingUp
                : IconTrendingDown,
            color:
              (periodStats.netLoss ?? 0) >= 0
                ? 'text-emerald-600'
                : 'text-red-500',
            bg: (periodStats.netLoss ?? 0) >= 0 ? 'bg-emerald-50' : 'bg-red-50',
            negative: (periodStats.netLoss ?? 0) < 0
          },
          {
            label: isManager ? 'Affiliates' : 'Conversion',
            value: isManager
              ? (s?.affiliatesCount ?? 0).toString()
              : `${s?.conversionRate ?? 0}%`,
            sub: isManager
              ? 'under you'
              : `${s?.convertedClicks ?? 0} converted`,
            icon: IconUsers,
            color: 'text-indigo-600',
            bg: 'bg-indigo-50'
          }
        ].map((item, i) => {
          const Icon = item.icon;
          return (
            <Card key={i} className='border-slate-200'>
              <CardContent className='p-3'>
                <div className={`mb-2 inline-flex rounded-lg p-1.5 ${item.bg}`}>
                  <Icon className={`h-4 w-4 ${item.color}`} />
                </div>
                <p className='text-[10px] text-slate-500'>{item.label}</p>
                <p
                  className={`text-sm font-bold ${item.negative ? 'text-red-500' : 'text-slate-900'}`}
                >
                  {item.value}
                </p>
                <p className='text-[10px] text-slate-400'>{item.sub}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* ── Totals ─────────────────────────────────────────────── */}
      <Card className='border-slate-200'>
        <CardContent className='p-4'>
          <div className='mb-3 flex items-center justify-between'>
            <span className='text-sm font-semibold text-slate-700'>Totals</span>
            <Link href='/partner/reports'>
              <Button variant='ghost' size='sm' className='text-xs'>
                Full Report <IconArrowRight className='ml-1 h-3 w-3' />
              </Button>
            </Link>
          </div>
          <div className='grid grid-cols-3 divide-x divide-slate-200'>
            {[
              {
                label: 'Commission',
                value: fmt(s?.totalCommission ?? 0),
                color:
                  (s?.totalCommission ?? 0) >= 0
                    ? 'text-emerald-600'
                    : 'text-red-500'
              },
              { label: 'CPA', value: fmt(0), color: 'text-slate-600' },
              {
                label: 'Referral Commission',
                value: fmt(s?.totalCommission ?? 0),
                color:
                  (s?.totalCommission ?? 0) >= 0
                    ? 'text-emerald-600'
                    : 'text-red-500'
              }
            ].map((t, i) => (
              <div key={i} className={`px-4 ${i === 0 ? 'pl-0' : ''}`}>
                <p className='text-[10px] text-slate-500'>{t.label}</p>
                <p className={`text-base font-bold ${t.color}`}>{t.value}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ── Financial Overview ─────────────────────────────────── */}
      <Card className='border-slate-200'>
        <CardContent className='p-4'>
          <p className='mb-3 text-sm font-semibold text-slate-700'>
            Financial Overview
          </p>
          <div className='grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6'>
            {[
              {
                label: 'Deposit',
                value: fmt(s?.userDeposits ?? 0),
                color: 'border-emerald-300 bg-emerald-50 text-emerald-700'
              },
              {
                label: 'Withdrawals',
                value: fmt(s?.userWithdrawals ?? 0),
                color: 'border-blue-300 bg-blue-50 text-blue-700'
              },
              {
                label: 'Net Revenue',
                value: fmt(s?.totalNetLoss ?? 0),
                color:
                  (s?.totalNetLoss ?? 0) >= 0
                    ? 'border-amber-300 bg-amber-50 text-amber-700'
                    : 'border-red-300 bg-red-50 text-red-700'
              },
              {
                label: 'Commission',
                value: fmt(s?.totalCommission ?? 0),
                color:
                  (s?.totalCommission ?? 0) >= 0
                    ? 'border-purple-300 bg-purple-50 text-purple-700'
                    : 'border-red-300 bg-red-50 text-red-700'
              },
              {
                label: 'Deposits #',
                value: (s?.depositCount ?? 0).toString(),
                color: 'border-slate-300 bg-slate-50 text-slate-700'
              },
              {
                label: 'Withdrawals #',
                value: (s?.withdrawalCount ?? 0).toString(),
                color: 'border-slate-300 bg-slate-50 text-slate-700'
              }
            ].map((item, i) => (
              <div
                key={i}
                className={`rounded-lg border px-3 py-2 ${item.color}`}
              >
                <p className='text-[10px]'>{item.label}</p>
                <p className='text-sm font-bold'>{item.value}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ── Referral Link ──────────────────────────────────────── */}
      <Card className='border-slate-200'>
        <CardContent className='p-4'>
          <p className='mb-3 text-sm font-semibold text-slate-700'>
            Your Referral Link
          </p>
          <div className='flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2'>
            <span className='flex-1 truncate font-mono text-xs text-slate-700'>
              {referralLink || `${baseUrl}/ref/${promoCode}`}
            </span>
            <Button
              variant='ghost'
              size='sm'
              className='h-7 shrink-0 px-2'
              onClick={() =>
                copy(referralLink, setCopiedLink, 'Referral link copied!')
              }
            >
              {copiedLink ? (
                <IconCheck className='h-3.5 w-3.5 text-emerald-500' />
              ) : (
                <IconCopy className='h-3.5 w-3.5 text-slate-400' />
              )}
            </Button>
          </div>
          <div className='mt-2 flex items-center gap-2'>
            <span className='text-[10px] text-slate-500'>Promo Code:</span>
            <Badge variant='secondary' className='font-mono text-xs'>
              {promoCode}
            </Badge>
            <Button
              variant='ghost'
              size='sm'
              className='h-5 px-1.5 text-[10px]'
              onClick={() =>
                copy(promoCode, setCopiedCode, 'Promo code copied!')
              }
            >
              {copiedCode ? (
                <IconCheck className='h-3 w-3 text-emerald-500' />
              ) : (
                <IconCopy className='h-3 w-3' />
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* ── Quick Links ────────────────────────────────────────── */}
      <div className='flex flex-wrap gap-2'>
        {[
          {
            href: '/partner/affiliates',
            label: 'Affiliates',
            icon: IconUserPlus,
            show: isManager
          },
          {
            href: '/partner/referrals',
            label: 'Players',
            icon: IconUsers,
            show: true
          },
          {
            href: '/partner/reports',
            label: 'Reports',
            icon: IconTrendingUp,
            show: true
          },
          {
            href: '/partner/commissions',
            label: 'Commissions',
            icon: IconWallet,
            show: true
          },
          {
            href: '/partner/withdraw',
            label: 'Withdraw',
            icon: IconArrowRight,
            show: true
          }
        ]
          .filter((l) => l.show)
          .map((link) => {
            const Icon = link.icon;
            return (
              <Link key={link.href} href={link.href}>
                <Button variant='outline' size='sm' className='text-xs'>
                  <Icon className='mr-1.5 h-3.5 w-3.5' />
                  {link.label}
                </Button>
              </Link>
            );
          })}
      </div>
    </div>
  );
}
