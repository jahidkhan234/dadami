'use client';

import { Badge } from '@/components/ui/badge';
import { withdrawalPaymentMethods } from '@/constants/payment-method';
import {
  getDepositNumberGroups,
  type ProviderTypeNumberGroup
} from '@/lib/actions/payout.actions';
import type { Channel } from '@prisma/client';
import { useCallback, useEffect, useState } from 'react';
import {
  BANKING_TYPE_LABELS,
  MobileBankingType,
  PROVIDER_LOGOS,
  PROVIDER_THEMES
} from './lib/types';

interface ProviderSelectorProps {
  onSelect: (group: {
    provider: Channel;
    mobileBankingType: MobileBankingType;
    bonusPercent: number;
  }) => void;
}

export function ProviderSelector({ onSelect }: ProviderSelectorProps) {
  const [groups, setGroups] = useState<ProviderTypeNumberGroup[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGroups = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getDepositNumberGroups();
      if (!response.success) {
        throw new Error(response.error ?? 'Unable to load providers');
      }
      setGroups(response.groups);
    } catch (err) {
      setGroups([]);
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load providers right now'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchGroups();
  }, [fetchGroups]);

  const handleRetry = () => {
    void fetchGroups();
  };

  if (isLoading) {
    return (
      <div className='grid grid-cols-3 gap-1'>
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={`provider-skeleton-${index}`}
            className='h-20 animate-pulse rounded-sm border border-gray-200 bg-gray-100/60 shadow-[0_2px_10px_rgba(0,0,0,0.04)]'
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className='rounded-md border border-rose-100 bg-rose-50/60 p-4 text-center text-sm text-rose-600'>
        <p className='font-semibold'>Something went wrong</p>
        <p className='mt-1 text-rose-500'>{error}</p>
        <button
          type='button'
          onClick={handleRetry}
          className='mt-3 inline-flex items-center justify-center rounded-md bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white shadow hover:bg-rose-700'
        >
          Try again
        </button>
      </div>
    );
  }

  if (groups.length === 0) {
    return (
      <div className='rounded-md border border-dashed border-gray-200 bg-white p-5 text-center text-sm text-gray-500 shadow'>
        <p>
          কোনো ডিপোজিট নাম্বার পাওয়া যাচ্ছে না। কিছুক্ষণ পরে পুনরায় চেষ্টা করুন।
        </p>
        <button
          type='button'
          onClick={handleRetry}
          className='mt-3 inline-flex items-center justify-center rounded-md bg-gray-900 px-3 py-1.5 text-xs font-semibold text-white shadow hover:bg-black'
        >
          Refresh
        </button>
      </div>
    );
  }

  return (
    <div className='grid grid-cols-3 gap-1'>
      {groups.map((group) => {
        const { provider, mobileBankingType } = group;
        const showBonus = group.settings.bonusPercent > 0;

        return (
          <div
            key={`${provider}-${mobileBankingType}`}
            className='relative flex h-20 flex-col items-center justify-center rounded-sm border border-gray-200 bg-white px-3 pt-4 pb-0 shadow-[0_2px_10px_rgba(0,0,0,0.06)] transition-all duration-150 active:scale-95'
            onClick={() =>
              onSelect({
                provider: provider as Channel,
                mobileBankingType: mobileBankingType as MobileBankingType,
                bonusPercent: group.settings.bonusPercent
              })
            }
          >
            {/* Type Badge */}
            <div className='absolute top-0 right-1'>
              <Badge
                className={`text-[10px] font-normal capitalize ${PROVIDER_THEMES[provider].color} ${PROVIDER_THEMES[provider].lightBg}`}
              >
                {BANKING_TYPE_LABELS[mobileBankingType]}
              </Badge>
            </div>

            {/* Provider Logo */}
            {/* Bonus Badge */}
            <div className='relative'>
              {showBonus && (
                <div className='absolute -top-2 -left-2 z-10'>
                  <div className='rounded-full bg-linear-to-r from-yellow-400 to-orange-500 px-2 py-0.5 text-[9px] font-bold text-white shadow'>
                    ★ {group.settings.bonusPercent}%
                  </div>
                </div>
              )}

              <img
                src={PROVIDER_LOGOS[provider]}
                alt={provider}
                className='h-12 w-auto object-contain transition-transform duration-150 group-hover:scale-110'
              />
            </div>
          </div>
        );
      })}
      <div className='col-span-3' />
      {/* Crypto Deposit */}
      {withdrawalPaymentMethods
        .filter((method) => method.channelType != 'MFS_TYPE')
        .map((method) => {
          return (
            <div
              key={method.value}
              className='relative flex h-20 flex-col items-center justify-center rounded-sm border border-gray-200 bg-white px-3 pb-0 shadow-[0_2px_10px_rgba(0,0,0,0.06)] transition-all duration-150 active:scale-95'
            >
              <div className='relative'>
                <img
                  src={method.imageSrc}
                  alt={method.label}
                  className='h-12 w-auto object-contain transition-transform duration-150 group-hover:scale-110'
                />
              </div>
            </div>
          );
        })}
    </div>
  );
}
