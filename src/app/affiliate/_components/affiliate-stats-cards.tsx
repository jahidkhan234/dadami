'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

type AffiliateStatsCardsProps = {
  wallet: {
    balance: number;
    totalEarned: number;
  };
  referralsCount: number;
};

export function AffiliateStatsCards({
  wallet,
  referralsCount
}: AffiliateStatsCardsProps) {
  return (
    <div className='grid grid-cols-2 gap-3 sm:grid-cols-3'>
      <Card>
        <CardHeader className='pb-2'>
          <CardTitle className='text-sm'>Balance</CardTitle>
        </CardHeader>
        <CardContent>
          <div
            className={`text-xl font-bold ${
              wallet.balance >= 0 ? 'text-green-500' : 'text-red-500'
            }`}
          >
            ৳{wallet.balance.toLocaleString()}
          </div>
          <div className='text-muted-foreground text-xs'>
            {wallet.balance < 0 ? 'Negative balance' : 'Available balance'}
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className='pb-2'>
          <CardTitle className='text-sm'>Earned</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='text-xl font-bold'>
            ৳{wallet.totalEarned.toLocaleString()}
          </div>
          <div className='text-muted-foreground text-xs'>Total earned</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className='pb-2'>
          <CardTitle className='text-sm'>Referrals</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='text-xl font-bold'>{referralsCount}</div>
          <div className='text-muted-foreground text-xs'>Referred users</div>
        </CardContent>
      </Card>
    </div>
  );
}
