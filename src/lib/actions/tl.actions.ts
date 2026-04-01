'use server';

import { prisma } from '@/lib/db';
import { hasRole } from '@/lib/utils/roles';
import {
  AffiliateStatus,
  PartnerApplicationStatus,
  UserRole
} from '@prisma/client';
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

async function requireTL() {
  const session = await auth();
  if (!session?.user) throw new Error('Unauthorized');
  const user = session.user as { role: string; id: string };
  if (!hasRole(user, [UserRole.AFFILIATE_TL])) {
    throw new Error('Access denied: TL role required');
  }
  return { id: user.id, role: user.role };
}

async function getTLProfile(userId: string) {
  const tl = await prisma.affiliateMarketer.findFirst({
    where: {
      userId,
      affiliateType: 'TL'
    }
  });
  if (!tl) throw new Error('TL profile not found');
  return tl;
}

// Dashboard stats - Enhanced with detailed analytics
export async function getTLDashboardStats() {
  const user = await requireTL();
  const tl = await getTLProfile(user.id);

  // Date calculations
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());
  weekStart.setHours(0, 0, 0, 0);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  // Get all marketers under this TL (including TL itself)
  const teamMarketerIds = await prisma.affiliateMarketer
    .findMany({
      where: {
        OR: [{ id: tl.id }, { tlId: tl.id }]
      },
      select: { id: true }
    })
    .then((m) => m.map((x) => x.id));

  const [
    managersCount,
    affiliatesCount,
    pendingManagerApps,
    pendingAffiliateApps,
    totalReferrals,
    todayReferrals,
    weekReferrals,
    monthReferrals,
    totalClicks,
    todayClicks,
    weekClicks,
    monthClicks,
    convertedClicks,
    commissions,
    todayCommissions,
    weekCommissions,
    monthCommissions
  ] = await Promise.all([
    // Team counts
    prisma.affiliateMarketer.count({
      where: { tlId: tl.id, affiliateType: 'MANAGER' }
    }),
    prisma.affiliateMarketer.count({
      where: { tlId: tl.id, affiliateType: 'AFFILIATE' }
    }),
    prisma.affiliateManagerApplication.count({
      where: { assignedTlId: tl.id, status: 'PENDING' }
    }),
    prisma.affiliateApplication.count({
      where: { assignedParentId: tl.id, status: 'PENDING' }
    }),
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
    })
  ]);

  // Get wallet balance
  const wallet = await prisma.affiliateWallet.findFirst({
    where: { marketerId: tl.id }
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

  // Get recent managers with stats
  const recentManagers = await prisma.affiliateMarketer.findMany({
    where: { tlId: tl.id, affiliateType: 'MANAGER' },
    orderBy: { createdAt: 'desc' },
    take: 5,
    include: {
      user: { select: { name: true, email: true } },
      wallet: true,
      _count: { select: { referrals: true, children: true, clicks: true } }
    }
  });

  // Get recent applications
  const recentApplications = await prisma.affiliateManagerApplication.findMany({
    where: { assignedTlId: tl.id, status: 'PENDING' },
    orderBy: { createdAt: 'desc' },
    take: 5
  });

  // Top performing affiliates this month
  const topAffiliates = await prisma.affiliateCommission.groupBy({
    by: ['marketerId'],
    where: {
      marketerId: { in: teamMarketerIds },
      createdAt: { gte: monthStart }
    },
    _sum: { commissionAmount: true },
    orderBy: { _sum: { commissionAmount: 'desc' } },
    take: 5
  });

  // Get affiliate details for top performers
  const topAffiliateDetails = await prisma.affiliateMarketer.findMany({
    where: { id: { in: topAffiliates.map((a) => a.marketerId) } },
    include: { user: { select: { name: true, username: true } } }
  });

  // Calculate conversion rate
  const conversionRate =
    totalClicks > 0
      ? ((convertedClicks / totalClicks) * 100).toFixed(2)
      : '0.00';

  // Calculate net loss (deposits - withdrawals)
  const totalDeposits = Number(userDeposits._sum?.amount || 0);
  const totalWithdrawals = Number(userWithdrawals._sum?.amount || 0);
  const netLoss = totalDeposits - totalWithdrawals;

  const rate = await getExchangeRate();

  return {
    tlCode: tl.tlCode,
    promoCode: tl.promoCode,
    referralLink: tl.referralLink,
    stats: {
      // Team stats
      managersCount,
      affiliatesCount,
      pendingApplications: pendingManagerApps + pendingAffiliateApps,

      // Referral stats
      totalReferrals,
      todayReferrals,
      weekReferrals,
      monthReferrals,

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
      monthCommission: bdtToUsd(
        Number(monthCommissions._sum?.commissionAmount || 0),
        rate
      ),

      // User losses (converted to USD)
      totalNetLoss: bdtToUsd(Number(commissions._sum?.totalNetLoss || 0), rate),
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
    },
    recentManagers: recentManagers.map((m) => ({
      id: m.id,
      name: m.user.name,
      email: m.user.email,
      promoCode: m.promoCode,
      referrals: m._count.referrals,
      affiliates: m._count.children,
      clicks: m._count.clicks,
      walletBalance: bdtToUsd(m.wallet?.balance?.toNumber() || 0, rate),
      createdAt: m.createdAt.toISOString()
    })),
    recentApplications: recentApplications.map((a) => ({
      id: a.id,
      fullName: a.fullName,
      email: a.email,
      appliedAt: a.appliedAt.toISOString()
    })),
    topAffiliates: topAffiliates.map((a) => {
      const details = topAffiliateDetails.find((d) => d.id === a.marketerId);
      return {
        id: a.marketerId,
        name: details?.user.name || details?.user.username || 'Unknown',
        commission: bdtToUsd(Number(a._sum?.commissionAmount || 0), rate),
        type: details?.affiliateType || 'AFFILIATE'
      };
    })
  };
}

// Get all managers under TL
export async function getTLManagers() {
  const user = await requireTL();
  const tl = await getTLProfile(user.id);

  const managers = await prisma.affiliateMarketer.findMany({
    where: { tlId: tl.id, affiliateType: 'MANAGER' },
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { name: true, email: true, phone: true } },
      wallet: true,
      _count: { select: { children: true, referrals: true } }
    }
  });

  return managers.map((m) => ({
    id: m.id,
    name: m.user.name,
    email: m.user.email,
    phone: m.user.phone,
    promoCode: m.promoCode,
    referralLink: m.referralLink,
    commissionPercentage: m.commissionPercentage,
    status: m.status,
    affiliatesCount: m._count.children,
    referralsCount: m._count.referrals,
    walletBalance: m.wallet?.balance?.toNumber() || 0,
    totalEarned: m.wallet?.totalEarned?.toNumber() || 0,
    createdAt: m.createdAt.toISOString()
  }));
}

