'use client';

import { getAgentStats } from '@/lib/actions/agent.actions';
import { IconArrowDown, IconArrowUp, IconRefresh } from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { GrMoney } from 'react-icons/gr';

const statOptions = [
  { key: 'today', label: 'Today' },
  { key: 'week', label: 'Week' },
  { key: 'month', label: 'Month' },
  { key: 'all', label: 'All Time' }
];

interface AgentStats {
  totalDeposits: number;
  totalWithdrawals: number;
  totalCommission: number;
  depositCount: number;
  withdrawalCount: number;
  pendingWithdrawals: number;
  pendingTopUps: number;
}

interface BalanceCardsProps {
  agentId?: string;
}

const BalanceCards = ({ agentId }: BalanceCardsProps) => {
  const [selected, setSelected] = useState<'today' | 'week' | 'month' | 'all'>(
    'today'
  );
  const [stats, setStats] = useState<AgentStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const getTimePeriodLabel = (period: 'today' | 'week' | 'month' | 'all') => {
    switch (period) {
      case 'today':
        return 'Today';
      case 'week':
        return 'This Week';
      case 'month':
        return 'This Month';
      case 'all':
        return 'All Time';
      default:
        return period;
    }
  };

  const fetchStats = async (
    timePeriod: 'today' | 'week' | 'month' | 'all' = selected
  ) => {
    if (!agentId) {
      setError('Agent ID is required');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await getAgentStats(agentId, timePeriod);

      if (response.success && response.stats) {
        setStats(response.stats);
      } else {
        setError(response.error || 'Failed to fetch statistics');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [agentId]);

  const handleTimePeriodChange = (
    timePeriod: 'today' | 'week' | 'month' | 'all'
  ) => {
    setSelected(timePeriod);
    fetchStats(timePeriod);
  };

  // Show loading state
  if (loading) {
    return (
      <div className='grid w-full grid-cols-3 gap-2'>
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className='animate-pulse rounded-xl border-gray-200 bg-gray-50 p-2 shadow-sm'
          >
            <div className='flex flex-row items-center gap-2'>
              <div className='h-8 w-8 rounded-full bg-gray-200 p-2'></div>
              <div className='h-4 w-8 rounded bg-gray-200'></div>
            </div>
            <div className='mt-2'>
              <div className='h-6 w-20 rounded bg-gray-200'></div>
              <div className='mt-1.5 h-3 w-16 rounded bg-gray-200'></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className='grid w-full grid-cols-3 gap-2'>
        <div className='col-span-3 rounded-xl border-red-200 bg-red-50 p-4 shadow-sm'>
          <div className='flex items-center justify-between'>
            <div className='text-sm text-red-800'>
              Error loading statistics: {error}
            </div>
            <button
              onClick={() => fetchStats(selected)}
              className='flex items-center gap-1 rounded-md bg-red-100 px-2 py-1 text-xs text-red-700 hover:bg-red-200'
            >
              <IconRefresh className='size-3' />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Show empty state if no stats
  if (!stats) {
    return (
      <div className='grid w-full grid-cols-3 gap-2'>
        <div className='col-span-3 rounded-xl border-gray-200 bg-gray-50 p-4 shadow-sm'>
          <div className='flex items-center justify-between'>
            <div className='text-sm text-gray-600'>No statistics available</div>
            <button
              onClick={() => fetchStats(selected)}
              className='flex items-center gap-1 rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-700 hover:bg-gray-200'
            >
              <IconRefresh className='size-3' />
              Refresh
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='space-y-2'>
      {/* Time Period Selector and Refresh Button */}
      <div className='flex items-center justify-between'>
        {/* Time Period Selector */}
        <div className='flex gap-1 rounded-lg bg-gray-100 p-1'>
          {statOptions.map((option) => (
            <button
              key={option.key}
              onClick={() =>
                handleTimePeriodChange(
                  option.key as 'today' | 'week' | 'month' | 'all'
                )
              }
              disabled={loading}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors disabled:opacity-50 ${
                selected === option.key
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        {/* Refresh Button */}
        <button
          onClick={() => fetchStats()}
          disabled={loading}
          className='flex items-center gap-1 rounded-md bg-blue-100 px-3 py-1 text-xs text-blue-700 hover:bg-blue-200 disabled:opacity-50'
        >
          <IconRefresh className={`size-3 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className='grid w-full grid-cols-3 gap-2'>
        {/* Deposits Card */}
        <div className='rounded-xl border-green-200 bg-green-50 p-2 shadow-sm'>
          <div className='flex flex-row items-center gap-2'>
            <span className='rounded-full bg-green-100 p-2'>
              <IconArrowDown className='size-4 text-green-600' />
            </span>
            <div className='flex flex-col'>
              <span className='text-lg font-semibold text-green-800'>DP</span>
              <span className='text-xs text-green-600'>
                {getTimePeriodLabel(selected)}
              </span>
            </div>
          </div>
          <div className='mt-2'>
            <div className='text-md font-bold text-green-900'>
              {stats.totalDeposits.toLocaleString('en-IN', {
                minimumFractionDigits: 1
              })}{' '}
              <span className='text-xs'>BDT</span>
            </div>
            <div className='mt-1.5 flex items-center justify-between text-xs'>
              <span className='text-gray-500'>
                {stats.depositCount} transactions
              </span>
              {stats.pendingWithdrawals > 0 && (
                <span className='rounded-full bg-orange-100 px-2 py-0.5 text-orange-700'>
                  {stats.pendingWithdrawals} pending
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Withdrawals Card */}
        <div className='rounded-xl border-blue-200 bg-blue-50 p-2 shadow-sm'>
          <div className='flex flex-row items-center gap-2'>
            <span className='rounded-full bg-blue-100 p-2'>
              <IconArrowUp className='size-4 text-blue-600' />
            </span>
            <div className='flex flex-col'>
              <span className='text-lg font-semibold text-blue-800'>WD</span>
              <span className='text-xs text-blue-600'>
                {getTimePeriodLabel(selected)}
              </span>
            </div>
          </div>
          <div className='mt-2'>
            <div className='text-md font-bold text-blue-900'>
              {stats.totalWithdrawals.toLocaleString('en-IN', {
                minimumFractionDigits: 1
              })}{' '}
              <span className='text-xs'>BDT</span>
            </div>
            <div className='mt-1.5 flex items-center text-xs'>
              <span className='text-gray-500'>
                {stats.withdrawalCount} transactions
              </span>
            </div>
          </div>
        </div>

        {/* Commission Card */}
        <div className='rounded-xl border-yellow-200 bg-yellow-50 p-2 shadow-sm'>
          <div className='flex flex-row items-center gap-2'>
            <span className='rounded-full bg-yellow-200 p-2'>
              <GrMoney className='size-4 text-yellow-700' />
            </span>
            <div className='flex flex-col'>
              <span className='text-lg font-semibold text-yellow-900'>COM</span>
              <span className='text-xs text-yellow-600'>
                {getTimePeriodLabel(selected)}
              </span>
            </div>
          </div>
          <div className='mt-2'>
            <div className='text-md font-bold text-yellow-800'>
              {stats.totalCommission.toLocaleString('en-IN', {
                minimumFractionDigits: 2
              })}{' '}
              <span className='text-xs'>BDT</span>
            </div>
            <div className='mt-1.5 flex items-center justify-between text-xs'>
              <span className='text-gray-500'>Total earned</span>
              {stats.pendingTopUps > 0 && (
                <span className='rounded-full bg-purple-100 px-2 py-0.5 text-purple-700'>
                  {stats.pendingTopUps} pending
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BalanceCards;
