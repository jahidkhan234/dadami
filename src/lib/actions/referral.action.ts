'use server';

import {
  Channel,
  Currency,
  Prisma,
  TransactionStatus,
  TransactionType,
  WalletStatus
} from '@prisma/client';
import { auth } from 'auth';
import { revalidatePath } from 'next/cache';
import { prisma } from '../db';
import { generateTransactionId } from '../utils';

type ReferralSettings = {
  rewardAmount: number;
  minDepositAmount: number;
  transferThreshold: number;
  rewardCurrency: Currency;
};

const DEFAULT_REFERRAL_SETTINGS: ReferralSettings = {
  rewardAmount: 50,
  minDepositAmount: 500,
  transferThreshold: 300,
  rewardCurrency: Currency.BDT
};

function decimalToNumber(value?: Prisma.Decimal | number | null, fallback = 0) {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'number') return value;
  if ('toNumber' in value) {
    return value.toNumber();
  }
  return fallback;
}

async function getReferralSettings(): Promise<ReferralSettings> {
  const config = await prisma.referralConfig.findFirst({
    orderBy: { createdAt: 'desc' }
  });

  if (!config) {
    return DEFAULT_REFERRAL_SETTINGS;
  }

  return {
    rewardAmount: decimalToNumber(
      config.rewardAmount,
      DEFAULT_REFERRAL_SETTINGS.rewardAmount
    ),
    minDepositAmount: decimalToNumber(
      config.minDepositAmount,
      DEFAULT_REFERRAL_SETTINGS.minDepositAmount
    ),
    transferThreshold: decimalToNumber(
      config.transferThreshold,
      DEFAULT_REFERRAL_SETTINGS.transferThreshold
    ),
    rewardCurrency:
      config.rewardCurrency ?? DEFAULT_REFERRAL_SETTINGS.rewardCurrency
  };
}

async function syncPendingReferralsForUser(referrerId: string) {
  const pendingReferrals = await prisma.referral.findMany({
    where: {
      referrerId,
      status: 'PENDING'
    },
    select: {
      id: true,
      referredUserId: true,
      createdAt: true
    }
  });

  if (pendingReferrals.length === 0) return;

  const settings = await getReferralSettings();

  for (const referral of pendingReferrals) {
    // Find the FIRST deposit of the referred user (ordered by createdAt ASC)
    const firstDeposit = await prisma.transaction.findFirst({
      where: {
        userId: referral.referredUserId,
        type: TransactionType.DEPOSIT,
        status: TransactionStatus.SUCCESS,
        createdAt: {
          gte: referral.createdAt // Only deposits after referral was created
        }
      },
      orderBy: { createdAt: 'asc' }
    });

    // Only award if the FIRST deposit is >= minDepositAmount
    if (firstDeposit) {
      const firstDepositAmount = decimalToNumber(firstDeposit.amount);
      if (firstDepositAmount >= settings.minDepositAmount) {
        await processReferralReward(
          referral.referredUserId,
          firstDepositAmount,
          { skipRevalidate: true }
        );
      }
    }
  }
}