// Get all affiliates under TL (including those under managers)
export async function getTLAffiliates() {
  const user = await requireTL();
  const tl = await getTLProfile(user.id);

  const affiliates = await prisma.affiliateMarketer.findMany({
    where: { tlId: tl.id, affiliateType: 'AFFILIATE' },
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { name: true, email: true } },
      parent: {
        include: { user: { select: { name: true } } }
      },
      wallet: true,
      _count: { select: { referrals: true } }
    }
  });

  return affiliates.map((a) => ({
    id: a.id,
    name: a.user.name,
    email: a.user.email,
    promoCode: a.promoCode,
    referralLink: a.referralLink,
    commissionPercentage: a.commissionPercentage,
    status: a.status,
    managerName: a.parent?.user?.name || 'Direct to TL',
    referralsCount: a._count.referrals,
    walletBalance: a.wallet?.balance?.toNumber() || 0,
    totalEarned: a.wallet?.totalEarned?.toNumber() || 0,
    createdAt: a.createdAt.toISOString()
  }));
}

// Get manager applications
export async function getTLManagerApplications(
  status?: PartnerApplicationStatus
) {
  const user = await requireTL();
  const tl = await getTLProfile(user.id);

  const applications = await prisma.affiliateManagerApplication.findMany({
    where: {
      assignedTlId: tl.id,
      ...(status && { status })
    },
    orderBy: { createdAt: 'desc' }
  });

  return applications.map((a) => ({
    id: a.id,
    fullName: a.fullName,
    email: a.email,
    phone: a.phone,
    website: a.website,
    trafficSource: a.trafficSource,
    experience: a.experience,
    teamSize: a.teamSize,
    message: a.message,
    status: a.status,
    appliedAt: a.appliedAt.toISOString(),
    reviewedAt: a.reviewedAt?.toISOString() || null
  }));
}

// Approve manager application
export async function approveManagerApplication(
  applicationId: string,
  commissionPercentage?: number
) {
  const user = await requireTL();
  const tl = await getTLProfile(user.id);

  const application = await prisma.affiliateManagerApplication.findFirst({
    where: {
      id: applicationId,
      assignedTlId: tl.id,
      status: 'PENDING'
    }
  });

  if (!application) {
    return {
      success: false,
      error: 'Application not found or already processed'
    };
  }

  try {
    // Use stored username/password or generate if not available (for backward compatibility)
    const username =
      application.username ||
      application.email.split('@')[0] +
        '_mgr_' +
        Date.now().toString(36).slice(-4);
    const password =
      application.password || Math.random().toString(36).slice(-8);
    const isStoredPassword = !!application.password;

    const result = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          name: application.fullName,
          email: application.email,
          username,
          password: password, // Already hashed if from application
          phone: application.phone,
          role: 'AFFILIATE_MANAGER',
          emailVerified: true
        }
      });

      await tx.wallet.create({
        data: { userId: newUser.id, balance: 0.0, currency: 'BDT' }
      });

      const promoCode = `MGR${Date.now().toString(36).toUpperCase()}`;
      const referralLink = `/register?ref=${promoCode}`;

      const manager = await tx.affiliateMarketer.create({
        data: {
          userId: newUser.id,
          promoCode,
          referralLink,
          affiliateType: 'MANAGER',
          parentId: tl.id,
          tlId: tl.id,
          commissionPercentage: commissionPercentage || 30,
          status: AffiliateStatus.ACTIVE,
          wallet: {
            create: { balance: 0, totalEarned: 0, totalWithdrawn: 0 }
          }
        }
      });

      await tx.affiliateManagerApplication.update({
        where: { id: applicationId },
        data: {
          status: 'APPROVED',
          reviewedAt: new Date(),
          reviewedBy: user.id
        }
      });

      return { user: newUser, manager, isStoredPassword };
    });

    return {
      success: true,
      credentials: {
        email: result.user.email,
        username: result.user.username,
        passwordSet: result.isStoredPassword // If true, user already set their password during application
      }
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Failed to approve application'
    };
  }
}

// Reject manager application
export async function rejectManagerApplication(
  applicationId: string,
  reason: string
) {
  const user = await requireTL();
  const tl = await getTLProfile(user.id);

  const application = await prisma.affiliateManagerApplication.findFirst({
    where: {
      id: applicationId,
      assignedTlId: tl.id,
      status: 'PENDING'
    }
  });

  if (!application) {
    return {
      success: false,
      error: 'Application not found or already processed'
    };
  }

  await prisma.affiliateManagerApplication.update({
    where: { id: applicationId },
    data: {
      status: 'REJECTED',
      reviewedAt: new Date(),
      reviewedBy: user.id,
      rejectionReason: reason
    }
  });

  return { success: true };
}

