'use client';

import {
  CalendarCheck,
  CheckCircle,
  TrendingUp,
  Wallet,
  Zap
} from 'lucide-react';
import { useMemo, useState } from 'react';

type EarningsCardsProps = {
  availableToWithdraw: number;
  totalEarned: number;
  yesterday?: number;
  currentMonth?: number;
  last30Days?: number;
};

export function EarningsCards({
  availableToWithdraw,
  totalEarned,
  yesterday,
  currentMonth,
  last30Days
}: EarningsCardsProps) {
  const [isLoading, setIsLoading] = useState(false);

  const cards = useMemo(
    () =>
      [
        {
          key: 'available',
          label: 'AVAILABLE TO WITHDRAW',
          value: availableToWithdraw,
          icon: Wallet,
          borderColor: 'border-b-green-600',
          textColor: 'text-green-600'
        },
        yesterday !== undefined && {
          key: 'yesterday',
          label: 'YESTERDAY',
          value: yesterday,
          icon: Zap,
          borderColor: 'border-b-sky-500',
          textColor: 'text-sky-600'
        },
        currentMonth !== undefined && {
          key: 'currentMonth',
          label: 'CURRENT MONTH',
          value: currentMonth,
          icon: TrendingUp,
          borderColor: 'border-b-amber-500',
          textColor: 'text-amber-500'
        },
        last30Days !== undefined && {
          key: 'last30Days',
          label: 'LAST 30 DAYS',
          value: last30Days,
          icon: CalendarCheck,
          borderColor: 'border-b-yellow-700',
          textColor: 'text-yellow-700'
        },
        {
          key: 'totalEarned',
          label: 'TOTAL EARNED',
          value: totalEarned,
          icon: CheckCircle,
          borderColor: 'border-b-amber-400',
          textColor: 'text-amber-400'
        }
      ].filter(Boolean) as Array<{
        key: string;
        label: string;
        value: number;
        icon: typeof Wallet;
        borderColor: string;
        textColor: string;
      }>,
    [availableToWithdraw, currentMonth, last30Days, totalEarned, yesterday]
  );

  const handleReload = () => {
    setIsLoading(true);

    // Simulate reload (remove timeout to use actual page reload)
    setTimeout(() => {
      setIsLoading(false);
      // Uncomment the line below for actual page reload
      // window.location.reload();
    }, 2000);
  };
  return (
    <div className='flex w-full flex-col items-center gap-3'>
      {cards.map((card) => (
        <div
          key={card.key}
          className={`bg-card w-full rounded-none border-b-[4px] px-4 py-4 shadow-sm ${card.borderColor}`}
        >
          <p
            className={`text-center font-sans text-2xl font-bold ${card.textColor}`}
          >
            ${card.value.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
          <div className='mt-1 flex items-center justify-center gap-1.5'>
            <card.icon className={`size-4 ${card.textColor} opacity-60`} />
            <p className='text-muted-foreground font-sans text-[11px] font-semibold tracking-wider'>
              {card.label}
            </p>
          </div>
        </div>
      ))}
      {/* refer button */}
      <button
        onClick={handleReload}
        disabled={isLoading}
        className='group relative flex w-fit items-center justify-center gap-3 overflow-hidden rounded-full bg-amber-500 px-8 py-2 text-center font-semibold text-slate-900 shadow-lg shadow-amber-500/30 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-amber-600 hover:shadow-xl hover:shadow-amber-500/40 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-75'
      >
        {/* Shine effect */}
        <span className='absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full' />

        {/* Reload icon */}
        <svg
          className={`h-5 w-5 transition-transform duration-500 ease-out ${isLoading ? 'animate-spin' : 'group-hover:rotate-360'}`}
          viewBox='0 0 24 24'
          fill='none'
          stroke='currentColor'
          strokeWidth='2.5'
          strokeLinecap='round'
          strokeLinejoin='round'
        >
          <path d='M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2' />
        </svg>

        <span className='relative z-10'>
          {isLoading ? 'Reloading...' : 'Reload'}
        </span>
      </button>
    </div>
  );
}
