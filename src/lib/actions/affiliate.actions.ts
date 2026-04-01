'use server';

import { getAffiliateConfig } from '@/lib/affiliate/config';
import {
  AffiliateStatus,
  Channel,
  CommissionStatus,
  TransactionStatus,
  TransactionType,
  WithdrawalStatus
} from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { auth } from 'auth';
import { prisma } from '../db';

async function getExchangeRate(): Promise<number> {
  const config = await prisma.systemConfig.findUnique({
    where: { key: 'currency_exchange_rate' }
  });
  const rate = Number(config?.value);
  return rate > 0 ? rate : 1;
}

function bdtToUsd(amount: number, rate: number): number {
  if (rate <= 1) return amount;
  return Math.round((amount / rate) * 100) / 100;
}

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
function endOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}
function startOfWeekSunday(d: Date) {
  const x = startOfDay(d);
  x.setDate(x.getDate() - x.getDay());
  return x;
}
function endOfWeekSaturday(d: Date) {
  const s = startOfWeekSunday(d);
  const e = new Date(s);
  e.setDate(s.getDate() + 6);
  e.setHours(23, 59, 59, 999);
  return e;
}
function startOfMonth(d: Date) {
  const x = new Date(d);
  x.setDate(1);
  x.setHours(0, 0, 0, 0);
  return x;
}
function endOfMonth(d: Date) {
  const x = new Date(d);
  x.setMonth(x.getMonth() + 1);
  x.setDate(0);
  x.setHours(23, 59, 59, 999);
  return x;
}

function computeNetLossFromTransactions(
  rows: Array<{ type: TransactionType; amount: Decimal }>
) {
  // netLoss = BET - WIN - REFUND - ROLLBACK
  let netLoss = new Decimal(0);
  for (const r of rows) {
    if (r.type === TransactionType.BET) netLoss = netLoss.add(r.amount);
    else if (
      r.type === TransactionType.WIN ||
      r.type === TransactionType.REFUND ||
      r.type === TransactionType.ROLLBACK
    ) {
      netLoss = netLoss.sub(r.amount);
    }
  }
  return netLoss;
}

function percentOf(amount: Decimal, pctInt: number) {
  return amount.mul(new Decimal(pctInt)).div(new Decimal(100));
}

async function requireAffiliateOrAdmin() {
  const session = await auth();
  if (!session?.user?.id) throw new Error('Unauthorized');
  return session.user.id;
}