// Toggle manager status
export async function toggleManagerStatus(managerId: string) {
  const user = await requireTL();
  const tl = await getTLProfile(user.id);

  const manager = await prisma.affiliateMarketer.findFirst({
    where: {
      id: managerId,
      tlId: tl.id,
      affiliateType: 'MANAGER'
    }
  });

  if (!manager) {
    return { success: false, error: 'Manager not found' };
  }

  const newStatus =
    manager.status === 'ACTIVE'
      ? AffiliateStatus.INACTIVE
      : AffiliateStatus.ACTIVE;

  await prisma.affiliateMarketer.update({
    where: { id: managerId },
    data: { status: newStatus }
  });

  return { success: true, newStatus };
}

// Update manager commission
export async function updateManagerCommission(
  managerId: string,
  commissionPercentage: number
) {
  const user = await requireTL();
  const tl = await getTLProfile(user.id);

  if (commissionPercentage < 0 || commissionPercentage > 100) {
    return { success: false, error: 'Invalid commission percentage' };
  }

  const manager = await prisma.affiliateMarketer.findFirst({
    where: {
      id: managerId,
      tlId: tl.id,
      affiliateType: 'MANAGER'
    }
  });

  if (!manager) {
    return { success: false, error: 'Manager not found' };
  }

  await prisma.affiliateMarketer.update({
    where: { id: managerId },
    data: { commissionPercentage }
  });

  return { success: true };
}

// Get TL referrals (direct referrals by TL)
export async function getTLReferrals() {
  const user = await requireTL();
  const tl = await getTLProfile(user.id);

  const referrals = await prisma.affiliateReferral.findMany({
    where: { marketerId: tl.id },
    orderBy: { createdAt: 'desc' },
    include: {
      referredUser: {
        select: { name: true, email: true, createdAt: true }
      }
    }
  });

  return referrals.map((r) => ({
    id: r.id,
    userName: r.referredUser.name,
    userEmail: r.referredUser.email,
    promoCode: r.promoCode,
    source: r.source,
    totalBetLoss: r.totalBetLoss.toNumber(),
    totalCommissionEarned: r.totalCommissionEarned.toNumber(),
    registeredAt: r.registeredAt.toISOString()
  }));
}

// Get TL commission history
export async function getTLCommissions() {
  const user = await requireTL();
  const tl = await getTLProfile(user.id);

  const commissions = await prisma.affiliateCommission.findMany({
    where: { marketerId: tl.id },
    orderBy: { createdAt: 'desc' },
    take: 100
  });

  return commissions.map((c) => ({
    id: c.id,
    amount: c.commissionAmount.toNumber(),
    type: 'Team Commission',
    status: c.status === 'PAID' ? ('paid' as const) : ('pending' as const),
    source: `Week: ${c.weekStartDate.toLocaleDateString()} - ${c.weekEndDate.toLocaleDateString()}`,
    date: c.createdAt.toISOString()
  }));
}