export async function getReferralData() {
  const session = await auth();

  if (!session) {
    return { error: 'Unauthorized' };
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      myReferralCode: true,
      name: true
    }
  });

  await syncPendingReferralsForUser(session.user.id);

  const [referrals, referralWallet, settings] = await Promise.all([
    prisma.referral.findMany({
      where: { referrerId: session.user.id },
      include: {
        referredUser: {
          select: {
            name: true,
            username: true,
            createdAt: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.referralWallet.findUnique({
      where: { userId: session.user.id }
    }),
    getReferralSettings()
  ]);

  const walletBalance = decimalToNumber(referralWallet?.balance);
  const totalEarnings = decimalToNumber(referralWallet?.totalEarned);
  const totalTransferred = decimalToNumber(referralWallet?.totalTransferred);

  const pendingRewardsAmount = referrals
    .filter((r) => r.status === 'REWARDED' && !r.claimed)
    .reduce((sum, r) => sum + Number(r.rewardAmount || 0), 0);

  const stats = {
    totalReferrals: referrals.length,
    activeReferrals: referrals.filter((r) => r.status === 'CLAIMED').length,
    pendingReferrals: referrals.filter((r) => r.status === 'PENDING').length,
    pendingRewardsCount: referrals.filter((r) => r.status === 'REWARDED')
      .length,
    pendingRewardsAmount,
    totalEarnings,
    totalTransferred,
    referralWalletBalance: walletBalance,
    transferThreshold: settings.transferThreshold,
    canTransfer: walletBalance >= settings.transferThreshold,
    minDepositAmount: settings.minDepositAmount,
    rewardAmount: settings.rewardAmount,
    rewardCurrency: settings.rewardCurrency,
    progressPercentage:
      settings.transferThreshold > 0
        ? Math.min(
            100,
            Math.floor((walletBalance / settings.transferThreshold) * 100)
          )
        : 0
  };

  // Convert all Decimal fields in referrals to numbers for client components
  const serializedReferrals = referrals.map((referral) => ({
    ...referral,
    rewardAmount: decimalToNumber(referral.rewardAmount),
    createdAt: referral.createdAt.toISOString(),
    updatedAt: referral.updatedAt.toISOString(),
    claimedAt: referral.claimedAt?.toISOString() || null,
    referredUser: {
      ...referral.referredUser,
      createdAt: referral.referredUser.createdAt.toISOString()
    }
  }));

  // Serialize referralWallet to convert Decimal fields to numbers
  const serializedReferralWallet = referralWallet
    ? {
        ...referralWallet,
        balance: decimalToNumber(referralWallet.balance),
        totalEarned: decimalToNumber(referralWallet.totalEarned),
        totalTransferred: decimalToNumber(referralWallet.totalTransferred),
        lastRewardAt: referralWallet.lastRewardAt?.toISOString() || null,
        lastTransferAt: referralWallet.lastTransferAt?.toISOString() || null,
        createdAt: referralWallet.createdAt.toISOString(),
        updatedAt: referralWallet.updatedAt.toISOString()
      }
    : null;

  return {
    user,
    stats,
    referrals: serializedReferrals,
    settings,
    referralWallet: serializedReferralWallet
  };
}

type TransferReferralErrorCode =
  | 'unauthorized'
  | 'wallet_missing'
  | 'threshold_not_met'
  | 'server_error';

type TransferReferralResponse =
  | {
      success: true;
      amount: number;
      transactionId: string;
    }
  | {
      success: false;
      code: TransferReferralErrorCode;
      message: string;
    };

export async function transferReferralWalletBalance(): Promise<TransferReferralResponse> {
  const session = await auth();

  if (!session) {
    return {
      success: false,
      code: 'unauthorized',
      message: 'Please sign in to transfer referral balance.'
    };
  }

  const [wallet, referralWallet, settings] = await Promise.all([
    prisma.wallet.findUnique({
      where: { userId: session.user.id }
    }),
    prisma.referralWallet.findUnique({
      where: { userId: session.user.id }
    }),
    getReferralSettings()
  ]);

  if (!wallet) {
    return {
      success: false,
      code: 'wallet_missing',
      message: 'Main wallet not found. Please contact support.'
    };
  }

  const walletBalance = decimalToNumber(referralWallet?.balance);

  if (!referralWallet || walletBalance < settings.transferThreshold) {
    return {
      success: false,
      code: 'threshold_not_met',
      message: `You need at least ৳${settings.transferThreshold.toLocaleString()} in your referral wallet to transfer.`
    };
  }

  const amountToTransfer = walletBalance;
  try {
    const claimResult = await prisma.$transaction(async (tx) => {
      const transaction = await tx.transaction.create({
        data: {
          userId: session.user.id,
          type: TransactionType.BONUS,
          amount: amountToTransfer,
          status: TransactionStatus.SUCCESS,
          description: `Referral wallet transfer`,
          currency: settings.rewardCurrency,
          channel: Channel.SYSTEM,
          trxId: generateTransactionId(TransactionType.BONUS),
          referenceId: `referral-wallet-${session.user.id}`,
          commissionRate: 0,
          commissionAmount: 0,
          processedAt: new Date()
        }
      });

      await tx.wallet.update({
        where: { userId: session.user.id },
        data: {
          balance: { increment: amountToTransfer }
        }
      });

      await tx.referralWallet.update({
        where: { userId: session.user.id },
        data: {
          balance: { decrement: amountToTransfer },
          totalTransferred: {
            increment: amountToTransfer
          },
          lastTransferAt: new Date()
        }
      });

      await tx.referral.updateMany({
        where: {
          referrerId: session.user.id,
          status: 'REWARDED',
          claimed: false
        },
        data: {
          claimed: true,
          claimedAt: new Date(),
          status: 'CLAIMED',
          claimTransactionId: transaction.id
        }
      });

      return { transactionId: transaction.id };
    });

    revalidatePath('/referral');

    return {
      success: true,
      amount: amountToTransfer,
      transactionId: claimResult.transactionId
    };
  } catch (error) {
    console.error('transferReferralWalletBalance error', error);
    return {
      success: false,
      code: 'server_error',
      message:
        'Unable to transfer referral balance right now. Please try again.'
    };
  }
}

// This would be called when a referred user makes their first deposit
export async function processReferralReward(
  userId: string,
  depositAmount: number,
  options?: { skipRevalidate?: boolean }
) {
  if (!userId || depositAmount <= 0) {
    return { awarded: false, reason: 'invalid_input' };
  }

  const referral = await prisma.referral.findFirst({
    where: {
      referredUserId: userId,
      status: 'PENDING'
    }
  });

  if (!referral) {
    return { awarded: false, reason: 'no_pending_referral' };
  }

  const settings = await getReferralSettings();

  // Check if this is the FIRST deposit and if it qualifies
  // We need to find the very first successful deposit of this user
  const firstDeposit = await prisma.transaction.findFirst({
    where: {
      userId: userId,
      type: TransactionType.DEPOSIT,
      status: TransactionStatus.SUCCESS
    },
    orderBy: { createdAt: 'asc' }
  });

  // If no first deposit found yet, or first deposit is less than minimum, don't award
  if (!firstDeposit) {
    return { awarded: false, reason: 'no_deposit_found' };
  }

  const firstDepositAmount = decimalToNumber(firstDeposit.amount);

  // Only award if the FIRST deposit is >= minDepositAmount
  // Even if later deposits are >= minDepositAmount, we don't award if first was < minDepositAmount
  if (firstDepositAmount < settings.minDepositAmount) {
    return { awarded: false, reason: 'first_deposit_below_minimum' };
  }

  // Award the reward only if first deposit qualifies
  await prisma.$transaction(async (tx) => {
    await tx.referral.update({
      where: { id: referral.id },
      data: {
        rewardAmount: settings.rewardAmount,
        status: 'REWARDED',
        claimed: false
      }
    });

    await tx.referralWallet.upsert({
      where: { userId: referral.referrerId },
      update: {
        balance: { increment: settings.rewardAmount },
        totalEarned: { increment: settings.rewardAmount },
        lastRewardAt: new Date()
      },
      create: {
        userId: referral.referrerId,
        balance: settings.rewardAmount,
        totalEarned: settings.rewardAmount,
        totalTransferred: 0,
        status: WalletStatus.ACTIVE,
        lastRewardAt: new Date()
      }
    });
  });

  if (!options?.skipRevalidate) {
    revalidatePath('/referral');
  }

  return {
    awarded: true,
    amount: settings.rewardAmount
  };
}
