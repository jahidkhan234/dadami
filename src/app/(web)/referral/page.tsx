import { getReferralData } from '@/lib/actions/referral.action';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import Header from '../_components/header';
import { BonusWalletCard } from './_components/how-it-works-card';
import { ReferralHistoryCard } from './_components/referral-history-card';
import { ReferralPoster } from './_components/referral-poster';

export default async function ReferralPage() {
  const session = await auth();

  const referralData = await getReferralData();
  type HistoryStats = {
    transferThreshold: number;
    minDepositAmount: number;
    rewardAmount: number;
    pendingRewardsCount: number;
    pendingRewardsAmount: number;
  };
  const historyStats: HistoryStats = {
    transferThreshold: referralData?.stats?.transferThreshold ?? 0,
    minDepositAmount: referralData?.stats?.minDepositAmount ?? 0,
    rewardAmount: referralData?.stats?.rewardAmount ?? 0,
    pendingRewardsCount: referralData?.stats?.pendingRewardsCount ?? 0,
    pendingRewardsAmount: referralData?.stats?.pendingRewardsAmount ?? 0
  };

  if (!session?.user?.id) {
    redirect('/auth/login');
  }
  if (referralData.error) {
    redirect('/auth/login');
  }
  return (
    <div>
      <Header showNavigation={false} />
      <div className='container mx-auto space-y-4 overflow-hidden px-2 pb-16'>
        <ReferralPoster />
        <BonusWalletCard referralData={referralData} />
        <ReferralHistoryCard
          referrals={referralData.referrals || ([] as any)}
          stats={historyStats}
        />
      </div>
    </div>
  );
}
