'use client';

import { Badge } from '@/components/ui/badge';
import { format, parseISO } from 'date-fns';
import { TrendingUp, Wallet } from 'lucide-react';

type AffiliateEarningsClientProps = {
  marketer: {
    userName: string | null;
    userImage: string | null;
    status: string;
    weeklyEarnings: number;
  };
  wallet: {
    balance: number;
    totalEarned: number;
    totalWithdrawn: number;
  };
  dailyStats?: Array<{
    id: string;
    statDate: string;
    totalNetLoss: number;
    commission: number;
    status: string;
  }>;
};

export function AffiliateEarningsClient({
  marketer,
  wallet,
  dailyStats
}: AffiliateEarningsClientProps) {
  const stats = dailyStats ?? [];

  return (
    <div className='flex flex-col gap-4'>
      <div>
        <h1 className='text-foreground font-sans text-xl font-bold'>
          Earnings
        </h1>
        <p className='text-muted-foreground font-sans text-xs'>
          Your commission history
        </p>
      </div>

      {/* Summary */}
      <div className='grid grid-cols-2 gap-3'>
        <div className='bg-card rounded-xl p-4 shadow-sm'>
          <Wallet
            className={`mb-1 h-4 w-4 ${wallet.balance >= 0 ? 'text-emerald-600' : 'text-red-600'}`}
          />
          <p
            className={`font-sans text-lg font-bold ${
              wallet.balance >= 0 ? 'text-emerald-600' : 'text-red-600'
            }`}
          >
            ৳{wallet.balance.toFixed(2)}
          </p>
          <p className='text-muted-foreground font-sans text-[10px]'>
            Available
          </p>
        </div>
        <div className='bg-card rounded-xl p-4 shadow-sm'>
          <TrendingUp className='mb-1 h-4 w-4 text-amber-300' />
          <p className='font-sans text-lg font-bold text-amber-300'>
            ৳{wallet.totalEarned.toFixed(2)}
          </p>
          <p className='text-muted-foreground font-sans text-[10px]'>
            Total Earned
          </p>
        </div>
      </div>

      {/* Daily Stats */}
      <div>
        <h2 className='text-foreground mb-3 font-sans text-sm font-semibold'>
          Daily Breakdown
        </h2>
        {stats.length === 0 ? (
          <p className='text-muted-foreground font-sans text-xs'>
            No daily earnings data available yet.
          </p>
        ) : (
          <div className='flex flex-col gap-2'>
            {stats.map((stat) => (
              <div
                key={stat.id}
                className='bg-card flex items-center justify-between rounded-xl px-4 py-3 shadow-sm'
              >
                <div>
                  <p className='text-card-foreground font-sans text-sm font-medium'>
                    {format(parseISO(stat.statDate), 'MMM dd')}
                  </p>
                  <p className='text-muted-foreground font-sans text-[10px]'>
                    Net Loss: ৳{stat.totalNetLoss.toFixed(2)}
                  </p>
                </div>
                <div className='flex items-center gap-2'>
                  <p className='font-sans text-sm font-bold text-emerald-600'>
                    +৳{stat.commission.toFixed(2)}
                  </p>
                  <Badge className='bg-emerald-50 font-sans text-[9px] text-emerald-700'>
                    {stat.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
