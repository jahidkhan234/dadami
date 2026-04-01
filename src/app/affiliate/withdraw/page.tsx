import { EmptyMuted } from '@/components/empty';
import PageContainer from '@/components/layout/page-container';
import { getMyAffiliateDashboardData } from '@/lib/actions/affiliate.actions';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import WithdrawPage from './_components/affiliate-withdraw-client';

export const metadata = {
  title: 'Affiliate - Withdraw'
};

export default async function AffiliateWithdrawPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const data = await getMyAffiliateDashboardData();

  if (!data.success) {
    return (
      <PageContainer>
        <EmptyMuted
          title='Affiliate dashboard unavailable'
          description={
            data.error === 'Unauthorized'
              ? 'Please sign in.'
              : 'You are not enrolled as an affiliate.'
          }
          showRefreshButton={false}
        />
      </PageContainer>
    );
  }

  return (
    <div>
      <WithdrawPage
        wallet={data.wallet}
        withdrawals={data.withdrawals}
        config={{
          canWithdrawToday: data.config.canWithdrawToday,
          canWithdrawNow: data.config.canWithdrawNow,
          minWithdrawAmount: data.config.minWithdrawAmount
        }}
      />
    </div>
  );
}