// 1) Daily settlement: applies previous-day delta into AffiliateWallet and accumulates weekly bucket
export async function applyAffiliateDailySettlement(date: Date) {
  const actorId = await requireAffiliateOrAdmin();
  const targetDay = startOfDay(date);
  const from = startOfDay(targetDay);
  const to = endOfDay(targetDay);

  // Iterate all active marketers
  const marketers = await prisma.affiliateMarketer.findMany({
    where: { status: AffiliateStatus.ACTIVE },
    select: {
      id: true,
      userId: true,
      commissionPercentage: true
    }
  });

  const weekStart = startOfWeekSunday(targetDay);
  const weekEnd = endOfWeekSaturday(targetDay);

  await prisma.$transaction(async (tx) => {
    for (const marketer of marketers) {
      const referrals = await tx.affiliateReferral.findMany({
        where: { marketerId: marketer.id },
        select: { referredUserId: true }
      });
      if (referrals.length === 0) continue;

      const referredUserIds = referrals.map((r) => r.referredUserId);

      // Pull referred users' BET/WIN/REFUND/ROLLBACK transactions for that day
      const rows = await tx.transaction.findMany({
        where: {
          userId: { in: referredUserIds },
          createdAt: { gte: from, lte: to },
          status: TransactionStatus.SUCCESS,
          type: {
            in: [
              TransactionType.BET,
              TransactionType.WIN,
              TransactionType.REFUND,
              TransactionType.ROLLBACK
            ]
          }
        },
        select: { userId: true, type: true, amount: true }
      });

      if (rows.length === 0) continue;

      // Aggregate netLoss per referred user, then sum to marketer netLoss
      const byUser = new Map<
        string,
        Array<{ type: TransactionType; amount: Decimal }>
      >();
      for (const r of rows) {
        const arr = byUser.get(r.userId!) ?? [];
        arr.push({ type: r.type, amount: r.amount as Decimal });
        byUser.set(r.userId!, arr);
      }

      let totalNetLoss = new Decimal(0);
      for (const [, list] of Array.from(byUser.entries())) {
        totalNetLoss = totalNetLoss.add(computeNetLossFromTransactions(list));
      }

      const commissionDelta = percentOf(
        totalNetLoss,
        marketer.commissionPercentage
      );

      // Ensure wallet exists
      const wallet = await tx.affiliateWallet.upsert({
        where: { marketerId: marketer.id },
        update: {},
        create: {
          marketerId: marketer.id,
          balance: new Decimal(0),
          totalEarned: new Decimal(0),
          totalWithdrawn: new Decimal(0)
        }
      });

      // Update weekly bucket (accumulate)
      const commissionRow = await tx.affiliateCommission.upsert({
        where: {
          marketerId_weekStartDate_weekEndDate: {
            marketerId: marketer.id,
            weekStartDate: weekStart,
            weekEndDate: weekEnd
          }
        },
        update: {
          totalNetLoss: { increment: totalNetLoss },
          commissionAmount: { increment: commissionDelta },
          commissionPercentage: marketer.commissionPercentage,
          status: CommissionStatus.PENDING
        },
        create: {
          marketerId: marketer.id,
          weekStartDate: weekStart,
          weekEndDate: weekEnd,
          totalNetLoss: totalNetLoss,
          commissionPercentage: marketer.commissionPercentage,
          commissionAmount: commissionDelta,
          status: CommissionStatus.PENDING
        }
      });

      // Wallet: balance can go +/-; track totalEarned as sum of positive deltas only
      const earnedInc = commissionDelta.gt(0)
        ? commissionDelta
        : new Decimal(0);

      await tx.affiliateWallet.update({
        where: { id: wallet.id },
        data: {
          balance: { increment: commissionDelta },
          totalEarned: { increment: earnedInc }
        }
      });

      // Update per-referral totals
      // (coarse: distribute per-user)
      for (const [referredUserId, list] of Array.from(byUser.entries())) {
        const netLoss = computeNetLossFromTransactions(list);
        const comm = percentOf(netLoss, marketer.commissionPercentage);
        await tx.affiliateReferral.updateMany({
          where: { marketerId: marketer.id, referredUserId },
          data: {
            totalBetLoss: { increment: netLoss },
            totalCommissionEarned: { increment: comm }
          }
        });
      }
    }

    // record actor touch (no-op)
    void actorId;
  });

  return { success: true };
}