// Get team reports
export async function getTLReports(period: string = 'this_month') {
  const user = await requireTL();
  const tl = await getTLProfile(user.id);

  // Calculate date range based on period
  const now = new Date();
  let startDate: Date;
  let endDate: Date = now;

  switch (period) {
    case 'today':
      startDate = new Date(now);
      startDate.setHours(0, 0, 0, 0);
      break;
    case 'this_week':
      startDate = new Date(now);
      startDate.setDate(now.getDate() - now.getDay());
      startDate.setHours(0, 0, 0, 0);
      break;
    case 'this_month':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    case 'last_month':
      startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      endDate = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
      break;
    default:
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
  }

  // Get all team members under this TL (managers and their affiliates)
  const teamMarketers = await prisma.affiliateMarketer.findMany({
    where: {
      OR: [{ id: tl.id }, { tlId: tl.id }, { parent: { tlId: tl.id } }]
    },
    select: {
      id: true,
      promoCode: true,
      user: { select: { name: true } },
      affiliateType: true
    }
  });

  const teamMarketerIds = teamMarketers.map((m) => m.id);
  const teamPromoCodes = teamMarketers.map((m) => m.promoCode);

  // 1. TRAFFIC: Get click data from AffiliateClick
  const totalLinkClicks = await prisma.affiliateClick.count({
    where: {
      promoCode: { in: teamPromoCodes },
      clickedAt: { gte: startDate, lte: endDate }
    }
  });

  const uniqueClicks = await prisma.affiliateClick.groupBy({
    by: ['ipAddress'],
    where: {
      promoCode: { in: teamPromoCodes },
      clickedAt: { gte: startDate, lte: endDate }
    }
  });

  // Views = total link visits, Clicks = unique visitors, Direct links = 0 (not separately tracked)
  const views = totalLinkClicks;
  const clicks = uniqueClicks.length;
  const directLinks = 0;
  const clicksViewsRatio = views > 0 ? Math.round((clicks / views) * 100) : 0;

  // 2. REGISTRATIONS: Get from AffiliateReferral
  const registrations = await prisma.affiliateReferral.count({
    where: {
      marketerId: { in: teamMarketerIds },
      registeredAt: { gte: startDate, lte: endDate }
    }
  });

  const totalRegistrations = await prisma.affiliateReferral.count({
    where: { marketerId: { in: teamMarketerIds } }
  });

  const registrationsClicksRatio =
    clicks > 0 ? Math.round((registrations / clicks) * 100) : 0;

  // Get all referred user IDs
  const allReferrals = await prisma.affiliateReferral.findMany({
    where: { marketerId: { in: teamMarketerIds } },
    select: { referredUserId: true }
  });
  const referredUserIds = allReferrals.map((r) => r.referredUserId);

  // Period referrals
  const periodReferrals = await prisma.affiliateReferral.findMany({
    where: {
      marketerId: { in: teamMarketerIds },
      registeredAt: { gte: startDate, lte: endDate }
    },
    select: { referredUserId: true }
  });
  const periodReferredUserIds = periodReferrals.map((r) => r.referredUserId);

  // 3. Users with deposits (who have DEPOSIT transactions)
  const registrationsWithDeposits = await prisma.transaction
    .groupBy({
      by: ['userId'],
      where: {
        userId: { in: periodReferredUserIds },
        type: 'DEPOSIT',
        status: 'SUCCESS'
      }
    })
    .then((r) => r.length);

  const depositRegistrationRatio =
    registrations > 0
      ? Math.round((registrationsWithDeposits / registrations) * 100)
      : 0;

  // 4. DEPOSITS: Get from Transaction
  const newDeposits = await prisma.transaction.aggregate({
    where: {
      userId: { in: periodReferredUserIds },
      type: 'DEPOSIT',
      status: 'SUCCESS',
      createdAt: { gte: startDate, lte: endDate }
    },
    _sum: { amount: true },
    _count: true
  });

  const totalNewDepositAmount = Number(newDeposits._sum?.amount || 0);
  const newDepositors = await prisma.transaction
    .groupBy({
      by: ['userId'],
      where: {
        userId: { in: periodReferredUserIds },
        type: 'DEPOSIT',
        status: 'SUCCESS',
        createdAt: { gte: startDate, lte: endDate }
      }
    })
    .then((r) => r.length);
  const numberOfDeposits = newDeposits._count;

  // All time deposits
  const allDeposits = await prisma.transaction.aggregate({
    where: {
      userId: { in: referredUserIds },
      type: 'DEPOSIT',
      status: 'SUCCESS'
    },
    _sum: { amount: true }
  });
  const sumAllDeposits = Number(allDeposits._sum?.amount || 0);

  const accountsWithDeposits = await prisma.transaction
    .groupBy({
      by: ['userId'],
      where: {
        userId: { in: referredUserIds },
        type: 'DEPOSIT',
        status: 'SUCCESS'
      }
    })
    .then((r) => r.length);

  // 5. REVENUE: BET - WIN (net player loss = platform profit)
  const [periodBets, periodWins] = await Promise.all([
    prisma.transaction.aggregate({
      where: {
        userId: { in: referredUserIds },
        type: 'BET',
        status: 'SUCCESS',
        createdAt: { gte: startDate, lte: endDate }
      },
      _sum: { amount: true }
    }),
    prisma.transaction.aggregate({
      where: {
        userId: { in: referredUserIds },
        type: 'WIN',
        status: 'SUCCESS',
        createdAt: { gte: startDate, lte: endDate }
      },
      _sum: { amount: true }
    })
  ]);

  const revenue =
    Number(periodBets._sum?.amount || 0) - Number(periodWins._sum?.amount || 0);

  // Active players (who had any activity in period)
  const activePlayers = await prisma.transaction
    .groupBy({
      by: ['userId'],
      where: {
        userId: { in: referredUserIds },
        createdAt: { gte: startDate, lte: endDate }
      }
    })
    .then((r) => r.length);

  const avgProfitPerPlayer = activePlayers > 0 ? revenue / activePlayers : 0;

  // 6. COMMISSION: Real-time calculation from revenue
  // Get TL's team commission rate (default 25%)
  const teamCommissionRate =
    typeof tl.teamCommissionPct === 'object' && tl.teamCommissionPct !== null
      ? Number(tl.teamCommissionPct)
      : Number(tl.teamCommissionPct) || 25;

  // Calculate RS commission directly from revenue
  const rsCommission = revenue > 0 ? revenue * (teamCommissionRate / 100) : 0;
  const cpaCommission = 0;
  const referralCommission = 0;
  const bonusAmount = 0;
  const overallCommission = rsCommission + cpaCommission + referralCommission;

  // 7. MANAGER PERFORMANCE breakdown
  const managers = await prisma.affiliateMarketer.findMany({
    where: { tlId: tl.id, affiliateType: 'MANAGER' },
    include: {
      user: { select: { name: true } },
      children: { select: { id: true } }
    }
  });

  const managerPerformance = await Promise.all(
    managers.map(async (m) => {
      const managerAffiliateIds = [m.id, ...m.children.map((c) => c.id)];

      // Get referrals under this manager
      const mgrReferrals = await prisma.affiliateReferral.findMany({
        where: {
          marketerId: { in: managerAffiliateIds },
          registeredAt: { gte: startDate, lte: endDate }
        },
        select: { referredUserId: true }
      });
      const mgrUserIds = mgrReferrals.map((r) => r.referredUserId);

      // All referred users (all time)
      const mgrAllReferrals = await prisma.affiliateReferral.findMany({
        where: { marketerId: { in: managerAffiliateIds } },
        select: { referredUserId: true }
      });
      const mgrAllUserIds = mgrAllReferrals.map((r) => r.referredUserId);

      // Deposits
      const mgrDeposits = await prisma.transaction.aggregate({
        where: {
          userId: { in: mgrUserIds },
          type: 'DEPOSIT',
          status: 'SUCCESS',
          createdAt: { gte: startDate, lte: endDate }
        },
        _sum: { amount: true }
      });

      // With deposits
      const mgrWithDeposits = await prisma.transaction
        .groupBy({
          by: ['userId'],
          where: {
            userId: { in: mgrUserIds },
            type: 'DEPOSIT',
            status: 'SUCCESS'
          }
        })
        .then((r) => r.length);

      // Revenue (BET - WIN)
      const [mgrBets, mgrWins] = await Promise.all([
        prisma.transaction.aggregate({
          where: {
            userId: { in: mgrAllUserIds },
            type: 'BET',
            status: 'SUCCESS',
            createdAt: { gte: startDate, lte: endDate }
          },
          _sum: { amount: true }
        }),
        prisma.transaction.aggregate({
          where: {
            userId: { in: mgrAllUserIds },
            type: 'WIN',
            status: 'SUCCESS',
            createdAt: { gte: startDate, lte: endDate }
          },
          _sum: { amount: true }
        })
      ]);
      const mgrRevenue =
        Number(mgrBets._sum?.amount || 0) - Number(mgrWins._sum?.amount || 0);

      // Commission (real-time from revenue)
      const mgrCommission =
        mgrRevenue > 0 ? mgrRevenue * (teamCommissionRate / 100) : 0;

      return {
        name: m.user.name || 'Unknown',
        affiliatesCount: m.children.length,
        referrals: mgrReferrals.length,
        registrationsWithDeposits: mgrWithDeposits,
        deposits: Number(mgrDeposits._sum?.amount || 0),
        revenue: mgrRevenue,
        commission: mgrCommission
      };
    })
  );

  const rate = await getExchangeRate();

  return {
    success: true,
    data: {
      views,
      clicks,
      directLinks,
      clicksViewsRatio,
      registrations,
      totalRegistrations,
      registrationsClicksRatio,
      registrationsWithDeposits,
      depositRegistrationRatio,
      totalNewDepositAmount: bdtToUsd(totalNewDepositAmount, rate),
      newDepositors,
      accountsWithDeposits,
      sumAllDeposits: bdtToUsd(sumAllDeposits, rate),
      numberOfDeposits,
      revenue: bdtToUsd(revenue, rate),
      activePlayers,
      avgProfitPerPlayer: bdtToUsd(avgProfitPerPlayer, rate),
      bonusAmount: bdtToUsd(bonusAmount, rate),
      rsCommission: bdtToUsd(rsCommission, rate),
      cpaCommission: bdtToUsd(cpaCommission, rate),
      referralCommission: bdtToUsd(referralCommission, rate),
      overallCommission: bdtToUsd(overallCommission, rate),
      managerPerformance: managerPerformance.map((mp) => ({
        ...mp,
        deposits: bdtToUsd(mp.deposits, rate),
        revenue: bdtToUsd(mp.revenue, rate),
        commission: bdtToUsd(mp.commission, rate)
      })),
      period,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString()
    }
  };
}

