import { EmptyMuted } from '@/components/empty';
import { getMyAffiliateDashboardData } from '@/lib/actions/affiliate.actions';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import { AffiliateEarningsClient } from './_components/affiliate-earnings-client';

export const metadata = {
  title: 'Affiliate - Earnings'
};

export default async function AffiliateEarningsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const data = await getMyAffiliateDashboardData();

  if (!data.success) {
    return (
      <div>
        <EmptyMuted
          title='Affiliate dashboard unavailable'
          description={
            data.error === 'Unauthorized'
              ? 'Please sign in.'
              : 'You are not enrolled as an affiliate.'
          }
          showRefreshButton={false}
        />
      </div>
    );
  }

  return (
    <div>
      <AffiliateEarningsClient
        marketer={data.marketer}
        wallet={data.wallet}
        // Daily stats can be wired here in the future when available from the backend.
        dailyStats={[]}
      />
    </div>
  );
}