// 2) Week reconciliation: recompute week totals from source-of-truth and adjust wallet drift
export async function reconcileAffiliateWeek(marketerId: string, asOf: Date) {
  await requireAffiliateOrAdmin();
  const weekStart = startOfWeekSunday(asOf);
  const weekEnd = endOfWeekSaturday(asOf);

  const marketer = await prisma.affiliateMarketer.findUnique({
    where: { id: marketerId },
    select: { id: true, commissionPercentage: true, status: true }
  });
  if (!marketer || marketer.status !== AffiliateStatus.ACTIVE) {
    throw new Error('Affiliate not found or inactive');
  }

  const referrals = await prisma.affiliateReferral.findMany({
    where: { marketerId },
    select: { referredUserId: true }
  });
  const referredUserIds = referrals.map((r) => r.referredUserId);
  if (referredUserIds.length === 0) {
    return { success: true, weekStart, weekEnd, delta: 0 };
  }

  const rows = await prisma.transaction.findMany({
    where: {
      userId: { in: referredUserIds },
      createdAt: { gte: weekStart, lte: weekEnd },
      status: TransactionStatus.SUCCESS,
      type: {
        in: [
          TransactionType.BET,
          TransactionType.WIN,
          TransactionType.REFUND,
          TransactionType.ROLLBACK
        ]
      }
    },
    select: { userId: true, type: true, amount: true }
  });

  const byUser = new Map<
    string,
    Array<{ type: TransactionType; amount: Decimal }>
  >();
  for (const r of rows) {
    const arr = byUser.get(r.userId!) ?? [];
    arr.push({ type: r.type, amount: r.amount as Decimal });
    byUser.set(r.userId!, arr);
  }

  let totalNetLoss = new Decimal(0);
  for (const [, list] of Array.from(byUser.entries())) {
    totalNetLoss = totalNetLoss.add(computeNetLossFromTransactions(list));
  }
  const totalCommission = percentOf(
    totalNetLoss,
    marketer.commissionPercentage
  );

  const wallet = await prisma.affiliateWallet.upsert({
    where: { marketerId },
    update: {},
    create: {
      marketerId,
      balance: new Decimal(0),
      totalEarned: new Decimal(0),
      totalWithdrawn: new Decimal(0)
    }
  });

  const existing = await prisma.affiliateCommission.findFirst({
    where: { marketerId, weekStartDate: weekStart, weekEndDate: weekEnd }
  });

  const existingCommission = existing?.commissionAmount ?? new Decimal(0);
  const adjustment = totalCommission.sub(existingCommission);

  await prisma.$transaction(async (tx) => {
    await tx.affiliateCommission.upsert({
      where: {
        marketerId_weekStartDate_weekEndDate: {
          marketerId,
          weekStartDate: weekStart,
          weekEndDate: weekEnd
        }
      },
      update: {
        totalNetLoss: totalNetLoss,
        commissionPercentage: marketer.commissionPercentage,
        commissionAmount: totalCommission,
        status: CommissionStatus.PENDING
      },
      create: {
        marketerId,
        weekStartDate: weekStart,
        weekEndDate: weekEnd,
        totalNetLoss: totalNetLoss,
        commissionPercentage: marketer.commissionPercentage,
        commissionAmount: totalCommission,
        status: CommissionStatus.PENDING
      }
    });

    await tx.affiliateWallet.update({
      where: { id: wallet.id },
      data: { balance: { increment: adjustment } }
    });
  });

  return {
    success: true,
    weekStart,
    weekEnd,
    adjustment: adjustment.toNumber(),
    totalNetLoss: totalNetLoss.toNumber(),
    totalCommission: totalCommission.toNumber()
  };
}

