'use client';

import {
  ArrowRight,
  BadgeCheck,
  Coins,
  Copy,
  History,
  Info,
  Share2,
  Shield,
  Sparkles as SparklesIcon,
  Star,
  Users,
  Zap
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import {
  ResponsiveModal,
  ResponsiveModalContent,
  ResponsiveModalDescription,
  ResponsiveModalHeader,
  ResponsiveModalTrigger
} from '@/components/ui/responsive-modal';
import { transferReferralWalletBalance } from '@/lib/actions/referral.action';
import { copyToClipboard } from '@/lib/copy';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { SocialShareCard } from './social-share-card';

interface BonusWalletCardProps {
  referralData: any;
}

export function BonusWalletCard({ referralData }: BonusWalletCardProps) {
  const t = useTranslations('BettingHomePage');
  const router = useRouter();
  const [isTransferring, setIsTransferring] = useState(false);
  const [copied, setCopied] = useState(false);
  const stats = referralData.stats;
  const referrals = referralData.referrals ?? [];

  const {
    totalEarnings,
    totalTransferred,
    referralWalletBalance,
    transferThreshold,
    pendingRewardsAmount,
    pendingRewardsCount,
    totalReferrals,
    pendingReferrals,
    activeReferrals,
    progressPercentage,
    canTransfer,
    minDepositAmount,
    rewardAmount
  } = stats;
  const formatCurrency = (value: number) =>
    `৳${Number(value || 0).toLocaleString()}`;
  const remainingToTransfer = Math.max(
    transferThreshold - referralWalletBalance,
    0
  );
  const heroChips = [
    {
      label: t('referral.hero.earnPerFriend', { amount: rewardAmount }),
      icon: <SparklesIcon className='h-4 w-4 text-emerald-200' />
    },
    {
      label: t('referral.hero.transferWhenWallet', {
        amount: transferThreshold.toLocaleString()
      }),
      icon: <Shield className='h-4 w-4 text-emerald-200' />
    },
    {
      label: t('referral.hero.friendsDeposit', {
        amount: minDepositAmount.toLocaleString()
      }),
      icon: <BadgeCheck className='h-4 w-4 text-emerald-200' />
    }
  ];
  // const overviewCards = [
  //   {
  //     label: t('referral.overview.totalReferrals'),
  //     value: totalReferrals,
  //     caption: t('referral.overview.earnedSoFar', {
  //       amount: formatCurrency(totalEarnings)
  //     }),
  //     icon: Users,
  //     accent: 'from-emerald-500/30 to-emerald-800/20',
  //     border: 'border-emerald-400/30'
  //   },
  //   {
  //     label: t('referral.overview.pendingRewards'),
  //     value: pendingReferrals,
  //     caption: t('referral.overview.waiting', {
  //       amount: formatCurrency(pendingRewardsAmount)
  //     }),
  //     icon: Clock,
  //     accent: 'from-amber-400/20 via-amber-500/10 to-amber-900/20',
  //     border: 'border-amber-300/30'
  //   },
  //   {
  //     label: t('referral.overview.activeTransfers'),
  //     value: activeReferrals,
  //     caption: t('referral.overview.movedToMainWallet', {
  //       amount: formatCurrency(totalTransferred)
  //     }),
  //     icon: LiaUserCheckSolid,
  //     accent: 'from-emerald-300/30 via-teal-500/10 to-cyan-600/20',
  //     border: 'border-cyan-300/30'
  //   }
  // ];
  const quickInsights = [
    {
      title: t('referral.insights.pendingRewards'),
      value: formatCurrency(pendingRewardsAmount),
      description:
        pendingRewardsCount > 0
          ? t('referral.insights.friendsMatched', {
              count: pendingRewardsCount,
              plural: pendingRewardsCount > 1 ? 's' : ''
            })
          : t('referral.insights.inviteMoreFriends')
    },
    {
      title: t('referral.wallet.referralWallet'),
      value: formatCurrency(referralWalletBalance),
      description: canTransfer
        ? t('referral.insights.walletReady')
        : t('referral.insights.needMoreToTransfer', {
            amount: formatCurrency(remainingToTransfer)
          })
    }
  ];
  const benefitsList = [
    {
      title: t('referral.benefits.instantTracking.title'),
      description: t('referral.benefits.instantTracking.description')
    },
    {
      title: t('referral.benefits.transparentRules.title'),
      description: t('referral.benefits.transparentRules.description', {
        amount: minDepositAmount.toLocaleString()
      })
    },
    {
      title: t('referral.benefits.fastPayouts.title'),
      description: t('referral.benefits.fastPayouts.description', {
        amount: transferThreshold.toLocaleString()
      })
    }
  ];
  const transferButtonLabel = isTransferring
    ? t('referral.wallet.transferring')
    : t('referral.wallet.transfer');

  const referralCode = referralData?.user?.myReferralCode;
  const referralLink = `https://www.betheven.com/auth/register/?ref=${referralCode}`;

  const handleCopyCode = async () => {
    await copyToClipboard(referralLink, t('referral.share.referralLinkCopied'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTransferBalance = async () => {
    if (isTransferring) return;
    if (!canTransfer) {
      toast.info(
        t('referral.wallet.needAmountToTransfer', {
          amount: transferThreshold.toLocaleString()
        })
      );
      return;
    }

    setIsTransferring(true);

    try {
      const result = await transferReferralWalletBalance();

      if (!result?.success) {
        toast.error(result?.message || t('referral.wallet.failedToTransfer'));
      } else {
        toast.success(
          t('referral.wallet.transferredToMainWallet', {
            amount: result.amount.toLocaleString()
          })
        );
        router.refresh();
      }
    } catch (err) {
      console.error('Transfer referral wallet error:', err);
      toast.error(t('referral.wallet.failedToTransfer'));
    } finally {
      setIsTransferring(false);
    }
  };

  const howItWorksSteps = [
    {
      step: 1,
      icon: <Users className='h-5 w-5' />,
      title: t('referral.howItWorks.shareYourCode.title'),
      description: t('referral.howItWorks.shareYourCode.description')
    },
    {
      step: 2,
      icon: <Star className='h-5 w-5' />,
      title: t('referral.howItWorks.theyDeposit.title'),
      description: t('referral.howItWorks.theyDeposit.description', {
        amount: minDepositAmount.toLocaleString()
      })
    },
    {
      step: 3,
      icon: <Coins className='h-5 w-5' />,
      title: t('referral.howItWorks.earnAndTransfer.title'),
      description: t('referral.howItWorks.earnAndTransfer.description', {
        rewardAmount,
        transferThreshold: transferThreshold.toLocaleString()
      })
    }
  ];

  return (
    <div className='space-y-4'>
      <section className='rounded-[16px] border border-white/5 bg-linear-to-br from-[#13281f] via-[#0a1712] to-[#0f3123] p-4 shadow-[0px_30px_80px_rgba(0,0,0,0.55)]'>
        <div className='grid grid-cols-1 gap-3'>
          <div className='space-y-2'>
            <div>
              <h1 className='mt-1 text-xl font-semibold text-white md:text-3xl'>
                {t('referral.hero.title')}
              </h1>
              <p className='text-sm text-emerald-100/70 md:text-base'>
                {t('referral.hero.description')}
              </p>
            </div>
            <div className='mt-2 flex flex-wrap gap-0.5'>
              {heroChips.map((chip) => (
                <span
                  key={chip.label}
                  className='flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/5 px-1.5 py-1 text-xs font-medium text-emerald-50'
                >
                  <span> {chip.icon}</span>
                  <span className='text-xs'> {chip.label}</span>
                </span>
              ))}
            </div>
          </div>
          <div className='rounded-2xl border border-white/10 bg-white/5 p-5 text-white backdrop-blur'>
            <p className='text-sm font-semibold text-white/80'>
              {t('referral.share.shareInstantly')}
            </p>
            <p className='text-xs text-white/60'>
              {t('referral.share.copyCodeOrOpen')}
            </p>
            <div className='mt-4 rounded-2xl border border-white/10 bg-black/30 p-4'>
              <p className='text-[11px] text-white/60 uppercase'>
                {t('referral.share.referralCode')}
              </p>
              <p className='mt-1 font-mono text-2xl font-semibold text-white'>
                {referralCode}
              </p>
            </div>
            <div className='mt-4 flex flex-col gap-3 sm:flex-row'>
              <button
                onClick={handleCopyCode}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-white/10 px-4 py-2 text-sm font-semibold transition-all active:scale-95 ${
                  copied
                    ? 'bg-emerald-500 text-white'
                    : 'bg-white/10 text-white'
                }`}
              >
                <Copy className='h-4 w-4' />
                {copied
                  ? t('referral.share.copied')
                  : t('referral.share.copyLink')}
              </button>
              <ResponsiveModal>
                <ResponsiveModalTrigger asChild>
                  <button className='inline-flex items-center justify-center rounded-2xl border border-white/10 px-4 py-2 text-sm font-semibold text-white transition-all active:scale-95'>
                    <Share2 className='h-4 w-4' />
                    {t('referral.share.shareKit')}
                  </button>
                </ResponsiveModalTrigger>
                <ResponsiveModalContent side='bottom'>
                  <ResponsiveModalHeader>
                    <ResponsiveModalDescription>
                      <SocialShareCard referralCode={referralCode} />
                    </ResponsiveModalDescription>
                  </ResponsiveModalHeader>
                </ResponsiveModalContent>
              </ResponsiveModal>
            </div>
            <p className='mt-3 truncate text-xs text-white/60'>
              {referralLink}
            </p>
          </div>
        </div>
      </section>

      <section className='grid grid-cols-1 gap-3'>
        <div className='relative overflow-hidden rounded-[16px] border border-emerald-500/20 bg-linear-to-br from-[#1f4c39] via-[#0d2a1f] to-[#05160f] p-4 text-white shadow-[0_25px_60px_rgba(4,12,9,0.8)] md:p-7'>
          <div className='relative z-10 flex flex-col gap-4'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-xs text-white/60 uppercase'>
                  Referral wallet
                </p>
                <p className='text-3xl font-semibold text-white md:text-4xl'>
                  {formatCurrency(referralWalletBalance)}
                </p>
              </div>
              <div className='rounded-2xl border border-white/10 bg-black/30 px-4 py-2 text-center text-xs text-white/70'>
                {t('referral.wallet.goal')}
                <div className='text-base font-semibold'>
                  {formatCurrency(transferThreshold)}
                </div>
              </div>
            </div>
            <div className='space-y-2'>
              <div className='flex items-center justify-between text-xs text-white/60'>
                <span>{t('referral.wallet.progressToNextTransfer')}</span>
                <span>{progressPercentage}%</span>
              </div>
              <div className='h-3 w-full overflow-hidden rounded-full bg-white/10'>
                <div
                  className='h-full rounded-full bg-linear-to-r from-emerald-400 to-green-500 transition-all'
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
              <p className='text-xs text-white/60'>
                {canTransfer
                  ? t('referral.wallet.canTransferNow')
                  : t('referral.wallet.needMoreToUnlock', {
                      amount: formatCurrency(remainingToTransfer)
                    })}
              </p>
            </div>
            <div className='flex flex-wrap gap-3'>
              <button
                onClick={handleTransferBalance}
                disabled={!canTransfer || isTransferring}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition-all ${
                  canTransfer && !isTransferring
                    ? 'bg-white text-emerald-900 active:scale-95'
                    : 'bg-white/10 text-white/60'
                }`}
              >
                <Zap className='h-4 w-4' />
                {transferButtonLabel}
              </button>
              <Link href='/referral/#history' className='flex-1'>
                <span className='inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 px-4 py-3 text-sm font-semibold text-white/80 transition-all hover:border-white/30'>
                  <History className='h-4 w-4' />
                  {t('referral.wallet.viewHistory')}
                </span>
              </Link>
            </div>
          </div>
          <div className='pointer-events-none absolute right-6 -bottom-10 text-7xl opacity-10'>
            <Coins className='h-20 w-20 text-white' />
          </div>
        </div>
        <div className='flex gap-2'>
          {quickInsights.map((insight) => (
            <div
              key={insight.title}
              className='rounded-[14px] border border-white/10 bg-white/5 p-4 text-white/80 backdrop-blur'
            >
              <p className='text-xs text-white/60'>{insight.title}</p>
              <p className='mt-2 mb-1 text-2xl font-semibold text-white'>
                {insight.value}
              </p>
              <p className='text-sm text-white/70'>{insight.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className='grid grid-cols-1 gap-3'>
        <div className='rounded-[16px] border border-cyan-500/20 bg-linear-to-br from-[#073248] via-[#041a27] to-[#062235] p-4 text-white'>
          <div className='flex items-center gap-2 text-white/80'>
            <SparklesIcon className='h-5 w-5 text-cyan-300' />
            <h3 className='text-lg font-semibold'>
              {t('referral.howItWorks.title')}
            </h3>
          </div>
          <p className='mt-2 text-sm text-white/70'>
            {t('referral.howItWorks.description')}
          </p>
          <div className='mt-2 space-y-2'>
            {howItWorksSteps.map((step, index) => (
              <div key={step.step} className='flex gap-2'>
                <div className='flex flex-col items-center gap-2'>
                  <div className='rounded-1.5xl border border-cyan-400/30 bg-cyan-400/10 p-2 text-white'>
                    <span>{step.icon}</span>
                  </div>
                  {index < howItWorksSteps.length - 1 && (
                    <div className='h-full w-px flex-1 bg-cyan-400/30' />
                  )}
                </div>
                <div className='flex-1'>
                  <p className='text-sm font-semibold text-white'>
                    {t('referral.howItWorks.step', { number: step.step })}
                  </p>
                  <p className='text-base font-semibold text-white'>
                    {step.title}
                  </p>
                  <p className='text-sm text-white/70'>{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className='rounded-[16px] border border-white/10 bg-white/5 p-4 text-white backdrop-blur'>
          <div className='flex items-center gap-2 text-white/80'>
            <Info className='h-5 w-5 text-emerald-300' />
            <h3 className='text-lg font-semibold'>
              {t('referral.benefitsAndFaqs.title')}
            </h3>
          </div>
          <p className='text-sm text-white/70'>
            {t('referral.benefitsAndFaqs.description')}
          </p>
          <div className='mt-2 space-y-2'>
            {benefitsList.map((benefit) => (
              <div
                key={benefit.title}
                className='rounded-[14px] border border-white/10 bg-black/20 p-4'
              >
                <p className='text-xs font-semibold text-white'>
                  {benefit.title}
                </p>
                <p className='text-xs text-white/70'>{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {pendingRewardsCount > 0 && (
        <section className='rounded-[16px] border border-emerald-400/30 bg-linear-to-br from-emerald-600/20 to-green-700/20 px-4 py-4 text-white shadow-[0_12px_30px_rgba(5,46,28,0.5)]'>
          <div className='mb-4'>
            <h3 className='text-lg font-semibold'>
              {t('referral.rewardsReady.title')}
            </h3>
            <p className='text-sm text-emerald-100/70'>
              {t('referral.rewardsReady.description', {
                amount: formatCurrency(pendingRewardsAmount),
                count: pendingRewardsCount,
                plural: pendingRewardsCount > 1 ? 's' : ''
              })}
            </p>
          </div>
          <button
            onClick={handleTransferBalance}
            disabled={!canTransfer || isTransferring}
            className={`flex w-full items-center justify-center gap-3 rounded-2xl py-4 text-base font-semibold transition-all ${
              isTransferring || !canTransfer
                ? 'cursor-not-allowed bg-white/20 text-white/60'
                : 'bg-linear-to-r from-emerald-400 to-emerald-600 text-emerald-950 active:scale-95'
            }`}
          >
            <ArrowRight className='h-5 w-5' />
            {isTransferring
              ? t('referral.wallet.transferring')
              : t('referral.rewardsReady.transferToMainWallet')}
            <span className='rounded-full bg-white/20 px-2 py-1 text-xs text-white'>
              {formatCurrency(pendingRewardsAmount)}
            </span>
          </button>
        </section>
      )}
    </div>
  );
}
