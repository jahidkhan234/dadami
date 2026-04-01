'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import {
  IconAlertTriangle,
  IconClock,
  IconShield,
  IconTrendingUp
} from '@tabler/icons-react';
import { useTranslations } from 'next-intl';

interface WithdrawalLimitsProps {
  dailyLimit: number;
  monthlyLimit: number;
  dailyUsed: number;
  monthlyUsed: number;
  currency: string;
}

export default function WithdrawalLimits({
  dailyLimit,
  monthlyLimit,
  dailyUsed,
  monthlyUsed,
  currency
}: WithdrawalLimitsProps) {
  const t = useTranslations('BettingHomePage');
  const formatCurrency = (amount: number) => {
    return `৳${amount.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  };

  const getDailyProgress = () => {
    return Math.min((dailyUsed / dailyLimit) * 100, 100);
  };

  const getMonthlyProgress = () => {
    return Math.min((monthlyUsed / monthlyLimit) * 100, 100);
  };

  const getDailyRemaining = () => {
    return Math.max(dailyLimit - dailyUsed, 0);
  };

  const getMonthlyRemaining = () => {
    return Math.max(monthlyLimit - monthlyUsed, 0);
  };

  const isDailyLimitReached = dailyUsed >= dailyLimit;
  const isMonthlyLimitReached = monthlyUsed >= monthlyLimit;

  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <IconShield className='h-5 w-5 text-blue-600' />
          {t('withdraw.limits.title')}
        </CardTitle>
        <CardDescription>{t('withdraw.limits.description')}</CardDescription>
      </CardHeader>
      <CardContent className='space-y-6'>
        {/* Daily Limit */}
        <div className='space-y-3'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-2'>
              <IconClock className='h-4 w-4 text-gray-600' />
              <span className='text-sm font-medium'>
                {t('withdraw.limits.dailyLimit')}
              </span>
            </div>
            <div className='text-right'>
              <p className='text-sm font-semibold'>
                {formatCurrency(dailyUsed)} / {formatCurrency(dailyLimit)}
              </p>
              <p className='text-xs text-gray-500'>
                {formatCurrency(getDailyRemaining())}{' '}
                {t('withdraw.limits.remaining')}
              </p>
            </div>
          </div>
          <div className='h-2 w-full rounded-full bg-gray-200'>
            <div
              className={`h-2 rounded-full transition-all duration-300 ${
                isDailyLimitReached
                  ? 'bg-red-500'
                  : getDailyProgress() > 80
                    ? 'bg-yellow-500'
                    : 'bg-green-500'
              }`}
              style={{ width: `${getDailyProgress()}%` }}
            />
          </div>
          {isDailyLimitReached && (
            <div className='flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-2'>
              <IconAlertTriangle className='h-4 w-4 text-red-600' />
              <p className='text-xs text-red-700'>
                {t('withdraw.limits.dailyLimitReached')}
              </p>
            </div>
          )}
        </div>

        {/* Monthly Limit */}
        <div className='space-y-3'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-2'>
              <IconTrendingUp className='h-4 w-4 text-gray-600' />
              <span className='text-sm font-medium'>
                {t('withdraw.limits.monthlyLimit')}
              </span>
            </div>
            <div className='text-right'>
              <p className='text-sm font-semibold'>
                {formatCurrency(monthlyUsed)} / {formatCurrency(monthlyLimit)}
              </p>
              <p className='text-xs text-gray-500'>
                {formatCurrency(getMonthlyRemaining())}{' '}
                {t('withdraw.limits.remaining')}
              </p>
            </div>
          </div>
          <div className='h-2 w-full rounded-full bg-gray-200'>
            <div
              className={`h-2 rounded-full transition-all duration-300 ${
                isMonthlyLimitReached
                  ? 'bg-red-500'
                  : getMonthlyProgress() > 80
                    ? 'bg-yellow-500'
                    : 'bg-blue-500'
              }`}
              style={{ width: `${getMonthlyProgress()}%` }}
            />
          </div>
          {isMonthlyLimitReached && (
            <div className='flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-2'>
              <IconAlertTriangle className='h-4 w-4 text-red-600' />
              <p className='text-xs text-red-700'>
                {t('withdraw.limits.monthlyLimitReached')}
              </p>
            </div>
          )}
        </div>

        {/* Limit Information */}
        <div className='rounded-lg border border-blue-200 bg-blue-50 p-4'>
          <h4 className='mb-2 text-sm font-medium text-blue-800'>
            {t('withdraw.limits.limitInfo.title')}
          </h4>
          <ul className='space-y-1 text-xs text-blue-700'>
            <li>• {t('withdraw.limits.limitInfo.dailyReset')}</li>
            <li>• {t('withdraw.limits.limitInfo.monthlyReset')}</li>
            <li>• {t('withdraw.limits.limitInfo.security')}</li>
            <li>• {t('withdraw.limits.limitInfo.contactSupport')}</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
