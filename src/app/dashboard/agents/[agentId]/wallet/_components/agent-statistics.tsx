'use client';

import { EmptyMuted } from '@/components/empty';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';

import { getAgentStats } from '@/lib/actions/agent.actions';
import { User } from '@prisma/client';
import {
  CheckCircle,
  Clock,
  DollarSign,
  Loader2,
  TrendingDown,
  TrendingUp
} from 'lucide-react';
import { useEffect, useState } from 'react';

interface AgentStats {
  totalDeposits: number;
  totalWithdrawals: number;
  totalCommission: number;
  depositCount: number;
  withdrawalCount: number;
  pendingWithdrawals: number;
  pendingTopUps: number;
}

interface AgentStatisticsProps {
  agent: User;
  agentId: string;
}

export function AgentStatistics({ agent, agentId }: AgentStatisticsProps) {
  const [stats, setStats] = useState<AgentStats>({
    totalDeposits: 0,
    totalWithdrawals: 0,
    totalCommission: 0,
    depositCount: 0,
    withdrawalCount: 0,
    pendingWithdrawals: 0,
    pendingTopUps: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  const fetchStats = async () => {
    setIsLoading(true);
    try {
      const result = await getAgentStats(agentId);
      if (result.success) {
        setStats(result.stats);
      }
    } catch (error) {
      console.error('Failed to fetch agent stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [agent]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-BD', {
      style: 'currency',
      currency: 'BDT',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getNetBalance = () => {
    return stats.totalDeposits - stats.totalWithdrawals;
  };

  const getCommissionRate = () => {
    if (stats.totalDeposits === 0) return 0;
    return ((stats.totalCommission / stats.totalDeposits) * 100).toFixed(2);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <TrendingUp className='h-5 w-5' />
            <span className='text-lg font-light'>
              Agent <span className='font-medium'>{agent.name}'s</span>{' '}
              Statistics
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='flex items-center justify-center py-8'>
            <EmptyMuted
              icon={<Loader2 className='h-6 w-6 animate-spin' />}
              title='Loading statistics...'
              description='Please wait while we load the statistics...'
            />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <TrendingUp className='h-5 w-5' />
          <span className='text-lg font-light'>
            Agent <span className='font-medium'>{agent.name}'s</span> Statistics
          </span>
        </CardTitle>
        <CardDescription>
          Performance metrics and transaction overview
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4'>
          {/* Total Deposits */}
          <div className='space-y-2'>
            <div className='flex items-center gap-2'>
              <TrendingDown className='h-4 w-4 text-green-600' />
              <span className='text-sm font-medium text-gray-600'>
                Total Deposits
              </span>
            </div>
            <div className='text-2xl font-bold text-green-600'>
              {formatCurrency(stats.totalDeposits)}
            </div>
            <div className='text-sm text-gray-500'>
              {stats.depositCount} transactions
            </div>
          </div>

          {/* Total Withdrawals */}
          <div className='space-y-2'>
            <div className='flex items-center gap-2'>
              <TrendingUp className='h-4 w-4 text-red-600' />
              <span className='text-sm font-medium text-gray-600'>
                Total Withdrawals
              </span>
            </div>
            <div className='text-2xl font-bold text-red-600'>
              {formatCurrency(stats.totalWithdrawals)}
            </div>
            <div className='text-sm text-gray-500'>
              {stats.withdrawalCount} transactions
            </div>
          </div>

          {/* Net Balance */}
          <div className='space-y-2'>
            <div className='flex items-center gap-2'>
              <DollarSign className='h-4 w-4 text-blue-600' />
              <span className='text-sm font-medium text-gray-600'>
                Net Balance
              </span>
            </div>
            <div
              className={`text-2xl font-bold ${getNetBalance() >= 0 ? 'text-green-600' : 'text-red-600'}`}
            >
              {formatCurrency(getNetBalance())}
            </div>
            <div className='text-sm text-gray-500'>Deposits - Withdrawals</div>
          </div>

          {/* Total Commission */}
          <div className='space-y-2'>
            <div className='flex items-center gap-2'>
              <TrendingUp className='h-4 w-4 text-purple-600' />
              <span className='text-sm font-medium text-gray-600'>
                Total Commission
              </span>
            </div>
            <div className='text-2xl font-bold text-purple-600'>
              {formatCurrency(stats.totalCommission)}
            </div>
            <div className='text-sm text-gray-500'>
              {getCommissionRate()}% of deposits
            </div>
          </div>
        </div>

        {/* Pending Operations */}
        <div className='mt-8 grid grid-cols-1 gap-4 md:grid-cols-2'>
          <div className='space-y-2'>
            <div className='flex items-center gap-2'>
              <Clock className='h-4 w-4 text-orange-600' />
              <span className='text-sm font-medium text-gray-600'>
                Pending Withdrawals
              </span>
            </div>
            <div className='flex items-center gap-2'>
              <div className='text-2xl font-bold text-orange-600'>
                {stats.pendingWithdrawals}
              </div>
              <Badge
                variant='secondary'
                className='bg-orange-100 text-orange-800'
              >
                Awaiting Processing
              </Badge>
            </div>
          </div>

          <div className='space-y-2'>
            <div className='flex items-center gap-2'>
              <CheckCircle className='h-4 w-4 text-blue-600' />
              <span className='text-sm font-medium text-gray-600'>
                Pending Top-ups
              </span>
            </div>
            <div className='flex items-center gap-2'>
              <div className='text-2xl font-bold text-blue-600'>
                {stats.pendingTopUps}
              </div>
              <Badge variant='secondary' className='bg-blue-100 text-blue-800'>
                Awaiting Verification
              </Badge>
            </div>
          </div>
        </div>

        {/* Performance Summary */}
        <div className='mt-8 rounded-lg bg-gray-50 p-4'>
          <h4 className='mb-2 font-medium text-gray-900'>
            Performance Summary
          </h4>
          <div className='grid grid-cols-1 gap-4 text-sm md:grid-cols-3'>
            <div>
              <span className='text-gray-600'>Average Deposit:</span>
              <span className='ml-2 font-medium'>
                {stats.depositCount > 0
                  ? formatCurrency(stats.totalDeposits / stats.depositCount)
                  : formatCurrency(0)}
              </span>
            </div>
            <div>
              <span className='text-gray-600'>Average Withdrawal:</span>
              <span className='ml-2 font-medium'>
                {stats.withdrawalCount > 0
                  ? formatCurrency(
                      stats.totalWithdrawals / stats.withdrawalCount
                    )
                  : formatCurrency(0)}
              </span>
            </div>
            <div>
              <span className='text-gray-600'>Commission Rate:</span>
              <span className='ml-2 font-medium'>{getCommissionRate()}%</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
