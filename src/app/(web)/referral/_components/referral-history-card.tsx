'use client';

import { Badge } from '@/components/ui/badge';
import { ReferralStatus } from '@prisma/client';
import { CheckCircle, Clock, Sparkles, Users, XCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'CLAIMED':
      return <CheckCircle className='h-4 w-4 text-green-400' />;
    case 'PENDING':
      return <Clock className='h-4 w-4 text-yellow-400' />;
    case 'REWARDED':
      return <CheckCircle className='h-4 w-4 text-blue-400' />;
    case 'EXPIRED':
      return <XCircle className='h-4 w-4 text-red-400' />;
    default:
      return <Clock className='h-4 w-4 text-gray-400' />;
  }
};

const getStatusBadge = (status: string, t: (key: string) => string) => {
  switch (status) {
    case 'CLAIMED':
      return (
        <Badge className='border border-green-400/30 bg-linear-to-r from-green-500/20 to-emerald-500/20 text-green-300 backdrop-blur-sm'>
          {t('referral.history.status.transferred')}
        </Badge>
      );
    case 'PENDING':
      return (
        <Badge className='border border-yellow-400/30 bg-linear-to-r from-yellow-500/20 to-amber-500/20 text-yellow-300 backdrop-blur-sm'>
          {t('referral.history.status.awaitingDeposit')}
        </Badge>
      );
    case 'REWARDED':
      return (
        <Badge className='border border-blue-400/30 bg-linear-to-r from-blue-500/20 to-cyan-500/20 text-blue-300 backdrop-blur-sm'>
          {t('referral.history.status.readyToTransfer')}
        </Badge>
      );
    case 'EXPIRED':
      return (
        <Badge className='border border-red-400/30 bg-linear-to-r from-red-500/20 to-pink-500/20 text-red-300 backdrop-blur-sm'>
          {t('referral.history.status.expired')}
        </Badge>
      );
    default:
      return (
        <Badge className='border border-gray-400/30 bg-linear-to-r from-gray-500/20 to-slate-500/20 text-gray-300 backdrop-blur-sm'>
          {t('referral.history.status.unknown')}
        </Badge>
      );
  }
};

interface ReferralHistoryCardProps {
  referrals: {
    id: string;
    referredUser: {
      name: string;
      username: string;
      createdAt: string | Date;
    };
    rewardAmount: number;
    status: ReferralStatus;
    claimed: boolean;
    claimedAt: string | Date | null;
    claimTransactionId: string | null;
    createdAt: string | Date;
  }[];
  stats: {
    transferThreshold: number;
    minDepositAmount: number;
    rewardAmount: number;
    pendingRewardsCount: number;
    pendingRewardsAmount: number;
  };
}

const getStatusMessage = (
  referral: ReferralHistoryCardProps['referrals'][number],
  stats: ReferralHistoryCardProps['stats'],
  t: (key: string, values?: any) => string
) => {
  if (referral.claimed) {
    return t('referral.history.statusMessages.transferredToMainWallet');
  }

  if (referral.status === 'REWARDED') {
    const amount = referral.rewardAmount || stats.rewardAmount;
    return t('referral.history.statusMessages.addedToReferralWallet', {
      amount: amount.toLocaleString(),
      threshold: stats.transferThreshold.toLocaleString()
    });
  }

  return t('referral.history.statusMessages.waitingForDeposit', {
    amount: stats.minDepositAmount.toLocaleString()
  });
};

const getFilters = (t: (key: string) => string) =>
  [
    { id: 'ALL', label: t('referral.history.filters.all') },
    { id: 'PENDING', label: t('referral.history.filters.awaitingDeposit') },
    { id: 'READY', label: t('referral.history.filters.readyToTransfer') },
    { id: 'CLAIMED', label: t('referral.history.filters.transferred') }
  ] as const;

type FilterId = (typeof FILTERS)[number]['id'];

