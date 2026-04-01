import { EmptyMuted } from '@/components/empty';
import { getMyAffiliateDashboardData } from '@/lib/actions/affiliate.actions';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import { EarningsCards } from './_components/earnings-cards';
import PromoCodeCopy from './_components/promo-code';
import QuickStart from './_components/quick-start';
import RecruitAffiliatesCard from './_components/recruit-affiliates-card';

export const metadata = {
  title: 'Affiliate - Dashboard'
};

export default async function DashboardPage() {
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

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://betheven.com';
  const affiliateRecruitLink = `${baseUrl}/apply/affiliate?ref=${data.marketer.promoCode}`;

  return (
    <div className='flex flex-col gap-5'>
      {/* Earnings Cards - MLB Style */}
      <EarningsCards
        availableToWithdraw={data.wallet.balance}
        totalEarned={data.wallet.totalEarned}
        yesterday={data.statistics.yesterday}
        currentMonth={data.statistics.currentMonth}
        last30Days={data.statistics.last30Days}
      />
      {/* Quick Start Cards */}
      <QuickStart
        referralCount={data.referrals.length}
        commissionPercentage={Number(data.marketer.commissionPercentage)}
        activeCount={
          data.referrals.filter((r) => r.referredUser.isActive).length
        }
      />
      {/* Promo Code Card */}
      <PromoCodeCopy
        promoCode={data.marketer.promoCode}
        referralLink={data.marketer.referralLink}
      />
      {/* Recruit Affiliates Card */}
      <RecruitAffiliatesCard affiliateRecruitLink={affiliateRecruitLink} />
    </div>
  );
}
