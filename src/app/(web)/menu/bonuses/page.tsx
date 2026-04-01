import {
  calculateAndAwardDailyLossBonus,
  cancelExpiredBonusTurnovers,
  claimBonus,
  ensureFirstDepositBonusForUser,
  syncGenericConfigBonusesForUser,
  transferBonusToMainWallet,
  updateSignupBonusPreference
} from '@/lib/actions/bonus.actions';
import { prisma } from '@/lib/db';
import {
  BonusSystemType,
  TransactionStatus,
  TransactionType
} from '@prisma/client';
import { auth } from 'auth';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import Header from '../../_components/header';
import { BonusSection, type SimpleBonus } from './_components/bonus-section';
import { BonusWalletCard } from './_components/bonus-wallet-card';
import { SignupBonusSelector } from './_components/signup-bonus-selector';

async function getBonusPageData(userId: string) {
  // Make sure global GENERIC bonus rules and first-deposit bonuses
  // and daily loss bonuses are materialized as per-user bonuses
  // based on current data.
  await Promise.all([
    syncGenericConfigBonusesForUser(userId),
    ensureFirstDepositBonusForUser(userId),
    calculateAndAwardDailyLossBonus(userId),
    cancelExpiredBonusTurnovers(userId)
  ]);

  const [wallet, bonusWallet, bonuses, bonusConfigs, user, hasDeposit] =
    await Promise.all([
      prisma.wallet.findUnique({
        where: { userId }
      }),
      prisma.bonusWallet.findUnique({
        where: { userId }
      }),
      prisma.bonus.findMany({
        where: {
          userId
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.bonusConfig.findMany({
        where: {
          isActive: true
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.user.findUnique({
        where: { id: userId },
        select: { selectedSignupBonus: true }
      }),
      prisma.transaction.findFirst({
        where: {
          userId,
          type: TransactionType.DEPOSIT,
          status: TransactionStatus.SUCCESS
        }
      })
    ]);

  return {
    mainBalance: wallet?.balance.toNumber() ?? 0,
    bonusBalance: bonusWallet?.balance.toNumber() ?? 0,
    selectedSignupBonus: user?.selectedSignupBonus ?? 'NONE',
    hasDeposited: !!hasDeposit,
    bonuses: bonuses.map((b) => ({
      id: b.id,
      title: b.title,
      amount: b.amount.toNumber(),
      targetWallet: b.targetWallet,
      expiresAt: b.expiresAt ? b.expiresAt.toISOString() : null,
      systemType: b.systemType,
      status: b.status
    }))
  };
}

export default async function BonusesPage() {
  const t = await getTranslations('BettingHomePage');
  const session = await auth();
  if (!session?.user?.id) {
    redirect('/auth/login');
  }

  const userId = session.user.id as string;
  const data = await getBonusPageData(userId);

  const firstDepositBonuses: SimpleBonus[] = data.bonuses
    .filter((b) => b.systemType === BonusSystemType.FIRST_DEPOSIT)
    .map((b) => ({
      id: b.id,
      title: b.title,
      amount: b.amount,
      targetWallet: b.targetWallet,
      expiresAt: b.expiresAt,
      status: b.status
    }));
  const dailyLossBonuses: SimpleBonus[] = data.bonuses
    .filter((b) => b.systemType === BonusSystemType.DAILY_LOSS)
    .map((b) => ({
      id: b.id,
      title: b.title,
      amount: b.amount,
      targetWallet: b.targetWallet,
      expiresAt: b.expiresAt,
      status: b.status
    }));
  const otherBonuses: SimpleBonus[] = data.bonuses
    .filter((b) => b.systemType === BonusSystemType.GENERIC)
    .map((b) => ({
      id: b.id,
      title: b.title,
      amount: b.amount,
      targetWallet: b.targetWallet,
      expiresAt: b.expiresAt,
      status: b.status
    }));

  const canTransfer =
    data.bonusBalance > 0 && (data.mainBalance <= 50 || data.mainBalance === 0);

  async function handleTransfer(formData: FormData) {
    'use server';
    await transferBonusToMainWallet(formData);
  }

  async function handleClaim(formData: FormData) {
    'use server';
    const bonusId = formData.get('bonusId') as string;
    await claimBonus(bonusId);
  }

  async function handleUpdateSignupBonus(formData: FormData) {
    'use server';
    await updateSignupBonusPreference(formData);
  }

  return (
    <div className='min-h-screen text-white'>
      <Header showNavigation={false} />
      <div className='mx-auto w-full max-w-2xl space-y-6 px-4 pt-4 pb-20'>
        {/* Signup Bonus Selector */}
        <SignupBonusSelector
          currentBonus={data.selectedSignupBonus}
          hasDeposited={data.hasDeposited}
          onUpdate={handleUpdateSignupBonus}
        />

        <BonusWalletCard
          mainBalance={data.mainBalance}
          bonusBalance={data.bonusBalance}
          canTransfer={canTransfer}
          onTransfer={handleTransfer}
        />

        <BonusSection
          title={t('bonuses.sections.firstDeposit.title')}
          badgeLabel={t('bonuses.sections.firstDeposit.badgeLabel')}
          badgeClassName='bg-yellow-500/90 text-black'
          badgeType='firstDeposit'
          bonuses={firstDepositBonuses}
          onClaim={handleClaim}
        />

        <BonusSection
          title={t('bonuses.sections.dailyLoss.title')}
          badgeLabel={t('bonuses.sections.dailyLoss.badgeLabel')}
          badgeClassName='bg-blue-500/90 text-white'
          badgeType='dailyLoss'
          bonuses={dailyLossBonuses}
          onClaim={handleClaim}
        />

        <BonusSection
          title={t('bonuses.sections.other.title')}
          badgeLabel={t('bonuses.sections.other.badgeLabel')}
          badgeClassName='bg-slate-700 text-white'
          badgeType='other'
          bonuses={otherBonuses}
          onClaim={handleClaim}
        />
      </div>
    </div>
  );
}
