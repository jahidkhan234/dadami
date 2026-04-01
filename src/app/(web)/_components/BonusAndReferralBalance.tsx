'use client';

import { getBonusAndReferralBalance } from '@/lib/actions/wallet-actions';
import NumberFlow from '@number-flow/react';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';

type BalanceState = {
  bonusAmount: number;
  referralAmount: number;
  currency: string;
};

const currencySymbols: Record<string, string> = {
  BDT: '৳',
  USD: '$',
  USDT: '₮',
  EUR: '€',
  GBP: '£',
  INR: '₹',
  BNB: 'BNB',
  ETH: 'Ξ',
  BTC: '₿'
};

const STORAGE_KEY = 'bh:bonus-referral-balance';
const STORAGE_TTL = 60 * 1000; // 1 minute

const readCachedBalance = (): BalanceState | null => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      data?: BalanceState;
      expiresAt?: number;
    };
    if (!parsed?.data || typeof parsed.expiresAt !== 'number') return null;
    if (parsed.expiresAt < Date.now()) {
      window.sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return parsed.data;
  } catch (error) {
    console.warn('Invalid bonus/referral cache:', error);
    return null;
  }
};

const writeCachedBalance = (payload: BalanceState) => {
  if (typeof window === 'undefined') return;
  try {
    const cache = {
      data: payload,
      expiresAt: Date.now() + STORAGE_TTL
    };
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch (error) {
    console.warn('Unable to persist bonus/referral cache:', error);
  }
};

const BonusAndReferralBalance = () => {
  const [data, setData] = useState<BalanceState>({
    bonusAmount: 0,
    referralAmount: 0,
    currency: 'BDT'
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchBalance = useCallback(async (force = false) => {
    if (force) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    try {
      const result = await getBonusAndReferralBalance({ force });
      if (result) {
        const next: BalanceState = {
          bonusAmount: result.bonusAmount,
          referralAmount: result.referralAmount,
          currency: result.currency ?? 'BDT'
        };
        setData(next);
        writeCachedBalance(next);
      }
    } catch (error) {
      console.error('Failed to load bonus/referral balance:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const cached = readCachedBalance();
    if (cached) {
      setData(cached);
      setIsLoading(false);
    } else {
      void fetchBalance(false);
    }
  }, [fetchBalance]);

  const currencySymbol = useMemo(
    () => currencySymbols[data.currency] ?? data.currency ?? '৳',
    [data.currency]
  );

  const displayBonus = isLoading && !isRefreshing ? 0 : data.bonusAmount;
  const displayReferral = isLoading && !isRefreshing ? 0 : data.referralAmount;

  return (
    <div className='space-y-1'>
      <div className='grid grid-cols-2 gap-1 px-2 text-center'>
        {/* BONUS */}
        <Link
          href='/menu/bonuses'
          className='relative overflow-hidden rounded-full border border-yellow-700/20 bg-linear-to-br from-yellow-900/20 via-yellow-800/10 to-yellow-900/20 shadow-[0_0_8px_rgba(0,0,0,0.3)] backdrop-blur-md transition-all active:scale-[0.97]'
        >
          <div className='absolute inset-0 bg-linear-to-b from-yellow-400/5 to-transparent' />
          <p className='text-[10px] tracking-wider text-yellow-300/70 uppercase'>
            Bonus
          </p>
          <div className='flex items-center justify-center gap-1'>
            <NumberFlow
              value={displayBonus}
              className={`text-base font-semibold text-yellow-400 ${isLoading && !isRefreshing ? 'opacity-70' : ''}`}
              suffix={` ${currencySymbol}`}
              format={{
                minimumFractionDigits: 0,
                maximumFractionDigits: 2
              }}
            />
          </div>
        </Link>
        {/* REFERRAL */}
        <Link
          href='/referral'
          className='relative overflow-hidden rounded-full border border-blue-700/20 bg-linear-to-br from-blue-900/20 via-blue-800/10 to-blue-900/20 shadow-[0_0_8px_rgba(0,0,0,0.3)] backdrop-blur-md transition-all active:scale-[0.97]'
        >
          <div className='absolute inset-0 bg-linear-to-b from-blue-400/5 to-transparent' />
          <p className='text-[10px] tracking-wider text-blue-300/70 uppercase'>
            Referral
          </p>
          <div className='flex items-center justify-center gap-1'>
            <NumberFlow
              value={displayReferral}
              className={`text-base font-semibold text-blue-400 ${isLoading && !isRefreshing ? 'opacity-70' : ''}`}
              suffix={` ${currencySymbol}`}
              format={{
                minimumFractionDigits: 0,
                maximumFractionDigits: 2
              }}
            />
          </div>
        </Link>
      </div>
    </div>
  );
};

export default BonusAndReferralBalance;
