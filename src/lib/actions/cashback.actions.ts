'use server';

import {
  BonusCategory,
  BonusStatus,
  BonusSystemType,
  BonusType,
  TransactionStatus,
  TransactionType
} from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { prisma } from '../db';

/**
 * Calculate and award cashback bonus for all eligible users.
 * This should be run daily (e.g., via cron job at 12:00 AM)
 *
 * Cashback rules:
 * - 5% of yesterday's net loss
 * - 100% turnover requirement before withdrawal
 * - Loss = Total Bets - Total Wins
 * - Only applies if net loss > 0
 */
export async function processDailyCashbackBonuses() {
  const now = new Date();

  // Get yesterday's date range
  const yesterdayStart = new Date(now);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);
  yesterdayStart.setHours(0, 0, 0, 0);

  const yesterdayEnd = new Date(now);
  yesterdayEnd.setDate(yesterdayEnd.getDate() - 1);
  yesterdayEnd.setHours(23, 59, 59, 999);

  // Get cashback config from system settings
  const cashbackPercentSetting = await prisma.systemConfig.findUnique({
    where: { key: 'cashback_percentage' }
  });

  const cashbackPercent = cashbackPercentSetting
    ? parseFloat(cashbackPercentSetting.value)
    : 5; // Default 5%

  // Find all users who had activity yesterday
  const usersWithBets = await prisma.gamePlay.findMany({
    where: {
      createdAt: {
        gte: yesterdayStart,
        lte: yesterdayEnd
      }
    },
    select: {
      userId: true
    },
    distinct: ['userId']
  });

  const processedUsers: string[] = [];
  const errors: string[] = [];

  for (const { userId } of usersWithBets) {
    try {
      // Check if cashback already awarded for this user today
      const existingCashback = await prisma.bonus.findFirst({
        where: {
          userId,
          type: BonusType.CASHBACK,
          createdAt: {
            gte: new Date(now.setHours(0, 0, 0, 0))
          }
        }
      });

      if (existingCashback) {
        continue; // Already awarded today
      }

      // Calculate yesterday's total bets and wins from main wallet
      const [totalBets, totalWins] = await Promise.all([
        prisma.transaction.aggregate({
          where: {
            userId,
            type: TransactionType.BET,
            status: TransactionStatus.SUCCESS,
            createdAt: {
              gte: yesterdayStart,
              lte: yesterdayEnd
            }
          },
          _sum: {
            amount: true
          }
        }),
        prisma.transaction.aggregate({
          where: {
            userId,
            type: TransactionType.WIN,
            status: TransactionStatus.SUCCESS,
            createdAt: {
              gte: yesterdayStart,
              lte: yesterdayEnd
            }
          },
          _sum: {
            amount: true
          }
        })
      ]);

      const betsAmount = totalBets._sum.amount?.toNumber() || 0;
      const winsAmount = totalWins._sum.amount?.toNumber() || 0;
      const netLoss = betsAmount - winsAmount;

      // Only award cashback if there's a net loss
      if (netLoss <= 0) {
        continue;
      }

      const cashbackAmount = netLoss * (cashbackPercent / 100);

      // Minimum cashback threshold (e.g., 10 BDT)
      const minCashbackSetting = await prisma.systemConfig.findUnique({
        where: { key: 'cashback_min_amount' }
      });
      const minCashback = minCashbackSetting
        ? parseFloat(minCashbackSetting.value)
        : 10;

      if (cashbackAmount < minCashback) {
        continue;
      }

      // Get user's wallet to add cashback to main balance
      const wallet = await prisma.wallet.findUnique({
        where: { userId }
      });

      if (!wallet) {
        continue;
      }

      // Create cashback bonus and add to main balance
      await prisma.$transaction(async (tx) => {
        // Add to main wallet
        await tx.wallet.update({
          where: { userId },
          data: {
            balance: {
              increment: cashbackAmount
            }
          }
        });

        // Create bonus record
        await tx.bonus.create({
          data: {
            userId,
            type: BonusType.CASHBACK,
            systemType: BonusSystemType.CASHBACK,
            category: BonusCategory.GENERAL,
            title: `Cashback - ${cashbackPercent}% of yesterday's loss`,
            amount: new Decimal(cashbackAmount),
            percentage: new Decimal(cashbackPercent),
            status: BonusStatus.CLAIMED,
            requiresTurnover: true,
            turnoverMultiplier: new Decimal(1), // 100% turnover = 1x
            claimedAt: new Date(),
            notes: `Net loss: ${netLoss.toFixed(2)}, Cashback: ${cashbackAmount.toFixed(2)}`
          }
        });

        // Create turnover requirement
        const depositTx = await tx.transaction.findFirst({
          where: {
            userId,
            type: TransactionType.DEPOSIT,
            status: TransactionStatus.SUCCESS
          },
          orderBy: { createdAt: 'desc' }
        });

        if (depositTx) {
          await tx.turnoverRequirement.create({
            data: {
              userId,
              depositTransactionId: depositTx.id,
              requiredAmount: new Decimal(cashbackAmount), // 100% turnover = 1x
              fulfilledAmount: new Decimal(0),
              multiplier: 1,
              currency: wallet.currency,
              status: 'PENDING',
              isBonusTurnover: true
            }
          });
        }
      });

      processedUsers.push(userId);
    } catch (error) {
      errors.push(`User ${userId}: ${error}`);
    }
  }

  return {
    success: true,
    processedCount: processedUsers.length,
    errors
  };
}

/**
 * Calculate cashback for a specific user (for display purposes)
 */
export async function calculateUserCashback(userId: string) {
  const now = new Date();

  // Get yesterday's date range
  const yesterdayStart = new Date(now);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);
  yesterdayStart.setHours(0, 0, 0, 0);

  const yesterdayEnd = new Date(now);
  yesterdayEnd.setDate(yesterdayEnd.getDate() - 1);
  yesterdayEnd.setHours(23, 59, 59, 999);

  const cashbackPercentSetting = await prisma.systemConfig.findUnique({
    where: { key: 'cashback_percentage' }
  });

  const cashbackPercent = cashbackPercentSetting
    ? parseFloat(cashbackPercentSetting.value)
    : 5;

  const [totalBets, totalWins] = await Promise.all([
    prisma.transaction.aggregate({
      where: {
        userId,
        type: TransactionType.BET,
        status: TransactionStatus.SUCCESS,
        createdAt: {
          gte: yesterdayStart,
          lte: yesterdayEnd
        }
      },
      _sum: {
        amount: true
      }
    }),
    prisma.transaction.aggregate({
      where: {
        userId,
        type: TransactionType.WIN,
        status: TransactionStatus.SUCCESS,
        createdAt: {
          gte: yesterdayStart,
          lte: yesterdayEnd
        }
      },
      _sum: {
        amount: true
      }
    })
  ]);

  const betsAmount = totalBets._sum.amount?.toNumber() || 0;
  const winsAmount = totalWins._sum.amount?.toNumber() || 0;
  const netLoss = Math.max(0, betsAmount - winsAmount);
  const cashbackAmount = netLoss * (cashbackPercent / 100);

  return {
    totalBets: betsAmount,
    totalWins: winsAmount,
    netLoss,
    cashbackPercent,
    cashbackAmount
  };
}