// Get TL profile
export async function getTLProfileData() {
  const user = await requireTL();
  const tl = await getTLProfile(user.id);

  const tlUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      username: true
    }
  });

  return {
    user: tlUser,
    affiliate: {
      id: tl.id,
      tlCode: tl.tlCode,
      promoCode: tl.promoCode,
      referralLink: tl.referralLink,
      commissionPercentage: tl.commissionPercentage,
      teamCommissionPct: tl.teamCommissionPct,
      status: tl.status
    }
  };
}

// Get detailed dashboard stats with clicks, losses, etc.
export async function getTLDetailedDashboardStats(
  period: string = 'this_month'
) {
  const user = await requireTL();
  const tl = await getTLProfile(user.id);

  // Calculate date range
  const now = new Date();
  let startDate: Date;
  let prevStartDate: Date;

  switch (period) {
    case 'today':
      startDate = new Date(now);
      startDate.setHours(0, 0, 0, 0);
      prevStartDate = new Date(startDate);
      prevStartDate.setDate(prevStartDate.getDate() - 1);
      break;
    case 'yesterday':
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 1);
      startDate.setHours(0, 0, 0, 0);
      prevStartDate = new Date(startDate);
      prevStartDate.setDate(prevStartDate.getDate() - 1);
      break;
    case 'this_week':
      startDate = new Date(now);
      startDate.setDate(now.getDate() - now.getDay());
      startDate.setHours(0, 0, 0, 0);
      prevStartDate = new Date(startDate);
      prevStartDate.setDate(prevStartDate.getDate() - 7);
      break;
    case 'last_30_days':
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 30);
      prevStartDate = new Date(startDate);
      prevStartDate.setDate(prevStartDate.getDate() - 30);
      break;
    default: // this_month
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      prevStartDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  }

  // Get all marketers under this TL (including TL itself)
  const allMarketers = await prisma.affiliateMarketer.findMany({
    where: {
      OR: [{ id: tl.id }, { tlId: tl.id }]
    },
    select: { id: true, promoCode: true }
  });
  const marketerIds = allMarketers.map((m) => m.id);
  const promoCodes = allMarketers.map((m) => m.promoCode);

  // Get click stats
  const [totalClicks, periodClicks, conversions] = await Promise.all([
    prisma.affiliateClick.count({
      where: { promoCode: { in: promoCodes } }
    }),
    prisma.affiliateClick.count({
      where: {
        promoCode: { in: promoCodes },
        clickedAt: { gte: startDate }
      }
    }),
    prisma.affiliateClick.count({
      where: {
        promoCode: { in: promoCodes },
        clickedAt: { gte: startDate },
        converted: true
      }
    })
  ]);

  // Get referral stats
  const [totalReferrals, periodReferrals] = await Promise.all([
    prisma.affiliateReferral.count({
      where: { marketerId: { in: marketerIds } }
    }),
    prisma.affiliateReferral.count({
      where: {
        marketerId: { in: marketerIds },
        registeredAt: { gte: startDate }
      }
    })
  ]);

  // Get referred user IDs
  const referrals = await prisma.affiliateReferral.findMany({
    where: { marketerId: { in: marketerIds } },
    select: { referredUserId: true }
  });
  const referredUserIds = referrals.map((r) => r.referredUserId);

  // Get user deposit/withdrawal/bet stats
  const [totalDeposits, totalWithdrawals] = await Promise.all([
    prisma.transaction.aggregate({
      where: {
        userId: { in: referredUserIds },
        type: 'DEPOSIT',
        status: 'SUCCESS'
      },
      _sum: { amount: true }
    }),
    prisma.transaction.aggregate({
      where: {
        userId: { in: referredUserIds },
        type: 'WITHDRAWAL',
        status: 'SUCCESS'
      },
      _sum: { amount: true }
    })
  ]);

  // Get bet stats (bets and wins from transactions)
  const [betTotals, winTotals] = await Promise.all([
    prisma.transaction.aggregate({
      where: {
        userId: { in: referredUserIds },
        type: 'BET',
        status: 'SUCCESS'
      },
      _sum: { amount: true }
    }),
    prisma.transaction.aggregate({
      where: {
        userId: { in: referredUserIds },
        type: 'WIN',
        status: 'SUCCESS'
      },
      _sum: { amount: true }
    })
  ]);

  const totalBets = Number(betTotals._sum?.amount || 0);
  const totalWins = Number(winTotals._sum?.amount || 0);
  const netLoss = totalBets - totalWins; // User's net loss = TL's profit

  // Get commission data
  const commissions = await prisma.affiliateCommission.aggregate({
    where: { marketerId: { in: marketerIds } },
    _sum: { commissionAmount: true }
  });

  const periodCommissions = await prisma.affiliateCommission.aggregate({
    where: {
      marketerId: { in: marketerIds },
      weekStartDate: { gte: startDate }
    },
    _sum: { commissionAmount: true }
  });

  // Get wallet
  const wallet = await prisma.affiliateWallet.findFirst({
    where: { marketerId: tl.id }
  });

  // Get team stats
  const [managersCount, affiliatesCount] = await Promise.all([
    prisma.affiliateMarketer.count({
      where: { tlId: tl.id, affiliateType: 'MANAGER' }
    }),
    prisma.affiliateMarketer.count({
      where: { tlId: tl.id, affiliateType: 'AFFILIATE' }
    })
  ]);

  // Get device breakdown for clicks
  const deviceStats = await prisma.affiliateClick.groupBy({
    by: ['device'],
    where: {
      promoCode: { in: promoCodes },
      clickedAt: { gte: startDate }
    },
    _count: true
  });

  // Get daily trend for last 7 days
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(now.getDate() - 7);

  const dailyClicks = await prisma.affiliateClick.groupBy({
    by: ['clickedAt'],
    where: {
      promoCode: { in: promoCodes },
      clickedAt: { gte: sevenDaysAgo }
    },
    _count: true
  });

  return {
    period,
    overview: {
      totalClicks,
      periodClicks,
      conversions,
      conversionRate:
        periodClicks > 0
          ? ((conversions / periodClicks) * 100).toFixed(2)
          : '0.00',
      totalReferrals,
      periodReferrals,
      managersCount,
      affiliatesCount,
      teamSize: managersCount + affiliatesCount
    },
    financial: {
      totalDeposits: Number(totalDeposits._sum?.amount || 0),
      totalWithdrawals: Number(totalWithdrawals._sum?.amount || 0),
      totalBets,
      totalWins,
      netLoss,
      totalCommission: Number(commissions._sum?.commissionAmount || 0),
      periodCommission: Number(periodCommissions._sum?.commissionAmount || 0),
      walletBalance: wallet?.balance?.toNumber() || 0,
      totalEarned: wallet?.totalEarned?.toNumber() || 0,
      totalWithdrawn: wallet?.totalWithdrawn?.toNumber() || 0
    },
    devices: deviceStats.reduce(
      (
        acc: Record<string, number>,
        d: { device: string | null; _count: number }
      ) => {
        acc[d.device || 'unknown'] = d._count;
        return acc;
      },
      {} as Record<string, number>
    ),
    dailyTrend: dailyClicks.map((d: { clickedAt: Date; _count: number }) => ({
      date: d.clickedAt,
      clicks: d._count
    }))
  };
}

