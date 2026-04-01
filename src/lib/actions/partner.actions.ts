'use server';

import { prisma } from '@/lib/db';
import { auth } from 'auth';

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

// Helper to require partner/manager role
async function requirePartner() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error('Unauthorized');
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id }
  });

  if (!user || !['AFFILIATE_MANAGER', 'AFFILIATE'].includes(user.role)) {
    throw new Error('Unauthorized - Partner access required');
  }

  const affiliate = await prisma.affiliateMarketer.findUnique({
    where: { userId: user.id }
  });

  if (!affiliate) {
    throw new Error('Affiliate profile not found');
  }

  return { user, affiliate, isManager: user.role === 'AFFILIATE_MANAGER' };
}

// Get dashboard stats for partner (Manager/Affiliate) - Enhanced with detailed analytics
export async function getPartnerDashboardStats() {
  try {
    const { affiliate, isManager } = await requirePartner();

    // Date calculations
    const now = new Date();
    const todayStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    weekStart.setHours(0, 0, 0, 0);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    // Get team marketer IDs (includes self and children for managers)
    let teamMarketerIds: string[] = [affiliate.id];
    if (isManager) {
      const children = await prisma.affiliateMarketer.findMany({
        where: { parentId: affiliate.id },
        select: { id: true }
      });
      teamMarketerIds = [...teamMarketerIds, ...children.map((c) => c.id)];
    }

    const [
      // Referrals
      totalReferrals,
      todayReferrals,
      weekReferrals,
      monthReferrals,
      // Clicks
      totalClicks,
      todayClicks,
      weekClicks,
      monthClicks,
      convertedClicks,
      // Commissions
      commissions,
      todayCommissions,
      weekCommissions,
      monthCommissions,
      // Team stats (for managers)
      affiliatesCount
    ] = await Promise.all([
      // Referrals
      prisma.affiliateReferral.count({
        where: { marketerId: { in: teamMarketerIds } }
      }),
      prisma.affiliateReferral.count({
        where: {
          marketerId: { in: teamMarketerIds },
          registeredAt: { gte: todayStart }
        }
      }),
      prisma.affiliateReferral.count({
        where: {
          marketerId: { in: teamMarketerIds },
          registeredAt: { gte: weekStart }
        }
      }),
      prisma.affiliateReferral.count({
        where: {
          marketerId: { in: teamMarketerIds },
          registeredAt: { gte: monthStart }
        }
      }),
      // Clicks
      prisma.affiliateClick.count({
        where: { marketerId: { in: teamMarketerIds } }
      }),
      prisma.affiliateClick.count({
        where: {
          marketerId: { in: teamMarketerIds },
          clickedAt: { gte: todayStart }
        }
      }),
      prisma.affiliateClick.count({
        where: {
          marketerId: { in: teamMarketerIds },
          clickedAt: { gte: weekStart }
        }
      }),
      prisma.affiliateClick.count({
        where: {
          marketerId: { in: teamMarketerIds },
          clickedAt: { gte: monthStart }
        }
      }),
      prisma.affiliateClick.count({
        where: { marketerId: { in: teamMarketerIds }, converted: true }
      }),
      // Commissions
      prisma.affiliateCommission.aggregate({
        where: { marketerId: { in: teamMarketerIds } },
        _sum: { commissionAmount: true, totalNetLoss: true }
      }),
      prisma.affiliateCommission.aggregate({
        where: {
          marketerId: { in: teamMarketerIds },
          createdAt: { gte: todayStart }
        },
        _sum: { commissionAmount: true, totalNetLoss: true }
      }),
      prisma.affiliateCommission.aggregate({
        where: {
          marketerId: { in: teamMarketerIds },
          createdAt: { gte: weekStart }
        },
        _sum: { commissionAmount: true, totalNetLoss: true }
      }),
      prisma.affiliateCommission.aggregate({
        where: {
          marketerId: { in: teamMarketerIds },
          createdAt: { gte: monthStart }
        },
        _sum: { commissionAmount: true, totalNetLoss: true }
      }),
      // Team (managers only)
      isManager
        ? prisma.affiliateMarketer.count({
            where: { parentId: affiliate.id, affiliateType: 'AFFILIATE' }
          })
        : Promise.resolve(0)
    ]);

    // Get wallet
    const wallet = await prisma.affiliateWallet.findFirst({
      where: { marketerId: affiliate.id }
    });

    // Get referral user IDs for deposit/loss calculation
    const referralUserIds = await prisma.affiliateReferral
      .findMany({
        where: { marketerId: { in: teamMarketerIds } },
        select: { referredUserId: true }
      })
      .then((r) => r.map((x) => x.referredUserId));

    // Get deposits from referred users
    const userDeposits = await prisma.transaction.aggregate({
      where: {
        userId: { in: referralUserIds },
        type: 'DEPOSIT',
        status: 'SUCCESS'
      },
      _sum: { amount: true },
      _count: true
    });

    // Get withdrawals from referred users
    const userWithdrawals = await prisma.transaction.aggregate({
      where: {
        userId: { in: referralUserIds },
        type: 'WITHDRAWAL',
        status: 'SUCCESS'
      },
      _sum: { amount: true },
      _count: true
    });

    // Calculate conversion rate
    const conversionRate =
      totalClicks > 0
        ? ((convertedClicks / totalClicks) * 100).toFixed(2)
        : '0.00';

    // Calculate net loss
    const totalDeposits = Number(userDeposits._sum?.amount || 0);
    const totalWithdrawals = Number(userWithdrawals._sum?.amount || 0);
    const netLoss = totalDeposits - totalWithdrawals;

    const rate = await getExchangeRate();

    return {
      success: true,
      data: {
        // Basic info
        promoCode: affiliate.promoCode,
        affiliateType: affiliate.affiliateType,
        isManager,

        // Team stats (managers)
        affiliatesCount,

        // Referral stats
        totalReferrals,
        todayReferrals,
        weekReferrals,
        monthReferrals,
        activeReferrals: totalReferrals,

        // Click stats
        totalClicks,
        todayClicks,
        weekClicks,
        monthClicks,
        convertedClicks,
        conversionRate: parseFloat(conversionRate),

        // Financial stats (converted to USD)
        walletBalance: bdtToUsd(wallet?.balance?.toNumber() || 0, rate),
        totalEarned: bdtToUsd(wallet?.totalEarned?.toNumber() || 0, rate),
        totalWithdrawn: bdtToUsd(wallet?.totalWithdrawn?.toNumber() || 0, rate),

        // Commission stats (converted to USD)
        totalCommission: bdtToUsd(
          Number(commissions._sum?.commissionAmount || 0),
          rate
        ),
        todayCommission: bdtToUsd(
          Number(todayCommissions._sum?.commissionAmount || 0),
          rate
        ),
        weekCommission: bdtToUsd(
          Number(weekCommissions._sum?.commissionAmount || 0),
          rate
        ),
        monthlyCommission: bdtToUsd(
          Number(monthCommissions._sum?.commissionAmount || 0),
          rate
        ),

        // User losses (converted to USD)
        totalNetLoss: bdtToUsd(
          Number(commissions._sum?.totalNetLoss || 0),
          rate
        ),
        todayNetLoss: bdtToUsd(
          Number(todayCommissions._sum?.totalNetLoss || 0),
          rate
        ),
        weekNetLoss: bdtToUsd(
          Number(weekCommissions._sum?.totalNetLoss || 0),
          rate
        ),
        monthNetLoss: bdtToUsd(
          Number(monthCommissions._sum?.totalNetLoss || 0),
          rate
        ),

        // User activity (converted to USD)
        userDeposits: bdtToUsd(totalDeposits, rate),
        userWithdrawals: bdtToUsd(totalWithdrawals, rate),
        netUserLoss: bdtToUsd(netLoss, rate),
        depositCount: userDeposits._count || 0,
        withdrawalCount: userWithdrawals._count || 0
      }
    };
  } catch (error) {
    console.error('getPartnerDashboardStats error:', error);
    return { success: false, message: 'Failed to fetch dashboard stats' };
  }
}

