import { EmptyMuted } from '@/components/empty';
import { getMyAffiliateDashboardData } from '@/lib/actions/affiliate.actions';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import AffiliateUsersClient from './_components/affiliate-users-client';

export const metadata = {
  title: 'Affiliate - Users'
};

export default async function AffiliateUsersPage() {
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
      <AffiliateUsersClient referrals={data.referrals} />
    </div>
  );
}