// 3) Withdraw gating + request creation
export async function createAffiliateWithdrawRequest(payload: {
  marketerId: string;
  amount: number;
  paymentMethod: string;
  accountDetails: string;
  accountName: string;
}) {
  const userId = await requireAffiliateOrAdmin();
  const cfg = await getAffiliateConfig();

  const marketer = await prisma.affiliateMarketer.findUnique({
    where: { id: payload.marketerId },
    select: { id: true, userId: true, status: true }
  });
  if (!marketer) throw new Error('Affiliate not found');
  if (marketer.userId !== userId) throw new Error('Unauthorized');
  if (marketer.status !== AffiliateStatus.ACTIVE)
    throw new Error('Affiliate inactive');

  const now = new Date();
  if (now.getDay() !== cfg.withdrawWeekday) {
    const dayNames = [
      'Sunday',
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday'
    ];
    throw new Error(
      `Withdrawals are only available on ${dayNames[cfg.withdrawWeekday]}`
    );
  }

  // Only 1 withdraw request per week
  const weekStart = startOfWeekSunday(now);
  const weekEnd = endOfWeekSaturday(now);
  const existingThisWeek = await prisma.affiliateWithdrawalRequest.findFirst({
    where: {
      marketerId: payload.marketerId,
      requestedAt: { gte: weekStart, lte: weekEnd }
    },
    select: { id: true }
  });
  if (existingThisWeek) {
    throw new Error('Only one withdraw request is allowed per week');
  }

  // Check minimum deposits requirement
  if (cfg.minDepositsPerWeek > 0) {
    const referrals = await prisma.affiliateReferral.findMany({
      where: { marketerId: payload.marketerId },
      select: { referredUserId: true }
    });
    const referredUserIds = referrals.map((r) => r.referredUserId);

    if (referredUserIds.length > 0) {
      // Count unique users who made deposits this week
      const depositsThisWeek = await prisma.transaction.groupBy({
        by: ['userId'],
        where: {
          userId: { in: referredUserIds },
          type: TransactionType.DEPOSIT,
          status: TransactionStatus.SUCCESS,
          createdAt: { gte: weekStart, lte: weekEnd }
        }
      });

      if (depositsThisWeek.length < cfg.minDepositsPerWeek) {
        throw new Error(
          `You need at least ${cfg.minDepositsPerWeek} users with deposits this week to withdraw. Currently: ${depositsThisWeek.length}`
        );
      }
    } else {
      throw new Error(
        `You need at least ${cfg.minDepositsPerWeek} users with deposits this week to withdraw. Currently: 0`
      );
    }
  }

  // Reconcile week before allowing withdraw
  await reconcileAffiliateWeek(payload.marketerId, now);

  const wallet = await prisma.affiliateWallet.findUnique({
    where: { marketerId: payload.marketerId }
  });
  if (!wallet) throw new Error('Affiliate wallet not found');

  const amount = new Decimal(payload.amount);
  if (amount.lte(0)) throw new Error('Invalid amount');
  if (
    cfg.minWithdrawAmount > 0 &&
    amount.lt(new Decimal(cfg.minWithdrawAmount))
  ) {
    throw new Error('Amount below minimum withdraw');
  }
  if (wallet.balance.lte(0))
    throw new Error('Balance must be positive to withdraw');
  if (wallet.balance.lt(amount))
    throw new Error('Insufficient affiliate balance');

  const req = await prisma.affiliateWithdrawalRequest.create({
    data: {
      marketerId: payload.marketerId,
      amount,
      paymentMethod: payload.paymentMethod as Channel,
      accountDetails: payload.accountDetails,
      accountName: payload.accountName,
      status: WithdrawalStatus.PENDING
    }
  });

  return { success: true, requestId: req.id };
}