// Get affiliates under manager
export async function getPartnerAffiliates() {
  try {
    const { affiliate, isManager } = await requirePartner();

    if (!isManager) {
      return { success: false, message: 'Only managers can view affiliates' };
    }

    const affiliates = await prisma.affiliateMarketer.findMany({
      where: {
        parentId: affiliate.id,
        affiliateType: 'AFFILIATE'
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            email: true,
            isActive: true,
            createdAt: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const affiliatesWithStats = await Promise.all(
      affiliates.map(async (aff) => {
        const referralsCount = await prisma.affiliateReferral.count({
          where: { marketerId: aff.id }
        });

        const commissions = await prisma.affiliateCommission.aggregate({
          where: { marketerId: aff.id },
          _sum: { commissionAmount: true }
        });

        return {
          id: aff.id,
          name: aff.user.name || aff.user.username,
          username: aff.user.username,
          email: aff.user.email,
          promoCode: aff.promoCode,
          totalReferrals: referralsCount,
          monthlyCommission: Number(commissions._sum?.commissionAmount || 0),
          status:
            aff.status === 'ACTIVE'
              ? ('active' as const)
              : ('inactive' as const),
          joinedAt: aff.createdAt.toISOString()
        };
      })
    );

    return { success: true, data: affiliatesWithStats };
  } catch (error) {
    console.error('getPartnerAffiliates error:', error);
    return { success: false, message: 'Failed to fetch affiliates' };
  }
}

// Get direct referrals
export async function getPartnerReferrals() {
  try {
    const { affiliate } = await requirePartner();

    const referrals = await prisma.affiliateReferral.findMany({
      where: { marketerId: affiliate.id },
      include: {
        referredUser: {
          select: {
            id: true,
            name: true,
            username: true,
            email: true,
            isActive: true,
            createdAt: true
          }
        }
      },
      orderBy: { registeredAt: 'desc' }
    });

    // Get deposit info for each user
    const referralsWithStats = await Promise.all(
      referrals.map(async (ref) => {
        const deposits = await prisma.transaction.aggregate({
          where: {
            userId: ref.referredUserId,
            type: 'DEPOSIT',
            status: 'SUCCESS'
          },
          _sum: { amount: true }
        });

        return {
          id: ref.id,
          name: ref.referredUser.name || ref.referredUser.username,
          username: ref.referredUser.username,
          registeredAt: ref.registeredAt.toISOString(),
          totalDeposit: Number(deposits._sum?.amount || 0),
          status: ref.referredUser.isActive
            ? ('active' as const)
            : ('inactive' as const)
        };
      })
    );

    return { success: true, data: referralsWithStats };
  } catch (error) {
    console.error('getPartnerReferrals error:', error);
    return { success: false, message: 'Failed to fetch referrals' };
  }
}

// Get commission history
export async function getPartnerCommissions(period: string = 'this_month') {
  try {
    const { affiliate } = await requirePartner();

    // Calculate date range based on period
    const now = new Date();
    let startDate: Date;

    switch (period) {
      case 'this_week':
        startDate = new Date(now);
        startDate.setDate(now.getDate() - now.getDay());
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'last_month':
        startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        break;
      case 'all_time':
        startDate = new Date(2020, 0, 1);
        break;
      default: // this_month
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    const commissions = await prisma.affiliateCommission.findMany({
      where: {
        marketerId: affiliate.id,
        weekStartDate: { gte: startDate }
      },
      orderBy: { weekStartDate: 'desc' }
    });

    const formattedCommissions = commissions.map((c) => ({
      id: c.id,
      type: 'Referral Commission',
      source: `Week of ${c.weekStartDate.toLocaleDateString()}`,
      amount: Number(c.commissionAmount),
      status: c.status === 'PAID' ? ('paid' as const) : ('pending' as const),
      date: c.weekStartDate.toISOString()
    }));

    return {
      success: true,
      data: {
        commissions: formattedCommissions,
        payouts: [] // Will be populated when payout system is implemented
      }
    };
  } catch (error) {
    console.error('getPartnerCommissions error:', error);
    return { success: false, message: 'Failed to fetch commissions' };
  }
}

// Get reports data
export async function getPartnerReports(period: string = 'this_month') {
  try {
    const { affiliate, isManager } = await requirePartner();

    // Calculate date range
    const now = new Date();
    let startDate: Date;
    let endDate: Date = now;

    switch (period) {
      case 'today':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'this_week':
        startDate = new Date(now);
        startDate.setDate(now.getDate() - now.getDay());
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'last_month':
        startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        endDate = new Date(now.getFullYear(), now.getMonth(), 0);
        break;
      default: // this_month
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    // Get team marketer IDs (includes self and children for managers)
    let teamMarketerIds: string[] = [affiliate.id];
    if (isManager) {
      const children = await prisma.affiliateMarketer.findMany({
        where: { parentId: affiliate.id },
        select: { id: true }
      });
      teamMarketerIds = [...teamMarketerIds, ...children.map((c) => c.id)];
    }

    // === TRAFFIC STATS ===
    const totalLinkClicks = await prisma.affiliateClick.count({
      where: {
        marketerId: { in: teamMarketerIds },
        clickedAt: { gte: startDate, lte: endDate }
      }
    });
    const uniqueIps = await prisma.affiliateClick.groupBy({
      by: ['ipAddress'],
      where: {
        marketerId: { in: teamMarketerIds },
        clickedAt: { gte: startDate, lte: endDate }
      },
      _count: true
    });
    const totalViews = totalLinkClicks;
    const totalClicks = uniqueIps.length;
    const directLinks = 0;
    const clicksViewsRatio =
      totalViews > 0 ? ((totalClicks / totalViews) * 100).toFixed(2) : '0';

    // === REGISTRATION STATS ===
    const [totalRegistrations, registrationsInPeriod] = await Promise.all([
      prisma.affiliateReferral.count({
        where: { marketerId: { in: teamMarketerIds } }
      }),
      prisma.affiliateReferral.count({
        where: {
          marketerId: { in: teamMarketerIds },
          registeredAt: { gte: startDate, lte: endDate }
        }
      })
    ]);

    const registrationsClicksRatio =
      totalClicks > 0
        ? ((registrationsInPeriod / totalClicks) * 100).toFixed(2)
        : '0';

    // Get all referral user IDs
    const referralUserIds = await prisma.affiliateReferral
      .findMany({
        where: { marketerId: { in: teamMarketerIds } },
        select: { referredUserId: true }
      })
      .then((r) => r.map((x) => x.referredUserId));

    // Period referral user IDs
    const periodReferralUserIds = await prisma.affiliateReferral
      .findMany({
        where: {
          marketerId: { in: teamMarketerIds },
          registeredAt: { gte: startDate, lte: endDate }
        },
        select: { referredUserId: true }
      })
      .then((r) => r.map((x) => x.referredUserId));

    const hasReferrals = referralUserIds.length > 0;
    const hasPeriodReferrals = periodReferralUserIds.length > 0;

    // === DEPOSIT STATS ===
    // Users who made at least one deposit (from period registrations)
    const registrationsWithDeposits = hasPeriodReferrals
      ? await prisma.transaction
          .groupBy({
            by: ['userId'],
            where: {
              userId: { in: periodReferralUserIds },
              type: 'DEPOSIT',
              status: 'SUCCESS'
            }
          })
          .then((r) => r.length)
      : 0;

    const depositRegistrationRatio =
      registrationsInPeriod > 0
        ? ((registrationsWithDeposits / registrationsInPeriod) * 100).toFixed(2)
        : '0';

    // New deposit amount (from new registrations in period)
    const newDepositAmount = hasPeriodReferrals
      ? await prisma.transaction.aggregate({
          where: {
            userId: { in: periodReferralUserIds },
            type: 'DEPOSIT',
            status: 'SUCCESS',
            createdAt: { gte: startDate, lte: endDate }
          },
          _sum: { amount: true },
          _count: true
        })
      : { _sum: { amount: null }, _count: 0 };

    // New depositors count (unique users who deposited in period from new registrations)
    const newDepositors = hasPeriodReferrals
      ? await prisma.transaction
          .groupBy({
            by: ['userId'],
            where: {
              userId: { in: periodReferralUserIds },
              type: 'DEPOSIT',
              status: 'SUCCESS',
              createdAt: { gte: startDate, lte: endDate }
            }
          })
          .then((r) => r.length)
      : 0;

    // Accounts with deposits (all time unique depositors)
    const accountsWithDeposits = hasReferrals
      ? await prisma.transaction
          .groupBy({
            by: ['userId'],
            where: {
              userId: { in: referralUserIds },
              type: 'DEPOSIT',
              status: 'SUCCESS'
            }
          })
          .then((r) => r.length)
      : 0;

    // Sum of ALL deposits (lifetime from all referrals)
    // Also check wallet totalDeposited as backup
    const [depositTxSum, walletDeposits] = hasReferrals
      ? await Promise.all([
          prisma.transaction.aggregate({
            where: {
              userId: { in: referralUserIds },
              type: 'DEPOSIT',
              status: 'SUCCESS'
            },
            _sum: { amount: true },
            _count: true
          }),
          prisma.wallet.aggregate({
            where: { userId: { in: referralUserIds } },
            _sum: { totalDeposited: true }
          })
        ])
      : [
          { _sum: { amount: null }, _count: 0 },
          { _sum: { totalDeposited: null } }
        ];

    const sumAllDeposits = Math.max(
      Number(depositTxSum._sum?.amount || 0),
      Number(walletDeposits._sum?.totalDeposited || 0)
    );

    // === REVENUE & PROFIT STATS (from GAME losses) ===
    // Revenue = Total BET - Total WIN (net player loss = platform profit)
    const [totalBets, totalWins] = hasReferrals
      ? await Promise.all([
          prisma.transaction.aggregate({
            where: {
              userId: { in: referralUserIds },
              type: 'BET',
              status: 'SUCCESS'
            },
            _sum: { amount: true }
          }),
          prisma.transaction.aggregate({
            where: {
              userId: { in: referralUserIds },
              type: 'WIN',
              status: 'SUCCESS'
            },
            _sum: { amount: true }
          })
        ])
      : [{ _sum: { amount: null } }, { _sum: { amount: null } }];

    // Period bets and wins
    const [periodBets, periodWins] = hasReferrals
      ? await Promise.all([
          prisma.transaction.aggregate({
            where: {
              userId: { in: referralUserIds },
              type: 'BET',
              status: 'SUCCESS',
              createdAt: { gte: startDate, lte: endDate }
            },
            _sum: { amount: true }
          }),
          prisma.transaction.aggregate({
            where: {
              userId: { in: referralUserIds },
              type: 'WIN',
              status: 'SUCCESS',
              createdAt: { gte: startDate, lte: endDate }
            },
            _sum: { amount: true }
          })
        ])
      : [{ _sum: { amount: null } }, { _sum: { amount: null } }];

    // Revenue = BET - WIN (positive = platform profit / player net loss)
    const totalRevenue =
      Number(totalBets._sum?.amount || 0) - Number(totalWins._sum?.amount || 0);
    const periodRevenue =
      Number(periodBets._sum?.amount || 0) -
      Number(periodWins._sum?.amount || 0);
    const revenue = periodRevenue; // Use period revenue for the report

    // Active players in period
    const activePlayers = hasReferrals
      ? await prisma.transaction
          .groupBy({
            by: ['userId'],
            where: {
              userId: { in: referralUserIds },
              createdAt: { gte: startDate, lte: endDate }
            }
          })
          .then((r) => r.length)
      : 0;

    // Average profit per player
    const avgProfitPerPlayer = activePlayers > 0 ? revenue / activePlayers : 0;

    // === COMMISSION STATS (Real-time calculation from revenue) ===
    // Get affiliate's commission rate
    const commissionRate = Number(affiliate.commissionPercentage) || 25;

    // Calculate RS commission directly from revenue (real-time)
    // RS Commission = Revenue (net loss) * commission rate
    const rsCommission = revenue > 0 ? revenue * (commissionRate / 100) : 0;

    // Bonus amount (could be tracked separately, placeholder for now)
    const bonusAmount = 0;

    // CPA (Cost Per Acquisition - if implemented)
    const cpaCommission = 0;

    // Referral commission (from sub-affiliates for managers)
    let referralCommission = 0;
    if (isManager) {
      const childIds = await prisma.affiliateMarketer
        .findMany({
          where: { parentId: affiliate.id },
          select: { id: true }
        })
        .then((r) => r.map((x) => x.id));

      // This would be the manager's share from affiliate commissions
      // Simplified: 0 for now unless specific tracking exists
      referralCommission = 0;
    }

    // Overall commission
    const overallCommission = rsCommission + cpaCommission + referralCommission;

    // === AFFILIATE PERFORMANCE (for managers) ===
    let affiliatePerformance: Array<{
      name: string;
      referrals: number;
      registrationsWithDeposits: number;
      deposits: number;
      commission: number;
      revenue: number;
    }> = [];

    if (isManager) {
      const affiliates = await prisma.affiliateMarketer.findMany({
        where: {
          parentId: affiliate.id,
          affiliateType: 'AFFILIATE'
        },
        include: {
          user: { select: { name: true, username: true } }
        }
      });

      affiliatePerformance = await Promise.all(
        affiliates.map(async (aff) => {
          const affReferrals = await prisma.affiliateReferral.findMany({
            where: { marketerId: aff.id },
            select: { referredUserId: true }
          });
          const affUserIds = affReferrals.map((r) => r.referredUserId);

          // Get deposits
          const affDeposits = await prisma.transaction.aggregate({
            where: {
              userId: { in: affUserIds },
              type: 'DEPOSIT',
              status: 'SUCCESS'
            },
            _sum: { amount: true }
          });

          // Get BET and WIN for revenue (net loss)
          const [affBets, affWins] = await Promise.all([
            prisma.transaction.aggregate({
              where: {
                userId: { in: affUserIds },
                type: 'BET',
                status: 'SUCCESS'
              },
              _sum: { amount: true }
            }),
            prisma.transaction.aggregate({
              where: {
                userId: { in: affUserIds },
                type: 'WIN',
                status: 'SUCCESS'
              },
              _sum: { amount: true }
            })
          ]);

          const affRegWithDeposits = await prisma.transaction
            .groupBy({
              by: ['userId'],
              where: {
                userId: { in: affUserIds },
                type: 'DEPOSIT',
                status: 'SUCCESS'
              }
            })
            .then((r) => r.length);

          // Revenue = BET - WIN (net player loss)
          const affRevenue =
            Number(affBets._sum?.amount || 0) -
            Number(affWins._sum?.amount || 0);

          // Commission (real-time from revenue)
          const affCommission =
            affRevenue > 0 ? affRevenue * (commissionRate / 100) : 0;

          return {
            name: aff.user.name || aff.user.username,
            referrals: affReferrals.length,
            registrationsWithDeposits: affRegWithDeposits,
            deposits: Number(affDeposits._sum?.amount || 0),
            commission: affCommission,
            revenue: affRevenue
          };
        })
      );
    }

    const _rate = await getExchangeRate();

    return {
      success: true,
      data: {
        // Traffic
        views: totalViews,
        clicks: totalClicks,
        directLinks,
        clicksViewsRatio: parseFloat(clicksViewsRatio),

        // Registrations
        registrations: registrationsInPeriod,
        totalRegistrations,
        registrationsClicksRatio: parseFloat(registrationsClicksRatio),
        registrationsWithDeposits,
        depositRegistrationRatio: parseFloat(depositRegistrationRatio),

        // Deposits (converted to USD)
        totalNewDepositAmount: bdtToUsd(
          Number(newDepositAmount._sum?.amount || 0),
          _rate
        ),
        newDepositors,
        accountsWithDeposits,
        sumAllDeposits: bdtToUsd(sumAllDeposits, _rate),
        numberOfDeposits: depositTxSum._count || 0,

        // Revenue & Players (converted to USD)
        revenue: bdtToUsd(revenue, _rate),
        activePlayers,
        avgProfitPerPlayer: bdtToUsd(
          Math.round(avgProfitPerPlayer * 100) / 100,
          _rate
        ),

        // Commission (converted to USD)
        bonusAmount: bdtToUsd(bonusAmount, _rate),
        rsCommission: bdtToUsd(rsCommission, _rate),
        cpaCommission: bdtToUsd(cpaCommission, _rate),
        referralCommission: bdtToUsd(referralCommission, _rate),
        overallCommission: bdtToUsd(overallCommission, _rate),

        // Affiliate breakdown (for managers, converted to USD)
        affiliatePerformance: affiliatePerformance.map((ap) => ({
          ...ap,
          deposits: bdtToUsd(ap.deposits, _rate),
          revenue: bdtToUsd(ap.revenue, _rate),
          commission: bdtToUsd(ap.commission, _rate)
        })),

        // Period info
        period,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString()
      }
    };
  } catch (error) {
    console.error('getPartnerReports error:', error);
    return { success: false, message: 'Failed to fetch reports' };
  }
}

// Get partner profile data
export async function getPartnerProfileData() {
  try {
    const { user, affiliate } = await requirePartner();

    return {
      success: true,
      data: {
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
        phone: user.phone,
        promoCode: affiliate.promoCode,
        status: affiliate.status,
        affiliateType: affiliate.affiliateType,
        createdAt: affiliate.createdAt.toISOString()
      }
    };
  } catch (error) {
    console.error('getPartnerProfileData error:', error);
    return { success: false, message: 'Failed to fetch profile' };
  }
}

// Get partner withdraw data
export async function getPartnerWithdrawData() {
  try {
    const { affiliate, user } = await requirePartner();

    // Get wallet data
    const wallet = await prisma.affiliateWallet.findUnique({
      where: { marketerId: affiliate.id }
    });

    // Get withdrawal requests
    const withdrawals = await prisma.affiliateWithdrawalRequest.findMany({
      where: { marketerId: affiliate.id },
      orderBy: { requestedAt: 'desc' },
      take: 20
    });

    // Configuration for withdrawals
    const withdrawWeekday = 2; // Tuesday
    const minDepositsPerWeek = 5;
    const minWithdrawAmount = 10;

    const now = new Date();
    const currentDayOfWeek = now.getDay();
    const canWithdrawToday = currentDayOfWeek === withdrawWeekday;

    // Check for existing withdrawal this week
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - currentDayOfWeek);
    weekStart.setHours(0, 0, 0, 0);

    const existingWithdrawalThisWeek =
      await prisma.affiliateWithdrawalRequest.findFirst({
        where: {
          marketerId: affiliate.id,
          requestedAt: { gte: weekStart }
        }
      });

    // Count deposits this week from referred users
    const referralUserIds = await prisma.affiliateReferral
      .findMany({
        where: { marketerId: affiliate.id },
        select: { referredUserId: true }
      })
      .then((r) => r.map((x) => x.referredUserId));

    const depositsThisWeekCount = await prisma.transaction.count({
      where: {
        userId: { in: referralUserIds },
        type: 'DEPOSIT',
        status: 'SUCCESS',
        createdAt: { gte: weekStart }
      }
    });

    // Determine if user can withdraw now
    const walletBalance = Number(wallet?.balance) || 0;
    const canWithdrawNow =
      canWithdrawToday &&
      !existingWithdrawalThisWeek &&
      walletBalance > 0 &&
      depositsThisWeekCount >= minDepositsPerWeek;

    return {
      success: true,
      wallet: {
        balance: Number(wallet?.balance) || 0,
        totalEarned: Number(wallet?.totalEarned) || 0,
        totalWithdrawn: Number(wallet?.totalWithdrawn) || 0,
        status: wallet?.status || 'ACTIVE'
      },
      withdrawals: withdrawals.map((w) => ({
        id: w.id,
        amount: Number(w.amount),
        paymentMethod: w.paymentMethod,
        accountDetails: w.accountDetails,
        accountName: w.accountName,
        status: w.status,
        requestedAt: w.requestedAt.toISOString(),
        processedAt: w.processedAt?.toISOString() || null,
        notes: w.notes,
        rejectionReason: w.rejectionReason
      })),
      config: {
        canWithdrawToday,
        canWithdrawNow,
        minWithdrawAmount,
        minDepositsPerWeek,
        depositsThisWeekCount,
        withdrawWeekday,
        hasWithdrawRequestThisWeek: !!existingWithdrawalThisWeek
      },
      userName: user.name || user.username || 'Partner'
    };
  } catch (error) {
    console.error('getPartnerWithdrawData error:', error);
    return { success: false, message: 'Failed to fetch withdraw data' };
  }
}

// Create partner withdraw request
export async function createPartnerWithdrawRequest(data: {
  amount: number;
  paymentMethod: string;
  accountDetails: string;
  accountName: string;
}) {
  try {
    const { affiliate } = await requirePartner();

    // Get withdraw data to validate
    const withdrawData = await getPartnerWithdrawData();
    if (!withdrawData.success) {
      throw new Error('Failed to validate withdrawal');
    }

    const { wallet, config } = withdrawData;

    // Validations
    if (!config.canWithdrawToday) {
      throw new Error('Withdrawals are only available on Tuesday');
    }

    if (config.hasWithdrawRequestThisWeek) {
      throw new Error(
        'You have already submitted a withdrawal request this week'
      );
    }

    if (config.depositsThisWeekCount < config.minDepositsPerWeek) {
      throw new Error(
        `You need at least ${config.minDepositsPerWeek} user deposits this week. Current: ${config.depositsThisWeekCount}`
      );
    }

    if (data.amount > wallet.balance) {
      throw new Error('Insufficient balance');
    }

    if (data.amount < config.minWithdrawAmount) {
      throw new Error(
        `Minimum withdrawal amount is $${config.minWithdrawAmount}`
      );
    }

    const VALID_METHODS = ['BKASH', 'NAGAD', 'BINANCE'];
    if (!VALID_METHODS.includes(data.paymentMethod)) {
      throw new Error('Invalid payment method');
    }

    // Create withdrawal request
    await prisma.affiliateWithdrawalRequest.create({
      data: {
        marketerId: affiliate.id,
        amount: data.amount,
        paymentMethod: data.paymentMethod,
        accountDetails: data.accountDetails,
        accountName: data.accountName,
        status: 'PENDING'
      }
    });

    // Deduct from wallet
    await prisma.affiliateWallet.update({
      where: { marketerId: affiliate.id },
      data: {
        balance: { decrement: data.amount }
      }
    });

    return { success: true };
  } catch (error) {
    console.error('createPartnerWithdrawRequest error:', error);
    throw error;
  }
}

export async function getPartnerProfileStats() {
  try {
    const { affiliate, session } = await requirePartner();

    // Get wallet
    const wallet = await prisma.affiliateWallet.findUnique({
      where: { marketerId: affiliate.id }
    });

    // Get referral counts
    const totalReferrals = await prisma.affiliateReferral.count({
      where: { marketerId: affiliate.id }
    });

    // Get active referrals (users who have placed bets)
    const activeReferrals = await prisma.affiliateReferral.count({
      where: {
        marketerId: affiliate.id,
        totalBetLoss: { gt: 0 }
      }
    });

    // Get my affiliates count (if manager)
    let affiliatesCount = 0;
    if (session.user.role === 'AFFILIATE_MANAGER') {
      affiliatesCount = await prisma.affiliateMarketer.count({
        where: {
          OR: [
            { parentId: affiliate.id },
            { tlId: affiliate.id },
            { referredByMarketerId: affiliate.id }
          ]
        }
      });
    }

    return {
      promoCode: affiliate.promoCode,
      affiliateType: affiliate.affiliateType,
      status: affiliate.status,
      commissionPercentage: affiliate.commissionPercentage,
      totalReferrals,
      activeReferrals,
      totalEarned: Number(wallet?.totalEarned || 0),
      walletBalance: Number(wallet?.balance || 0),
      affiliatesCount
    };
  } catch (error) {
    console.error('getPartnerProfileStats error:', error);
    return null;
  }
}

export async function getPartnerSavedPaymentMethods() {
  try {
    const { affiliate } = await requirePartner();

    const methods = await prisma.affiliatePaymentMethod.findMany({
      where: { marketerId: affiliate.id },
      orderBy: { createdAt: 'desc' }
    });

    return methods.map((m) => ({
      id: m.id,
      type: m.type as 'BKASH' | 'NAGAD' | 'BINANCE',
      accountNumber: m.accountNumber,
      accountName: m.accountName,
      isDefault: m.isDefault
    }));
  } catch {
    return [];
  }
}

export async function savePartnerPaymentMethod(data: {
  type: 'BKASH' | 'NAGAD' | 'BINANCE';
  accountNumber: string;
  accountName: string | null;
}) {
  try {
    const { affiliate } = await requirePartner();

    // Check if already exists
    const existing = await prisma.affiliatePaymentMethod.findFirst({
      where: {
        marketerId: affiliate.id,
        type: data.type,
        accountNumber: data.accountNumber
      }
    });

    if (existing) {
      return { success: false, message: 'This payment method already exists' };
    }

    // Check limit (max 5 per type)
    const count = await prisma.affiliatePaymentMethod.count({
      where: {
        marketerId: affiliate.id,
        type: data.type
      }
    });

    if (count >= 5) {
      return {
        success: false,
        message: `Maximum 5 ${data.type} accounts allowed`
      };
    }

    await prisma.affiliatePaymentMethod.create({
      data: {
        marketerId: affiliate.id,
        type: data.type,
        accountNumber: data.accountNumber,
        accountName: data.accountName
      }
    });

    return { success: true };
  } catch (error) {
    console.error('savePartnerPaymentMethod error:', error);
    return { success: false, message: 'Failed to save payment method' };
  }
}

export async function deletePartnerPaymentMethod(id: string) {
  try {
    const { affiliate } = await requirePartner();

    // Verify ownership
    const method = await prisma.affiliatePaymentMethod.findFirst({
      where: {
        id,
        marketerId: affiliate.id
      }
    });

    if (!method) {
      return { success: false, message: 'Payment method not found' };
    }

    await prisma.affiliatePaymentMethod.delete({
      where: { id }
    });

    return { success: true };
  } catch (error) {
    console.error('deletePartnerPaymentMethod error:', error);
    return { success: false, message: 'Failed to delete payment method' };
  }
}