// Get click stats breakdown
export async function getTLClickStats(period: string = 'this_month') {
  const user = await requireTL();
  const tl = await getTLProfile(user.id);

  const now = new Date();
  let startDate: Date;

  switch (period) {
    case 'today':
      startDate = new Date(now);
      startDate.setHours(0, 0, 0, 0);
      break;
    case 'this_week':
      startDate = new Date(now);
      startDate.setDate(now.getDate() - now.getDay());
      startDate.setHours(0, 0, 0, 0);
      break;
    case 'last_30_days':
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 30);
      break;
    default:
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
  }

  // Get all promoCodes under TL
  const allMarketers = await prisma.affiliateMarketer.findMany({
    where: {
      OR: [{ id: tl.id }, { tlId: tl.id }]
    },
    include: {
      user: { select: { name: true } }
    }
  });

  // Get clicks per marketer
  const clicksByMarketer = await Promise.all(
    allMarketers.map(async (m) => {
      const [total, converted] = await Promise.all([
        prisma.affiliateClick.count({
          where: {
            promoCode: m.promoCode,
            clickedAt: { gte: startDate }
          }
        }),
        prisma.affiliateClick.count({
          where: {
            promoCode: m.promoCode,
            clickedAt: { gte: startDate },
            converted: true
          }
        })
      ]);

      return {
        id: m.id,
        name: m.user.name,
        promoCode: m.promoCode,
        type: m.affiliateType,
        clicks: total,
        conversions: converted,
        conversionRate:
          total > 0 ? ((converted / total) * 100).toFixed(2) : '0.00'
      };
    })
  );

  // Get source breakdown
  const promoCodes = allMarketers.map((m) => m.promoCode);
  const sourceStats = await prisma.affiliateClick.groupBy({
    by: ['source'],
    where: {
      promoCode: { in: promoCodes },
      clickedAt: { gte: startDate }
    },
    _count: true,
    orderBy: { _count: { source: 'desc' } },
    take: 10
  });

  // Get browser breakdown
  const browserStats = await prisma.affiliateClick.groupBy({
    by: ['browser'],
    where: {
      promoCode: { in: promoCodes },
      clickedAt: { gte: startDate }
    },
    _count: true,
    orderBy: { _count: { browser: 'desc' } },
    take: 5
  });

  // Get country breakdown (if available)
  const countryStats = await prisma.affiliateClick.groupBy({
    by: ['country'],
    where: {
      promoCode: { in: promoCodes },
      clickedAt: { gte: startDate },
      country: { not: null }
    },
    _count: true,
    orderBy: { _count: { country: 'desc' } },
    take: 10
  });

  return {
    period,
    byMarketer: clicksByMarketer.sort((a, b) => b.clicks - a.clicks),
    bySources: sourceStats.map(
      (s: { source: string | null; _count: number }) => ({
        source: s.source || 'Direct',
        count: s._count
      })
    ),
    byBrowser: browserStats.map(
      (b: { browser: string | null; _count: number }) => ({
        browser: b.browser || 'Unknown',
        count: b._count
      })
    ),
    byCountry: countryStats.map(
      (c: { country: string | null; _count: number }) => ({
        country: c.country || 'Unknown',
        count: c._count
      })
    )
  };
}