export function ReferralHistoryCard({
  referrals,
  stats
}: ReferralHistoryCardProps) {
  const t = useTranslations('BettingHomePage');
  const FILTERS = getFilters(t);
  type FilterId = (typeof FILTERS)[number]['id'];
  const [activeFilter, setActiveFilter] = useState<FilterId>('ALL');
  const formatCurrency = (value: number) =>
    `৳${Number(value || 0).toLocaleString()}`;
  const filteredReferrals = useMemo(() => {
    switch (activeFilter) {
      case 'PENDING':
        return referrals.filter((referral) => referral.status === 'PENDING');
      case 'READY':
        return referrals.filter(
          (referral) => referral.status === 'REWARDED' && !referral.claimed
        );
      case 'CLAIMED':
        return referrals.filter((referral) => referral.claimed);
      default:
        return referrals;
    }
  }, [activeFilter, referrals]);

  return (
    <div className='space-y-6 p-6'>
      {/* Liquid Glass Header */}
      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-3'>
          <div className='relative'>
            <div className='flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-linear-to-br from-purple-500/20 to-blue-500/20 shadow-lg backdrop-blur-lg'>
              <Users className='h-6 w-6 text-white' />
            </div>
            <div className='absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-linear-to-r from-green-400 to-emerald-500'>
              <Sparkles className='h-3 w-3 text-white' />
            </div>
          </div>
          <div>
            <h3 className='bg-linear-to-r from-white to-blue-100 bg-clip-text text-xl font-bold text-transparent'>
              {t('referral.history.title')}
            </h3>
            <p className='text-sm text-blue-100/60'>
              {t('referral.history.description')}
            </p>
          </div>
        </div>

        <div className='text-right'>
          <Badge className='border border-green-400/30 bg-linear-to-r from-green-500/20 to-emerald-500/20 px-3 py-1 text-sm text-green-300 backdrop-blur-sm'>
            {referrals.length} {t('referral.history.total')}
          </Badge>
          <p className='mt-1 text-xs text-blue-100/40'>
            {t('referral.history.allTime')}
          </p>
        </div>
      </div>

      {/* Glass Separator */}
      <div className='h-px bg-linear-to-r from-transparent via-blue-400/20 to-transparent' />

      <div className='flex flex-col gap-3 md:flex-row md:items-center md:justify-between'>
        <div className='flex flex-wrap gap-2'>
          {FILTERS.map((filter) => (
            <button
              key={filter.id}
              onClick={() => setActiveFilter(filter.id)}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-all ${
                activeFilter === filter.id
                  ? 'border-emerald-400/60 bg-emerald-500/10 text-emerald-200'
                  : 'border-white/10 bg-white/5 text-white/60 hover:border-white/30'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <div className='flex flex-wrap gap-3 text-xs text-blue-100/70'>
          <span className='inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1'>
            {t('referral.history.readyAmount', {
              amount: formatCurrency(stats.pendingRewardsAmount)
            })}
          </span>
          <span className='inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1'>
            {t('referral.history.transferAt', {
              amount: formatCurrency(stats.transferThreshold)
            })}
          </span>
        </div>
      </div>

      {/* Referral List */}
      <div className='space-y-2'>
        {filteredReferrals.length > 0 ? (
          filteredReferrals.map((referral) => (
            <div
              key={referral.id}
              className='rounded-xl border border-white/10 bg-white/5 p-3 text-white/80'
            >
              <div className='flex items-center gap-3'>
                <div className='flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-sm font-semibold text-white'>
                  {referral.referredUser.name.charAt(0).toUpperCase()}
                </div>

                <div className='flex-1'>
                  <div className='flex items-center justify-between'>
                    <div>
                      <p className='font-semibold text-white'>
                        {referral.referredUser.name}
                      </p>
                      <p className='text-xs text-white/50'>
                        @{referral.referredUser.username}
                      </p>
                    </div>

                    <div className='text-sm font-semibold text-emerald-300'>
                      ৳{referral.rewardAmount || 0}
                    </div>
                  </div>

                  <p className='mt-1 text-xs text-white/50'>
                    {new Date(referral.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </p>

                  <div className='mt-2 flex items-center justify-between text-xs'>
                    <div className='flex items-center gap-2 text-white/60'>
                      {getStatusIcon(referral.status)}
                      <span>{referral.status.toLowerCase()}</span>
                    </div>
                    <span>{getStatusBadge(referral.status, t)}</span>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className='rounded-xl border border-white/10 bg-white/5 py-8 text-center'>
            <div className='mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-white/10'>
              <Users className='h-7 w-7 text-gray-400' />
            </div>

            <h4 className='mb-1 text-base font-semibold text-white'>
              {activeFilter === 'ALL'
                ? t('referral.history.noReferralsYet')
                : t('referral.history.nothingHere')}
            </h4>

            <p className='mx-auto max-w-xs text-xs text-white/50'>
              {activeFilter === 'ALL'
                ? t('referral.history.shareCodeToEarn')
                : t('referral.history.trySwitchingFilters')}
            </p>
          </div>
        )}
      </div>

      {/* Summary Footer */}
      {referrals.length > 0 && (
        <>
          <div className='my-2 h-px bg-linear-to-r from-transparent via-blue-400/20 to-transparent' />
          <div className='flex items-center justify-between text-xs'>
            <p className='text-blue-100/60'>
              {t('referral.history.showingReferrals', {
                filtered: filteredReferrals.length,
                total: referrals.length,
                plural: referrals.length !== 1 ? 's' : ''
              })}
            </p>
            <div className='flex gap-4'>
              <div className='text-right'>
                <p className='font-semibold text-green-400'>
                  ৳
                  {filteredReferrals.reduce(
                    (sum, ref) => sum + (ref.rewardAmount || 0),
                    0
                  )}
                </p>
                <p className='text-xs text-blue-100/40'>
                  {t('referral.history.totalRewards')}
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
