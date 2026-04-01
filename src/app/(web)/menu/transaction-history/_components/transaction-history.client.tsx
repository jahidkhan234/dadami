'use client';

import { useEffect, useRef, useState, useTransition } from 'react';

import { Button } from '@/components/ui/button';
import {
  getUserTransactionHistory,
  type UserTransactionHistoryItem
} from '@/lib/actions/wallet-actions';
import { copyToClipboard } from '@/lib/copy';
import { cn } from '@/lib/utils';
import { TransactionStatus, TransactionType } from '@prisma/client';
import { ChevronDown, Copy, Loader2, RefreshCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import EmptyState from './empty-state';
import LoadingState from './loading-state';

type FilterStatus = 'ALL' | TransactionStatus;
type FilterType = 'ALL' | TransactionType;

interface TransactionHistoryClientProps {
  initialTransactions: UserTransactionHistoryItem[];
  initialError?: string;
  defaultType?: FilterType;
}

const CREDIT_TYPES = new Set<TransactionType>([
  TransactionType.DEPOSIT,
  TransactionType.WIN,
  TransactionType.REFUND,
  TransactionType.BONUS,
  TransactionType.ADJUSTMENT,
  TransactionType.AGENT_TOP_UP,
  TransactionType.AGENT_COMMISSION,
  TransactionType.JACKPOT,
  TransactionType.FREESPIN
]);

// Status color mapping - ensures all statuses have proper colors
const getStatusStyles = (status: TransactionStatus): string => {
  const statusStyles: Record<TransactionStatus, string> = {
    SUCCESS: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
    PENDING: 'border-yellow-400/40 bg-yellow-500/15 text-yellow-200',
    FAILED: 'border-red-500/40 bg-red-500/15 text-red-300',
    CANCELLED: 'border-red-500/40 bg-red-500/15 text-red-300',
    REVERSED: 'border-orange-500/40 bg-orange-500/15 text-orange-200'
  };

  return statusStyles[status] ?? 'border-white/20 bg-white/10 text-white/80';
};

// Transaction type color mapping - ensures all types have proper colors
const getTransactionTypeStyles = (type: TransactionType): string => {
  const typeStyles: Partial<Record<TransactionType, string>> = {
    DEPOSIT: 'border-blue-500/40 bg-blue-500/15 text-blue-300',
    WITHDRAWAL: 'border-purple-500/40 bg-purple-500/15 text-purple-300',
    BONUS: 'border-amber-500/40 bg-amber-500/15 text-amber-200',
    WIN: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
    BET: 'border-red-500/40 bg-red-500/15 text-red-300',
    REFUND: 'border-orange-500/40 bg-orange-500/15 text-orange-200',
    ROLLBACK: 'border-orange-500/40 bg-orange-500/15 text-orange-200'
  };

  return typeStyles[type] ?? 'border-white/20 bg-[#0d1f1a] text-white/70';
};

export default function TransactionHistoryClient({
  initialTransactions,
  initialError,
  defaultType = TransactionType.DEPOSIT
}: TransactionHistoryClientProps) {
  const t = useTranslations('BettingHomePage.menu.transactionHistory');
  const [transactions, setTransactions] = useState(initialTransactions ?? []);
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('ALL');
  const [typeFilter, setTypeFilter] = useState<FilterType>(defaultType);
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const isFirstRun = useRef(true);

  const STATUS_FILTERS: Array<{ label: string; value: FilterStatus }> = [
    { label: t('filters.status.all'), value: 'ALL' },
    { label: t('filters.status.pending'), value: TransactionStatus.PENDING },
    { label: t('filters.status.success'), value: TransactionStatus.SUCCESS },
    { label: t('filters.status.failed'), value: TransactionStatus.FAILED }
  ];

  const TYPE_FILTERS: Array<{ label: string; value: FilterType }> = [
    { label: t('filters.type.deposits'), value: TransactionType.DEPOSIT },
    { label: t('filters.type.withdrawals'), value: TransactionType.WITHDRAWAL },
    { label: t('filters.type.bonuses'), value: TransactionType.BONUS }
  ];

  const fetchTransactions = (filters: {
    status: FilterStatus;
    type: FilterType;
  }) => {
    startTransition(() => {
      getUserTransactionHistory({
        status: filters.status === 'ALL' ? undefined : filters.status,
        type: filters.type === 'ALL' ? undefined : filters.type
      })
        .then((response) => {
          if (response.success) {
            setTransactions(response.transactions);
          } else {
            setTransactions([]);
            if (response.error) {
              toast.error(response.error);
            }
          }
        })
        .catch((error) => {
          console.error(error);
          toast.error(t('errors.somethingWentWrong'));
        });
    });
  };

  useEffect(() => {
    if (initialError) {
      toast.error(initialError);
    }
  }, [initialError]);

  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }

    fetchTransactions({
      status: statusFilter,
      type: typeFilter
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, typeFilter]);

  const handleRefresh = () => {
    fetchTransactions({
      status: statusFilter,
      type: typeFilter
    });
  };

  const handleClearFilters = () => {
    setStatusFilter('ALL');
    setTypeFilter(defaultType);
    setExpandedCardId(null);
  };

  const handleToggleCard = (transactionId: string) => {
    setExpandedCardId((prev) =>
      prev === transactionId ? null : transactionId
    );
  };

  const renderTransactions = () => {
    if (transactions.length === 0) {
      if (isPending) {
        return (
          <div className='mt-8'>
            <LoadingState />
          </div>
        );
      }

      return (
        <div className='mt-6'>
          <EmptyState searchQuery='' />
        </div>
      );
    }

    return (
      <div className='mt-4 space-y-3'>
        {transactions.map((transaction) => (
          <TransactionCard
            key={transaction.id}
            transaction={transaction}
            isExpanded={expandedCardId === transaction.id}
            onToggle={() => handleToggleCard(transaction.id)}
          />
        ))}
      </div>
    );
  };

  return (
    <div className='w-full'>
      <div className='sticky top-1 z-10 -mx-4 mb-4 bg-[#101d18]/90 px-4 py-3 backdrop-blur-md'>
        <div className='mb-3 flex items-center justify-between text-sm text-white/70'>
          <span className='text-lg font-semibold'>{t('pageTitle')}</span>
          <div className='flex items-center gap-2'>
            <Button
              variant='ghost'
              size='icon'
              className='h-8 w-8 rounded-full border border-white/10 bg-white/5 text-white/80 hover:bg-white/10'
              onClick={handleRefresh}
              disabled={isPending}
            >
              {isPending ? (
                <Loader2 className='h-3.5 w-3.5 animate-spin' />
              ) : (
                <RefreshCcw className='h-3.5 w-3.5' />
              )}
            </Button>
            <Button
              variant='ghost'
              size='sm'
              className='h-8 rounded-full border border-white/10 bg-white/5 px-3 text-xs font-medium text-white/70 hover:bg-white/10'
              onClick={handleClearFilters}
              disabled={isPending}
            >
              {t('reset')}
            </Button>
          </div>
        </div>

        <div className='flex gap-2 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
          {STATUS_FILTERS.map((item) => (
            <FilterPill
              key={item.value}
              label={item.label}
              active={statusFilter === item.value}
              onClick={() => setStatusFilter(item.value)}
            />
          ))}
        </div>

        <div className='mt-3 flex gap-2 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
          {TYPE_FILTERS.map((item) => (
            <FilterPill
              key={item.value}
              label={item.label}
              active={typeFilter === item.value}
              onClick={() => setTypeFilter(item.value)}
            />
          ))}
        </div>
      </div>

      {renderTransactions()}

      {isPending && transactions.length > 0 && (
        <div className='mt-6'>
          <LoadingState />
        </div>
      )}
    </div>
  );
}