// Get user loss stats
export async function getTLUserLossStats(period: string = 'this_month') {
  const user = await requireTL();
  const tl = await getTLProfile(user.id);

  const now = new Date();
  let startDate: Date;

  switch (period) {
    case 'today':
      startDate = new Date(now);
      startDate.setHours(0, 0, 0, 0);
      break;
    case 'this_week':
      startDate = new Date(now);
      startDate.setDate(now.getDate() - now.getDay());
      startDate.setHours(0, 0, 0, 0);
      break;
    case 'last_30_days':
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 30);
      break;
    default:
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
  }

  // Get all marketers under TL
  const marketerIds = await prisma.affiliateMarketer
    .findMany({
      where: {
        OR: [{ id: tl.id }, { tlId: tl.id }]
      },
      select: { id: true }
    })
    .then((marketers) => marketers.map((m) => m.id));

  // Get referred users
  const referrals = await prisma.affiliateReferral.findMany({
    where: { marketerId: { in: marketerIds } },
    include: {
      referredUser: {
        select: {
          id: true,
          name: true,
          username: true,
          createdAt: true
        }
      },
      marketer: {
        include: {
          user: { select: { name: true } }
        }
      }
    }
  });

  // Get stats for each referred user
  const userStats = await Promise.all(
    referrals.map(async (ref) => {
      const [deposits, withdrawals, betTotals, winTotals] = await Promise.all([
        prisma.transaction.aggregate({
          where: {
            userId: ref.referredUserId,
            type: 'DEPOSIT',
            status: 'SUCCESS',
            createdAt: { gte: startDate }
          },
          _sum: { amount: true }
        }),
        prisma.transaction.aggregate({
          where: {
            userId: ref.referredUserId,
            type: 'WITHDRAWAL',
            status: 'SUCCESS',
            createdAt: { gte: startDate }
          },
          _sum: { amount: true }
        }),
        prisma.transaction.aggregate({
          where: {
            userId: ref.referredUserId,
            type: 'BET',
            status: 'SUCCESS',
            createdAt: { gte: startDate }
          },
          _sum: { amount: true },
          _count: true
        }),
        prisma.transaction.aggregate({
          where: {
            userId: ref.referredUserId,
            type: 'WIN',
            status: 'SUCCESS',
            createdAt: { gte: startDate }
          },
          _sum: { amount: true }
        })
      ]);

      const totalDeposit = Number(deposits._sum?.amount || 0);
      const totalWithdrawal = Number(withdrawals._sum?.amount || 0);
      const totalBet = Number(betTotals._sum?.amount || 0);
      const totalWin = Number(winTotals._sum?.amount || 0);
      const netLoss = totalBet - totalWin;

      return {
        userId: ref.referredUserId,
        userName: ref.referredUser.name || ref.referredUser.username,
        referredBy: ref.marketer.user.name,
        registeredAt: ref.registeredAt,
        totalDeposit,
        totalWithdrawal,
        totalBets: betTotals._count,
        totalBetAmount: totalBet,
        totalWin,
        netLoss
      };
    })
  );

  // Sort by net loss (highest first)
  const sortedUsers = userStats.sort((a, b) => b.netLoss - a.netLoss);

  // Calculate totals
  const totals = userStats.reduce(
    (acc, u) => ({
      deposits: acc.deposits + u.totalDeposit,
      withdrawals: acc.withdrawals + u.totalWithdrawal,
      bets: acc.bets + u.totalBetAmount,
      wins: acc.wins + u.totalWin,
      netLoss: acc.netLoss + u.netLoss
    }),
    { deposits: 0, withdrawals: 0, bets: 0, wins: 0, netLoss: 0 }
  );

  return {
    period,
    users: sortedUsers,
    totals,
    topLosers: sortedUsers.slice(0, 10),
    activeUsers: sortedUsers.filter((u) => u.totalBets > 0).length
  };
}

