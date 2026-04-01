'use client';

import { Button } from '@/components/ui/button';
import {
  BetHistoryItem,
  getUserBetHistory
} from '@/lib/actions/bet-history.actions';
import { cn } from '@/lib/utils';
import { TransactionType } from '@prisma/client';
import { Loader2, RefreshCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState, useTransition } from 'react';
import { toast } from 'sonner';

type FilterKind = 'ALL' | 'BET' | 'RESULT' | 'REFUND';

// Bet type color mapping - ensures all bet types have proper colors
const getBetTypeStyles = (type: TransactionType): string => {
  const typeStyles: Partial<Record<TransactionType, string>> = {
    BET: 'border-red-500/40 bg-red-500/15 text-red-300',
    WIN: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
    REFUND: 'border-amber-500/40 bg-amber-500/15 text-amber-200',
    ROLLBACK: 'border-orange-500/40 bg-orange-500/15 text-orange-200'
  };

  return typeStyles[type] ?? 'border-white/20 bg-white/10 text-white/80';
};

interface BetHistoryClientProps {
  initialBets: BetHistoryItem[];
  initialError?: string;
}

export default function BetHistoryClient({
  initialBets,
  initialError
}: BetHistoryClientProps) {
  const t = useTranslations('BettingHomePage.menu.betHistory');
  const [bets, setBets] = useState(initialBets);
  const [filter, setFilter] = useState<FilterKind>('ALL');
  const [isPending, startTransition] = useTransition();

  const FILTER_OPTIONS: Array<{ label: string; value: FilterKind }> = [
    { label: t('filters.all'), value: 'ALL' },
    { label: t('filters.bets'), value: 'BET' },
    { label: t('filters.wins'), value: 'RESULT' },
    { label: t('filters.refunds'), value: 'REFUND' }
  ];

  useEffect(() => {
    if (initialError) {
      toast.error(initialError);
    }
  }, [initialError]);

  const fetchBets = (kind: FilterKind) => {
    startTransition(() => {
      getUserBetHistory({ kind })
        .then((response) => {
          if (response.success) {
            setBets(response.bets);
          } else {
            toast.error(response.error ?? t('messages.failedToLoad'));
            setBets([]);
          }
        })
        .catch(() => {
          toast.error(t('messages.somethingWentWrong'));
        });
    });
  };

  const handleFilterChange = (kind: FilterKind) => {
    setFilter(kind);
    fetchBets(kind);
  };

  const handleRefresh = () => {
    fetchBets(filter);
  };

  return (
    <div className='space-y-4'>
      <div className=' '>
        <div className='flex items-center justify-between text-sm text-white/70'>
          <span className='text-lg font-semibold'>{t('pageTitle')}</span>
          <Button
            variant='ghost'
            size='icon'
            className='h-8 w-8 rounded-full border border-white/10 bg-white/5 text-white/70 hover:bg-white/10'
            onClick={handleRefresh}
            disabled={isPending}
          >
            {isPending ? (
              <Loader2 className='h-4 w-4 animate-spin' />
            ) : (
              <RefreshCcw className='h-4 w-4' />
            )}
          </Button>
        </div>
        <div className='mt-3 flex gap-2 overflow-x-auto pb-1 text-xs [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
          {FILTER_OPTIONS.map((option) => (
            <button
              key={option.value}
              type='button'
              className={cn(
                'rounded-full border px-3 py-1.5 font-semibold tracking-wide uppercase transition',
                filter === option.value
                  ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                  : 'border-white/10 bg-white/5 text-white/50 hover:text-white/80'
              )}
              onClick={() => handleFilterChange(option.value)}
              disabled={isPending}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {isPending && bets.length === 0 ? (
        <div className='flex justify-center py-10 text-white/60'>
          <Loader2 className='h-6 w-6 animate-spin' />
        </div>
      ) : bets.length === 0 ? (
        <div className='rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-white/70'>
          <p className='text-lg font-semibold text-white'>{t('empty.title')}</p>
          <p className='mt-2 text-sm text-white/70'>{t('empty.description')}</p>
        </div>
      ) : (
        <div className='space-y-3'>
          {bets
            .filter((bet) => {
              // Hide WIN and REFUND if amount is 0
              const isWin = bet.type === TransactionType.WIN;
              const isRefund =
                bet.type === TransactionType.REFUND ||
                bet.type === TransactionType.ROLLBACK;

              if ((isWin || isRefund) && bet.amount === 0) {
                return false;
              }
              return true;
            })
            .map((bet) => (
              <BetCard key={bet.id} bet={bet} />
            ))}
        </div>
      )}
    </div>
  );
}

function BetCard({ bet }: { bet: BetHistoryItem }) {
  const t = useTranslations('BettingHomePage.menu.betHistory');
  const isDebit = bet.type === TransactionType.BET;
  const isResult = bet.type === TransactionType.WIN;
  const isRefund =
    bet.type === TransactionType.REFUND ||
    bet.type === TransactionType.ROLLBACK;

  // Get translated bet type label
  const getBetTypeLabel = (type: TransactionType): string => {
    const typeLabels: Partial<Record<TransactionType, string>> = {
      BET: t('status.bet'),
      WIN: t('status.win'),
      REFUND: t('status.refund'),
      ROLLBACK: t('status.rollback')
    };

    return typeLabels[type] ?? type.toLowerCase();
  };

  const amountSign = isDebit ? '-' : '+';
  const amountColor = isDebit
    ? 'text-red-300'
    : isResult
      ? 'text-emerald-300'
      : 'text-amber-200';

  const formattedAmount = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(bet.amount);

  const formattedDate = new Intl.DateTimeFormat('en-GB', {
    month: 'short',
    day: '2-digit',
    hour: 'numeric',
    minute: '2-digit'
  }).format(new Date(bet.createdAt));

  const betTypeLabel = getBetTypeLabel(bet.type);
  const betTypeClassName = getBetTypeStyles(bet.type);

  return (
    <div className='rounded-2xl border border-white/10 bg-[#132820] p-4 text-white shadow-md shadow-black/20'>
      <div className='flex items-start justify-between gap-3'>
        <div>
          <p className='text-[11px] tracking-wide text-white/40 uppercase'>
            {formattedDate}
          </p>
          <p className={cn('mt-1 text-2xl font-semibold', amountColor)}>
            {amountSign}
            {formattedAmount}{' '}
            <span className='text-sm text-white/60'>{bet.currency}</span>
          </p>
        </div>
        <span
          className={cn(
            'inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wide uppercase',
            betTypeClassName
          )}
        >
          {betTypeLabel}
        </span>
      </div>

      <div className='mt-3 space-y-2 text-xs text-white/60'>
        {bet.description && (
          <DetailRow label={t('details.description')} value={bet.description} />
        )}
        {bet.gameUuid && (
          <DetailRow
            label={t('details.game')}
            value={bet.gameUuid}
            truncate={true}
          />
        )}
        {bet.roundId && (
          <DetailRow label={t('details.round')} value={bet.roundId} />
        )}
        {bet.channel && (
          <DetailRow
            label={t('details.provider')}
            value={bet.channel.replace(/_/g, ' ').toLowerCase()}
          />
        )}
      </div>

      {isRefund && (
        <p className='mt-3 rounded-xl bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-200'>
          {t('messages.refunded')}
        </p>
      )}
      {isResult && (
        <p className='mt-3 rounded-xl bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-200'>
          {t('messages.winnings')}
        </p>
      )}
    </div>
  );
}

function DetailRow({
  label,
  value,
  truncate = false
}: {
  label: string;
  value: string;
  truncate?: boolean;
}) {
  const displayValue =
    truncate && value.length > 20 ? `${value.substring(0, 20)}...` : value;

  return (
    <div className='flex items-start justify-between gap-3'>
      <span className='text-white/40 uppercase'>{label}</span>
      <span
        className={cn(
          'text-right text-white/80',
          truncate ? 'max-w-[60%] truncate text-[10px]' : 'max-w-[70%]'
        )}
        title={truncate ? value : undefined}
      >
        {displayValue}
      </span>
    </div>
  );
}