interface TransactionCardProps {
  transaction: UserTransactionHistoryItem;
  isExpanded: boolean;
  onToggle: () => void;
}

function TransactionCard({
  transaction,
  isExpanded,
  onToggle
}: TransactionCardProps) {
  const t = useTranslations('BettingHomePage.menu.transactionHistory');
  const isCredit = CREDIT_TYPES.has(transaction.type);
  const amountSign = isCredit ? '+' : '-';
  const amountColor = isCredit ? 'text-emerald-300' : 'text-red-300';

  // Get translated status label
  const getStatusLabel = (status: TransactionStatus): string => {
    const statusKey = status.toLowerCase() as keyof typeof statusLabels;
    return statusLabels[statusKey] ?? status.replace(/_/g, ' ').toLowerCase();
  };

  const statusLabels: Record<string, string> = {
    success: t('status.success'),
    pending: t('status.pending'),
    failed: t('status.failed'),
    cancelled: t('status.cancelled'),
    reversed: t('status.reversed')
  };

  // Get translated transaction type label
  const getTransactionTypeLabel = (type: TransactionType): string => {
    const typeKey = type.toLowerCase() as keyof typeof transactionTypeLabels;
    return (
      transactionTypeLabels[typeKey] ?? type.replace(/_/g, ' ').toLowerCase()
    );
  };

  const transactionTypeLabels: Record<string, string> = {
    deposit: t('types.deposit'),
    withdrawal: t('types.withdrawal'),
    bonus: t('types.bonus'),
    win: t('types.win'),
    bet: t('types.bet'),
    refund: t('types.refund'),
    rollback: t('types.rollback')
  };

  const statusLabel = getStatusLabel(transaction.status);
  const statusClassName = getStatusStyles(transaction.status);
  const transactionTypeLabel = getTransactionTypeLabel(transaction.type);
  const transactionTypeClassName = getTransactionTypeStyles(transaction.type);

  const formattedAmount = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(transaction.amount);

  const formattedDate = new Intl.DateTimeFormat('en-GB', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }).format(new Date(transaction.createdAt));

  return (
    <div className='rounded-2xl border border-white/10 bg-[#132820] p-4 text-white shadow-md shadow-black/20'>
      <div className='flex items-start justify-between gap-3'>
        <div>
          <p className='text-[11px] tracking-wide text-white/50 uppercase'>
            {formattedDate}
          </p>
          <p className={cn('mt-1 text-xl font-semibold', amountColor)}>
            {amountSign}
            {formattedAmount}{' '}
            <span className='text-sm text-white/60'>
              {transaction.currency}
            </span>
          </p>
        </div>
        <span
          className={cn(
            'inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wide uppercase',
            statusClassName
          )}
        >
          {statusLabel}
        </span>
      </div>

      <div className='mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-white/60'>
        <div className='flex items-center gap-2'>
          <span
            className={cn(
              'inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wide uppercase',
              transactionTypeClassName
            )}
          >
            {transactionTypeLabel}
          </span>
          {transaction.channel && (
            <span className='tracking-wide text-white/40 uppercase'>
              {transaction.channel.replace(/_/g, ' ').toLowerCase()}
            </span>
          )}
        </div>
        {transaction.trxId && (
          <button
            type='button'
            onClick={() =>
              copyToClipboard(
                transaction.referenceId ?? transaction.trxId ?? '',
                `${transaction.referenceId ?? transaction.trxId ?? ''} ID copied'`
              )
            }
            className='flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/15'
          >
            <Copy className='h-3.5 w-3.5' />
            {t('card.copyTrxId')}
          </button>
        )}
      </div>

      <button
        type='button'
        onClick={onToggle}
        className='mt-4 flex w-full items-center justify-between rounded-xl bg-[#0c1612] px-3 py-2 text-xs font-semibold text-white/70'
      >
        <span>
          {isExpanded ? t('card.hideDetails') : t('card.viewDetails')}
        </span>
        <ChevronDown
          className={cn(
            'h-4 w-4 transition-transform duration-200',
            isExpanded ? 'rotate-180' : ''
          )}
        />
      </button>

      {isExpanded && (
        <div className='mt-3 space-y-2 rounded-xl bg-[#0c1612] px-3 py-3 text-xs text-white/60'>
          <TransactionDetailRow
            label={t('details.trxId')}
            value={transaction.trxId}
          />
          <TransactionDetailRow
            label={t('details.providerId')}
            value={transaction.providerTxnId}
          />
          <TransactionDetailRow
            label={t('details.reference')}
            value={transaction.referenceId}
          />
          <TransactionDetailRow
            label={t('details.channel')}
            value={transaction.channel}
          />
          <TransactionDetailRow
            label={t('details.netAmount')}
            value={
              transaction.netAmount !== null
                ? `${transaction.netAmount.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })} ${transaction.currency}`
                : null
            }
          />
          <TransactionDetailRow
            label={t('details.balanceAfter')}
            value={
              transaction.balanceAfter !== null
                ? `${transaction.balanceAfter.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })} ${transaction.currency}`
                : null
            }
          />
          <TransactionDetailRow
            label={t('details.description')}
            value={transaction.description}
          />
        </div>
      )}
    </div>
  );
}

interface TransactionDetailRowProps {
  label: string;
  value: string | null | undefined;
}

function TransactionDetailRow({ label, value }: TransactionDetailRowProps) {
  return (
    <div className='flex items-start justify-between gap-3'>
      <span className='tracking-wide text-white/40 uppercase'>{label}</span>
      <span className='max-w-[70%] text-right text-white/70'>
        {value ? value : '—'}
      </span>
    </div>
  );
}

interface FilterPillProps {
  label: string;
  active: boolean;
  onClick: () => void;
}

function FilterPill({ label, active, onClick }: FilterPillProps) {
  return (
    <button
      type='button'
      onClick={onClick}
      className={cn(
        'rounded-full border px-3 py-1.5 text-[11px] font-semibold tracking-wide uppercase transition',
        active
          ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
          : 'border-white/10 bg-white/5 text-white/50 hover:text-white/80'
      )}
    >
      {label}
    </button>
  );
}