// --- Affiliate dashboard helpers (current user) ---
export async function getMyAffiliateDashboardData() {
  const userId = await requireAffiliateOrAdmin();

  const marketer = await prisma.affiliateMarketer.findUnique({
    where: { userId },
    include: {
      user: {
        select: { name: true, profileImage: true }
      },
      wallet: true,
      referrals: {
        include: {
          referredUser: {
            select: {
              id: true,
              name: true,
              username: true,
              isActive: true,
              createdAt: true,
              wallet: { select: { balance: true } }
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: 50
      },
      withdrawalRequests: {
        orderBy: { createdAt: 'desc' },
        take: 20
      }
    }
  });

  if (!marketer) {
    return { success: false as const, error: 'Not an affiliate' };
  }

  const cfg = await getAffiliateConfig();
  const now = new Date();
  const canWithdrawToday = now.getDay() === cfg.withdrawWeekday;

  const weekStart = startOfWeekSunday(now);
  const weekEnd = endOfWeekSaturday(now);
  const weekCommission = await prisma.affiliateCommission.findFirst({
    where: {
      marketerId: marketer.id,
      weekStartDate: weekStart,
      weekEndDate: weekEnd
    },
    select: { commissionAmount: true }
  });

  const hasWithdrawRequestThisWeek =
    await prisma.affiliateWithdrawalRequest.findFirst({
      where: {
        marketerId: marketer.id,
        requestedAt: { gte: weekStart, lte: weekEnd }
      },
      select: { id: true }
    });

  // Count unique users with deposits this week
  const referredUserIds = marketer.referrals.map((r) => r.referredUserId);
  let depositsThisWeekCount = 0;
  if (referredUserIds.length > 0) {
    const depositsThisWeek = await prisma.transaction.groupBy({
      by: ['userId'],
      where: {
        userId: { in: referredUserIds },
        type: TransactionType.DEPOSIT,
        status: TransactionStatus.SUCCESS,
        createdAt: { gte: weekStart, lte: weekEnd }
      }
    });
    depositsThisWeekCount = depositsThisWeek.length;
  }

  const walletBalance = marketer.wallet?.balance?.toNumber?.() ?? 0;
  const meetsMinDeposits =
    cfg.minDepositsPerWeek <= 0 ||
    depositsThisWeekCount >= cfg.minDepositsPerWeek;
  const canWithdrawNow =
    canWithdrawToday &&
    !hasWithdrawRequestThisWeek &&
    walletBalance > 0 &&
    meetsMinDeposits &&
    (cfg.minWithdrawAmount <= 0 || walletBalance >= cfg.minWithdrawAmount);

  // Calculate statistics for yesterday, current month, last 30 days
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStart = startOfDay(yesterday);
  const yesterdayEnd = endOfDay(yesterday);

  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  const last30DaysStart = new Date(now);
  last30DaysStart.setDate(last30DaysStart.getDate() - 30);
  const last30DaysEnd = now;

  const [yesterdayStat, currentMonthStats, last30DaysStats] = await Promise.all(
    [
      // Yesterday's earnings
      prisma.affiliateDailyStat.findFirst({
        where: {
          marketerId: marketer.id,
          statDate: yesterdayStart
        },
        select: { commission: true }
      }),
      // Current month earnings
      prisma.affiliateDailyStat.aggregate({
        where: {
          marketerId: marketer.id,
          statDate: {
            gte: monthStart,
            lte: monthEnd
          }
        },
        _sum: { commission: true }
      }),
      // Last 30 days earnings
      prisma.affiliateDailyStat.aggregate({
        where: {
          marketerId: marketer.id,
          statDate: {
            gte: last30DaysStart,
            lte: last30DaysEnd
          }
        },
        _sum: { commission: true }
      })
    ]
  );

  const yesterdayEarnings = yesterdayStat?.commission?.toNumber?.() ?? 0;
  const currentMonthEarnings =
    currentMonthStats._sum.commission?.toNumber?.() ?? 0;
  const last30DaysEarnings = last30DaysStats._sum.commission?.toNumber?.() ?? 0;

  const _rate = await getExchangeRate();

  return {
    success: true as const,
    marketer: {
      id: marketer.id,
      userId: marketer.userId,
      userName: marketer.user?.name ?? 'Affiliate',
      userImage: marketer.user?.profileImage ?? null,
      promoCode: marketer.promoCode,
      referralLink: marketer.referralLink,
      commissionPercentage: marketer.commissionPercentage,
      // Use source-of-truth values (wallet + weekly commission row) instead of drift-prone marketer fields
      totalEarnings: bdtToUsd(
        marketer.wallet?.totalEarned?.toNumber?.() ?? 0,
        _rate
      ),
      weeklyEarnings: bdtToUsd(
        weekCommission?.commissionAmount?.toNumber?.() ?? 0,
        _rate
      ),
      status: marketer.status,
      metadata: marketer.metadata ?? null
    },
    wallet: marketer.wallet
      ? {
          balance: bdtToUsd(marketer.wallet.balance.toNumber(), _rate),
          totalEarned: bdtToUsd(marketer.wallet.totalEarned.toNumber(), _rate),
          totalWithdrawn: bdtToUsd(
            marketer.wallet.totalWithdrawn.toNumber(),
            _rate
          ),
          status: marketer.wallet.status
        }
      : { balance: 0, totalEarned: 0, totalWithdrawn: 0, status: 'ACTIVE' },
    statistics: {
      yesterday: bdtToUsd(yesterdayEarnings, _rate),
      currentMonth: bdtToUsd(currentMonthEarnings, _rate),
      last30Days: bdtToUsd(last30DaysEarnings, _rate)
    },
    referrals: marketer.referrals.map((r) => ({
      id: r.id,
      registeredAt: r.registeredAt.toISOString(),
      totalBetLoss: r.totalBetLoss.toNumber(),
      totalCommissionEarned: r.totalCommissionEarned.toNumber(),
      referredUser: {
        id: r.referredUser.id,
        name: r.referredUser.name,
        username: r.referredUser.username,
        isActive: r.referredUser.isActive,
        createdAt: r.referredUser.createdAt.toISOString(),
        balance: r.referredUser.wallet?.balance?.toNumber() ?? 0
      }
    })),
    withdrawals: marketer.withdrawalRequests.map((w) => ({
      id: w.id,
      amount: w.amount.toNumber(),
      paymentMethod: w.paymentMethod,
      accountDetails: w.accountDetails,
      accountName: w.accountName,
      status: w.status,
      requestedAt: w.requestedAt.toISOString(),
      processedAt: w.processedAt?.toISOString() ?? null,
      notes: w.notes ?? null,
      rejectionReason: w.rejectionReason ?? null
    })),
    config: {
      withdrawWeekday: cfg.withdrawWeekday,
      minWithdrawAmount: cfg.minWithdrawAmount,
      minDepositsPerWeek: cfg.minDepositsPerWeek,
      depositsThisWeekCount,
      canWithdrawToday,
      canWithdrawNow,
      hasWithdrawRequestThisWeek: !!hasWithdrawRequestThisWeek
    }
  };
}

export async function updateMyAffiliateMetadata(metadata: unknown) {
  const userId = await requireAffiliateOrAdmin();

  const marketer = await prisma.affiliateMarketer.findUnique({
    where: { userId },
    select: { id: true }
  });
  if (!marketer) return { success: false as const, error: 'Not an affiliate' };

  await prisma.affiliateMarketer.update({
    where: { id: marketer.id },
    data: {
      metadata: (metadata as any) ?? null
    }
  });

  return { success: true as const };
}

export async function updateMyAffiliateSocialLinks(socialLinks: {
  facebook?: string;
  telegram?: string;
  whatsapp?: string;
  instagram?: string;
  youtube?: string;
  twitter?: string;
}) {
  try {
    const userId = await requireAffiliateOrAdmin();

    const marketer = await prisma.affiliateMarketer.findUnique({
      where: { userId },
      select: { id: true, metadata: true }
    });

    if (!marketer) {
      return { success: false as const, error: 'Not an affiliate' };
    }

    // Clean up empty values
    const cleanedSocialLinks = Object.fromEntries(
      Object.entries(socialLinks).filter(
        ([_, value]) => value && value.trim() !== ''
      )
    );

    // Update both socialLinks field and metadata.socialLinks
    const existingMetadata = (marketer.metadata as any) || {};
    const updatedMetadata = {
      ...existingMetadata,
      socialLinks: cleanedSocialLinks
    };

    await prisma.affiliateMarketer.update({
      where: { id: marketer.id },
      data: {
        socialLinks: cleanedSocialLinks as any,
        metadata: updatedMetadata
      }
    });

    return { success: true as const };
  } catch (error) {
    console.error('Update social links error:', error);
    return {
      success: false as const,
      error:
        error instanceof Error ? error.message : 'Failed to update social links'
    };
  }
}

// Get affiliate referrals data including referred affiliates
export async function getMyAffiliateReferralsData() {
  const userId = await requireAffiliateOrAdmin();

  const marketer = await prisma.affiliateMarketer.findUnique({
    where: { userId },
    include: {
      user: { select: { name: true } },
      // Referred users (players)
      referrals: {
        include: {
          referredUser: {
            select: {
              id: true,
              name: true,
              username: true,
              isActive: true,
              createdAt: true,
              wallet: { select: { balance: true } }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      },
      // Referred affiliates (other affiliates this marketer recruited) - using 'children' relation
      children: {
        include: {
          user: { select: { name: true, username: true } },
          wallet: true,
          referrals: { select: { id: true, referredUserId: true } }
        },
        orderBy: { createdAt: 'desc' }
      },
      // Who referred this marketer - using 'parent' relation
      parent: {
        include: {
          user: { select: { name: true, username: true } }
        }
      }
    }
  });

  if (!marketer) {
    return { success: false as const, error: 'Not an affiliate' };
  }

  // Calculate stats for referred affiliates
  const referredAffiliatesStats = await Promise.all(
    marketer.children.map(async (aff) => {
      // Get total revenue and commission for this affiliate
      const [bets, wins] = await Promise.all([
        prisma.transaction.aggregate({
          where: {
            userId: { in: aff.referrals.map((r) => r.referredUserId) },
            type: TransactionType.BET,
            status: TransactionStatus.SUCCESS
          },
          _sum: { amount: true }
        }),
        prisma.transaction.aggregate({
          where: {
            userId: { in: aff.referrals.map((r) => r.referredUserId) },
            type: TransactionType.WIN,
            status: TransactionStatus.SUCCESS
          },
          _sum: { amount: true }
        })
      ]);

      const revenue =
        Number(bets._sum?.amount || 0) - Number(wins._sum?.amount || 0);

      return {
        id: aff.id,
        name: aff.user.name || aff.user.username,
        username: aff.user.username,
        promoCode: aff.promoCode,
        status: aff.status,
        createdAt: aff.createdAt.toISOString(),
        referralsCount: aff.referrals.length,
        walletBalance: aff.wallet?.balance?.toNumber?.() ?? 0,
        totalEarned: aff.wallet?.totalEarned?.toNumber?.() ?? 0,
        revenue: revenue
      };
    })
  );

  // Generate affiliate recruitment link
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://betheven.com';
  const affiliateRecruitLink = `${baseUrl}/apply/affiliate?ref=${marketer.promoCode}`;

  return {
    success: true as const,
    marketer: {
      id: marketer.id,
      name: marketer.user?.name ?? 'Affiliate',
      promoCode: marketer.promoCode,
      affiliateRecruitLink
    },
    referredUsers: marketer.referrals.map((r) => ({
      id: r.id,
      registeredAt: r.registeredAt.toISOString(),
      totalBetLoss: r.totalBetLoss.toNumber(),
      totalCommissionEarned: r.totalCommissionEarned.toNumber(),
      user: {
        id: r.referredUser.id,
        name: r.referredUser.name,
        username: r.referredUser.username,
        isActive: r.referredUser.isActive,
        createdAt: r.referredUser.createdAt.toISOString(),
        balance: r.referredUser.wallet?.balance?.toNumber() ?? 0
      }
    })),
    referredAffiliates: referredAffiliatesStats,
    referredByMarketer: marketer.parent
      ? {
          id: marketer.parent.id,
          name: marketer.parent.user?.name ?? marketer.parent.user?.username,
          username: marketer.parent.user?.username
        }
      : null,
    summary: {
      totalReferredUsers: marketer.referrals.length,
      totalReferredAffiliates: marketer.children.length,
      totalAffiliateRevenue: referredAffiliatesStats.reduce(
        (sum, a) => sum + a.revenue,
        0
      ),
      totalAffiliateEarnings: referredAffiliatesStats.reduce(
        (sum, a) => sum + a.totalEarned,
        0
      )
    }
  };
}