// Get commission breakdown by manager/affiliate
export async function getTLCommissionBreakdown(period: string = 'this_month') {
  const user = await requireTL();
  const tl = await getTLProfile(user.id);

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
    default:
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
  }

  // Get TL's own commission
  const tlCommissions = await prisma.affiliateCommission.findMany({
    where: {
      marketerId: tl.id,
      weekStartDate: { gte: startDate }
    },
    orderBy: { weekStartDate: 'desc' }
  });

  // Get managers and their commissions
  const managers = await prisma.affiliateMarketer.findMany({
    where: { tlId: tl.id, affiliateType: 'MANAGER' },
    include: {
      user: { select: { name: true } },
      wallet: true
    }
  });

  const managerCommissions = await Promise.all(
    managers.map(async (m) => {
      const commissions = await prisma.affiliateCommission.aggregate({
        where: {
          marketerId: m.id,
          weekStartDate: { gte: startDate }
        },
        _sum: { commissionAmount: true, totalNetLoss: true }
      });

      return {
        id: m.id,
        name: m.user.name,
        type: 'MANAGER',
        commissionPct: m.commissionPercentage,
        totalNetLoss: Number(commissions._sum?.totalNetLoss || 0),
        commissionEarned: Number(commissions._sum?.commissionAmount || 0),
        walletBalance: m.wallet?.balance?.toNumber() || 0
      };
    })
  );

  // Get affiliates and their commissions
  const affiliates = await prisma.affiliateMarketer.findMany({
    where: { tlId: tl.id, affiliateType: 'AFFILIATE' },
    include: {
      user: { select: { name: true } },
      wallet: true
    }
  });

  const affiliateCommissions = await Promise.all(
    affiliates.map(async (a) => {
      const commissions = await prisma.affiliateCommission.aggregate({
        where: {
          marketerId: a.id,
          weekStartDate: { gte: startDate }
        },
        _sum: { commissionAmount: true, totalNetLoss: true }
      });

      return {
        id: a.id,
        name: a.user.name,
        type: 'AFFILIATE',
        commissionPct: a.commissionPercentage,
        totalNetLoss: Number(commissions._sum?.totalNetLoss || 0),
        commissionEarned: Number(commissions._sum?.commissionAmount || 0),
        walletBalance: a.wallet?.balance?.toNumber() || 0
      };
    })
  );

  // TL's own totals
  const tlTotals = tlCommissions.reduce(
    (acc, c) => ({
      netLoss: acc.netLoss + Number(c.totalNetLoss),
      commission: acc.commission + Number(c.commissionAmount)
    }),
    { netLoss: 0, commission: 0 }
  );

  return {
    period,
    tl: {
      id: tl.id,
      commissionPct: tl.teamCommissionPct || 5,
      totalNetLoss: tlTotals.netLoss,
      commissionEarned: tlTotals.commission,
      commissionHistory: tlCommissions.map((c) => ({
        weekStart: c.weekStartDate,
        weekEnd: c.weekEndDate,
        netLoss: Number(c.totalNetLoss),
        commission: Number(c.commissionAmount),
        status: c.status
      }))
    },
    managers: managerCommissions.sort(
      (a, b) => b.commissionEarned - a.commissionEarned
    ),
    affiliates: affiliateCommissions.sort(
      (a, b) => b.commissionEarned - a.commissionEarned
    ),
    grandTotal: {
      managers: managerCommissions.reduce((a, m) => a + m.commissionEarned, 0),
      affiliates: affiliateCommissions.reduce(
        (a, a2) => a + a2.commissionEarned,
        0
      ),
      tl: tlTotals.commission
    }
  };
}

// Toggle affiliate status (Block/Unblock) by TL
export async function toggleAffiliateStatusByTL(affiliateId: string) {
  const user = await requireTL();
  const tl = await getTLProfile(user.id);

  const affiliate = await prisma.affiliateMarketer.findFirst({
    where: {
      id: affiliateId,
      tlId: tl.id,
      affiliateType: 'AFFILIATE'
    }
  });

  if (!affiliate) {
    return { success: false, error: 'Affiliate not found under your team' };
  }

  const newStatus =
    affiliate.status === 'ACTIVE'
      ? AffiliateStatus.INACTIVE
      : AffiliateStatus.ACTIVE;

  await prisma.affiliateMarketer.update({
    where: { id: affiliateId },
    data: { status: newStatus }
  });

  return { success: true, newStatus };
}

// Get all referred end-users under TL's network
export async function getTLUsers() {
  const user = await requireTL();
  const tl = await getTLProfile(user.id);

  // Get all marketers under TL (TL + managers + affiliates)
  const teamMarketerIds = await prisma.affiliateMarketer
    .findMany({
      where: {
        OR: [{ id: tl.id }, { tlId: tl.id }]
      },
      select: { id: true }
    })
    .then((m) => m.map((x) => x.id));

  const referrals = await prisma.affiliateReferral.findMany({
    where: { marketerId: { in: teamMarketerIds } },
    orderBy: { registeredAt: 'desc' },
    include: {
      referredUser: {
        select: {
          id: true,
          name: true,
          username: true,
          email: true,
          phone: true,
          isActive: true,
          createdAt: true,
          wallet: { select: { balance: true } }
        }
      },
      marketer: {
        select: {
          affiliateType: true,
          user: { select: { name: true } }
        }
      }
    }
  });

  // Deduplicate by user ID
  const seen = new Set<string>();
  const users = referrals
    .filter((r) => {
      if (seen.has(r.referredUserId)) return false;
      seen.add(r.referredUserId);
      return true;
    })
    .map((r) => ({
      id: r.referredUser.id,
      name: r.referredUser.name,
      username: r.referredUser.username,
      email: r.referredUser.email,
      phone: r.referredUser.phone,
      isActive: r.referredUser.isActive,
      balance: r.referredUser.wallet?.balance?.toNumber() || 0,
      referredBy: r.marketer?.user?.name || 'Unknown',
      referredByType: r.marketer?.affiliateType || 'AFFILIATE',
      promoCode: r.promoCode,
      registeredAt: r.registeredAt.toISOString()
    }));

  return users;
}

// Toggle user active status by TL
export async function toggleUserStatusByTL(userId: string) {
  const user = await requireTL();
  const tl = await getTLProfile(user.id);

  // Verify this user is referred by someone in TL's team
  const teamMarketerIds = await prisma.affiliateMarketer
    .findMany({
      where: {
        OR: [{ id: tl.id }, { tlId: tl.id }]
      },
      select: { id: true }
    })
    .then((m) => m.map((x) => x.id));

  const referral = await prisma.affiliateReferral.findFirst({
    where: {
      referredUserId: userId,
      marketerId: { in: teamMarketerIds }
    }
  });

  if (!referral) {
    return { success: false, error: 'User is not in your network' };
  }

  const targetUser = await prisma.user.findUnique({
    where: { id: userId },
    select: { isActive: true, role: true }
  });

  if (!targetUser) {
    return { success: false, error: 'User not found' };
  }

  // TL cannot block admins, agents, or other TLs
  const protectedRoles = [
    'ADMIN',
    'AGENT',
    'AFFILIATE_TL',
    'AFFILIATE_MANAGER'
  ];
  if (protectedRoles.includes(targetUser.role)) {
    return { success: false, error: 'Cannot change status of this user role' };
  }

  await prisma.user.update({
    where: { id: userId },
    data: { isActive: !targetUser.isActive }
  });

  return { success: true, newStatus: !targetUser.isActive };
}
