'use server';

import { getSetting } from '@/lib/actions/setting.actions';
import { prisma } from '@/lib/db';
import { generateReferralCode } from '@/lib/utils';
import { hasRole } from '@/lib/utils/roles';
import {
  AffiliateStatus,
  PartnerApplicationStatus,
  UserRole,
  WithdrawalStatus
} from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { auth } from 'auth';
import bcrypt from 'bcryptjs';
import {
  applyAffiliateDailySettlement,
  reconcileAffiliateWeek
} from './affiliate.actions';

const AFF_USERNAME_CHARS = 'abcdefghijklmnopqrstuvwxyz0123456789';

function randomString(length: number): string {
  let s = '';
  for (let i = 0; i < length; i++) {
    s += AFF_USERNAME_CHARS.charAt(
      Math.floor(Math.random() * AFF_USERNAME_CHARS.length)
    );
  }
  return s;
}

async function ensureUniqueAffUsername(): Promise<string> {
  for (let i = 0; i < 15; i++) {
    const username = `aff_${randomString(6)}`;
    const exists = await prisma.user.findFirst({
      where: { username },
      select: { id: true }
    });
    if (!exists) return username;
  }
  return `aff_${randomString(6)}${Date.now().toString().slice(-4)}`;
}

async function requireAdmin() {
  const session = await auth();
  if (!session?.user) throw new Error('Unauthorized');
  const user = session.user as { role: string; id: string };
  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    throw new Error('Insufficient permissions');
  }
  return { id: user.id, role: user.role };
}

export async function getPartnerApplications(params?: {
  status?: PartnerApplicationStatus;
  q?: string;
}) {
  await requireAdmin();
  const status = params?.status;
  const q = params?.q?.trim();

  const where: any = {};
  if (status) where.status = status;
  if (q) {
    where.OR = [
      { email: { contains: q, mode: 'insensitive' } },
      { phone: { contains: q, mode: 'insensitive' } },
      { fullName: { contains: q, mode: 'insensitive' } }
    ];
  }

  const apps = await prisma.partnerApplication.findMany({
    where,
    orderBy: { createdAt: 'desc' }
  });
  return apps;
}

function parseApplicationMessage(message?: string | null) {
  if (!message)
    return {
      message: null as string | null,
      paymentMethod: null,
      socialLinks: null
    };
  try {
    const obj = JSON.parse(message);
    if (obj && typeof obj === 'object') {
      return {
        message: typeof obj.message === 'string' ? obj.message : message,
        paymentMethod:
          typeof obj.paymentMethod === 'string' ? obj.paymentMethod : null,
        socialLinks: obj.socialLinks ?? null
      };
    }
  } catch {}
  return { message, paymentMethod: null, socialLinks: null };
}

async function ensureUniquePromoCode(): Promise<string> {
  for (let i = 0; i < 10; i++) {
    const code = generateReferralCode().toUpperCase();
    const exists = await prisma.affiliateMarketer.findFirst({
      where: { promoCode: code },
      select: { id: true }
    });
    if (!exists) return code;
  }
  // fallback
  return `${generateReferralCode().toUpperCase()}${Date.now().toString().slice(-4)}`;
}

async function ensureUniqueAffiliateEmail(
  applicationEmail: string,
  applicationId: string
): Promise<string> {
  const base = applicationEmail.trim().toLowerCase();
  const exists = await prisma.user.findFirst({
    where: { email: base },
    select: { id: true }
  });
  if (!exists) return base;
  return `aff-${applicationId}@affiliate.local`;
}

export async function approvePartnerApplication(
  applicationId: string,
  opts?: { commissionPercentage?: number; promoCode?: string }
) {
  const admin = await requireAdmin();

  const app = await prisma.partnerApplication.findUnique({
    where: { id: applicationId }
  });
  if (!app) throw new Error('Application not found');
  if (app.status !== PartnerApplicationStatus.PENDING) {
    throw new Error('Only pending applications can be approved');
  }

  const { message, paymentMethod, socialLinks } = parseApplicationMessage(
    app.message
  );

  const defaultCommissionPctRaw = await getSetting(
    'affiliateDefaultCommissionPct'
  );
  const defaultCommissionPct = Number.parseInt(
    defaultCommissionPctRaw ?? '',
    10
  );
  const basePct = Number.isFinite(defaultCommissionPct)
    ? defaultCommissionPct
    : 25;
  const commissionPct =
    opts?.commissionPercentage != null &&
    Number.isFinite(opts.commissionPercentage) &&
    opts.commissionPercentage >= 5 &&
    opts.commissionPercentage <= 50
      ? opts.commissionPercentage
      : basePct;

  let promoCode: string;
  if (opts?.promoCode?.trim()) {
    const custom = opts.promoCode.trim().toUpperCase();
    const exists = await prisma.affiliateMarketer.findFirst({
      where: { promoCode: custom },
      select: { id: true }
    });
    if (exists) throw new Error('Promo code already in use');
    promoCode = custom;
  } else {
    promoCode = await ensureUniquePromoCode();
  }
  const baseUrl = (
    process.env.NEXT_PUBLIC_APP_URL || 'https://www.betheven.com'
  ).replace(/\/$/, '');
  const referralLink = `${baseUrl}/auth/register?promo=${promoCode}`;

  // Always create a new MARKETER user (spec: aff_ + random 6 chars, random password)
  const username = await ensureUniqueAffUsername();
  const rawPassword = randomString(10);
  const hashedPassword = await bcrypt.hash(rawPassword, 12);
  const email = await ensureUniqueAffiliateEmail(app.email ?? '', app.id);

  let newUserId: string;

  await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name: app.fullName ?? 'Affiliate',
        username,
        email,
        phone: app.phone ?? null,
        password: hashedPassword,
        role: UserRole.MARKETER,
        myReferralCode: generateReferralCode(),
        usedReferralCode: null
      },
      select: { id: true }
    });
    newUserId = user.id;

    await tx.wallet.create({
      data: { userId: user.id, balance: 0.0 }
    });

    const marketer = await tx.affiliateMarketer.create({
      data: {
        userId: user.id,
        applicantUserId: app.applicantUserId ?? undefined,
        partnerApplicationId: app.id,
        commissionPercentage: commissionPct,
        promoCode,
        referralLink,
        status: AffiliateStatus.ACTIVE,
        socialLinks: socialLinks ?? undefined,
        metadata: {
          applicationId: app.id,
          paymentMethod,
          socialLinks,
          message
        },
        wallet: {
          create: {
            balance: 0,
            totalEarned: 0,
            totalWithdrawn: 0
          }
        }
      },
      select: { id: true }
    });

    await tx.partnerApplication.update({
      where: { id: app.id },
      data: {
        status: PartnerApplicationStatus.APPROVED,
        reviewedAt: new Date(),
        reviewedBy: admin.id
      }
    });
  });

  // Notify credentials (Telegram or placeholder)
  const { sendAffiliateCredentials } = await import(
    '@/lib/notifications/telegram'
  );
  await sendAffiliateCredentials({
    applicantUserId: app.applicantUserId ?? undefined,
    newAffiliateUserId: newUserId,
    username,
    rawPassword,
    email: app.email ?? undefined
  }).catch((err) => {
    console.error('Affiliate credentials notification failed:', err);
  });

  return { success: true };
}

export async function rejectPartnerApplication(
  applicationId: string,
  reason?: string
) {
  const admin = await requireAdmin();
  const app = await prisma.partnerApplication.findUnique({
    where: { id: applicationId }
  });
  if (!app) throw new Error('Application not found');
  if (app.status !== PartnerApplicationStatus.PENDING) {
    throw new Error('Only pending applications can be rejected');
  }

  await prisma.partnerApplication.update({
    where: { id: applicationId },
    data: {
      status: PartnerApplicationStatus.REJECTED,
      reviewedAt: new Date(),
      reviewedBy: admin.id,
      message: reason ? JSON.stringify({ rejectedReason: reason }) : app.message
    }
  });
  return { success: true };
}

export async function getAffiliateManagementStats() {
  await requireAdmin();
  const [affiliates, pendingApps, walletSums] = await Promise.all([
    prisma.affiliateMarketer.findMany({
      select: { id: true, status: true }
    }),
    prisma.partnerApplication.count({ where: { status: 'PENDING' } }),
    prisma.affiliateWallet.aggregate({
      _sum: { balance: true }
    })
  ]);
  const totalAffiliates = affiliates.length;
  const activeAffiliates = affiliates.filter(
    (a) => a.status === 'ACTIVE'
  ).length;
  const totalCommission =
    walletSums._sum.balance != null ? Number(walletSums._sum.balance) : 0;
  return {
    totalAffiliates,
    activeAffiliates,
    pendingApplications: pendingApps,
    totalCommission
  };
}

export async function listAffiliates() {
  await requireAdmin();
  const rows = await prisma.affiliateMarketer.findMany({
    include: {
      user: {
        select: {
          id: true,
          name: true,
          username: true,
          email: true,
          phone: true
        }
      },
      wallet: true
    },
    orderBy: { createdAt: 'desc' }
  });
  return rows.map((m) => ({
    id: m.id,
    user: m.user,
    promoCode: m.promoCode,
    referralLink: m.referralLink,
    commissionPercentage: m.commissionPercentage,
    status: m.status,
    wallet: m.wallet
      ? {
          balance: m.wallet.balance.toNumber(),
          totalEarned: m.wallet.totalEarned.toNumber(),
          totalWithdrawn: m.wallet.totalWithdrawn.toNumber(),
          status: m.wallet.status
        }
      : null,
    metadata: m.metadata ?? null,
    createdAt: m.createdAt.toISOString()
  }));
}

export async function getAffiliateById(marketerId: string) {
  await requireAdmin();
  const marketer = await prisma.affiliateMarketer.findUnique({
    where: { id: marketerId },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          username: true,
          email: true,
          phone: true,
          profileImage: true,
          createdAt: true,
          isActive: true
        }
      },
      wallet: true,
      referrals: {
        include: {
          referredUser: {
            select: {
              id: true,
              name: true,
              username: true,
              email: true,
              createdAt: true,
              isActive: true,
              wallet: {
                select: {
                  balance: true
                }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: 20
      },
      withdrawalRequests: {
        orderBy: { createdAt: 'desc' },
        take: 20
      },
      commissions: {
        orderBy: { weekStartDate: 'desc' },
        take: 10
      },
      partnerApplication: {
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          website: true,
          trafficSource: true,
          status: true,
          appliedAt: true
        }
      }
    }
  });

  if (!marketer) {
    return { success: false as const, error: 'Affiliate not found' };
  }

  const referralsCount = await prisma.affiliateReferral.count({
    where: { marketerId: marketer.id }
  });

  return {
    success: true as const,
    affiliate: {
      id: marketer.id,
      userId: marketer.userId,
      user: marketer.user
        ? {
            ...marketer.user,
            profileImage: marketer.user.profileImage ?? null
          }
        : null,
      promoCode: marketer.promoCode,
      referralLink: marketer.referralLink,
      commissionPercentage: marketer.commissionPercentage,
      status: marketer.status,
      socialLinks: marketer.socialLinks,
      metadata: marketer.metadata ?? null,
      wallet: marketer.wallet
        ? {
            balance: marketer.wallet.balance.toNumber(),
            totalEarned: marketer.wallet.totalEarned.toNumber(),
            totalWithdrawn: marketer.wallet.totalWithdrawn.toNumber(),
            status: marketer.wallet.status
          }
        : null,
      referrals: marketer.referrals.map((r) => ({
        id: r.id,
        promoCode: r.promoCode,
        registeredAt: r.registeredAt.toISOString(),
        totalBetLoss: r.totalBetLoss.toNumber(),
        totalCommissionEarned: r.totalCommissionEarned.toNumber(),
        referredUser: {
          ...r.referredUser,
          wallet: r.referredUser.wallet
            ? {
                balance: r.referredUser.wallet.balance.toNumber()
              }
            : null
        }
      })),
      referralsCount,
      withdrawalRequests: marketer.withdrawalRequests.map((w) => ({
        id: w.id,
        amount: w.amount.toNumber(),
        paymentMethod: w.paymentMethod,
        accountDetails: w.accountDetails,
        accountName: w.accountName,
        status: w.status,
        requestedAt: w.requestedAt.toISOString(),
        processedAt: w.processedAt?.toISOString() ?? null,
        rejectionReason: w.rejectionReason ?? null
      })),
      commissions: marketer.commissions.map((c) => ({
        id: c.id,
        weekStartDate: c.weekStartDate.toISOString(),
        weekEndDate: c.weekEndDate.toISOString(),
        totalNetLoss: c.totalNetLoss.toNumber(),
        commissionPercentage: c.commissionPercentage,
        commissionAmount: c.commissionAmount.toNumber(),
        status: c.status,
        paidAt: c.paidAt?.toISOString() ?? null
      })),
      partnerApplication: marketer.partnerApplication
        ? {
            ...marketer.partnerApplication,
            appliedAt: marketer.partnerApplication.appliedAt.toISOString()
          }
        : null,
      createdAt: marketer.createdAt.toISOString(),
      updatedAt: marketer.updatedAt.toISOString()
    }
  };
}

export async function updateAffiliateCommission(
  marketerId: string,
  commissionPercentage: number
) {
  await requireAdmin();
  if (
    !Number.isFinite(commissionPercentage) ||
    commissionPercentage < 0 ||
    commissionPercentage > 100
  ) {
    throw new Error('Invalid commission');
  }
  await prisma.affiliateMarketer.update({
    where: { id: marketerId },
    data: { commissionPercentage }
  });
  return { success: true };
}

export async function updateAffiliateStatus(
  marketerId: string,
  status: AffiliateStatus
) {
  await requireAdmin();
  await prisma.affiliateMarketer.update({
    where: { id: marketerId },
    data: { status }
  });
  return { success: true };
}

export async function updateAffiliateUser(
  marketerId: string,
  data: {
    name?: string;
    username?: string;
    email?: string;
    phone?: string;
  }
) {
  await requireAdmin();
  const marketer = await prisma.affiliateMarketer.findUnique({
    where: { id: marketerId },
    select: { userId: true }
  });
  if (!marketer) throw new Error('Affiliate not found');

  const updateData: any = {};
  if (data.name !== undefined) updateData.name = data.name.trim();
  if (data.username !== undefined)
    updateData.username = data.username.trim().toLowerCase();
  if (data.email !== undefined)
    updateData.email = data.email.trim().toLowerCase();
  if (data.phone !== undefined) updateData.phone = data.phone.trim() || null;

  // Check for duplicate username/email
  if (updateData.username || updateData.email) {
    const existing = await prisma.user.findFirst({
      where: {
        AND: [
          { id: { not: marketer.userId } },
          {
            OR: [
              ...(updateData.username
                ? [{ username: updateData.username }]
                : []),
              ...(updateData.email ? [{ email: updateData.email }] : [])
            ]
          }
        ]
      },
      select: { id: true, username: true, email: true }
    });
    if (existing) {
      if (existing.username === updateData.username) {
        throw new Error('Username already in use');
      }
      if (existing.email === updateData.email) {
        throw new Error('Email already in use');
      }
    }
  }

  await prisma.user.update({
    where: { id: marketer.userId },
    data: updateData
  });
  return { success: true };
}

export async function updateAffiliateDetails(
  marketerId: string,
  data: {
    commissionPercentage?: number;
    status?: AffiliateStatus;
  }
) {
  await requireAdmin();
  const updateData: any = {};
  if (data.commissionPercentage !== undefined) {
    if (
      !Number.isFinite(data.commissionPercentage) ||
      data.commissionPercentage < 0 ||
      data.commissionPercentage > 100
    ) {
      throw new Error('Invalid commission percentage');
    }
    updateData.commissionPercentage = data.commissionPercentage;
  }
  if (data.status !== undefined) {
    updateData.status = data.status;
  }

  await prisma.affiliateMarketer.update({
    where: { id: marketerId },
    data: updateData
  });
  return { success: true };
}

export async function adjustAffiliateBalance(params: {
  marketerId: string;
  amount: number; // +/- allowed
  reason?: string;
}) {
  await requireAdmin();
  const amt = new Decimal(params.amount);
  if (!amt.isFinite()) throw new Error('Invalid amount');

  await prisma.$transaction(async (tx) => {
    const wallet = await tx.affiliateWallet.findUnique({
      where: { marketerId: params.marketerId }
    });
    if (!wallet) throw new Error('Affiliate wallet not found');

    await tx.affiliateWallet.update({
      where: { id: wallet.id },
      data: {
        balance: { increment: amt },
        totalEarned: amt.gt(0) ? { increment: amt } : undefined
      }
    });
  });

  return { success: true };
}

export async function listAffiliateWithdrawalRequests() {
  await requireAdmin();
  const rows = await prisma.affiliateWithdrawalRequest.findMany({
    include: {
      marketer: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              username: true,
              email: true,
              phone: true
            }
          }
        }
      }
    },
    orderBy: { createdAt: 'desc' },
    take: 100
  });
  return rows.map((r) => ({
    id: r.id,
    marketerId: r.marketerId,
    user: r.marketer.user,
    amount: r.amount.toNumber(),
    paymentMethod: r.paymentMethod,
    accountDetails: r.accountDetails,
    accountName: r.accountName,
    status: r.status,
    requestedAt: r.requestedAt.toISOString(),
    processedAt: r.processedAt?.toISOString() ?? null,
    processedBy: r.processedBy ?? null,
    notes: r.notes ?? null,
    rejectionReason: r.rejectionReason ?? null
  }));
}

export async function adminApproveAffiliateWithdrawalRequest(id: string) {
  const admin = await requireAdmin();
  const req = await prisma.affiliateWithdrawalRequest.findUnique({
    where: { id }
  });
  if (!req) throw new Error('Request not found');
  if (req.status !== WithdrawalStatus.PENDING)
    throw new Error('Only pending can be approved');

  await prisma.affiliateWithdrawalRequest.update({
    where: { id },
    data: {
      status: WithdrawalStatus.PROCESSING,
      processedAt: new Date(),
      processedBy: admin.id
    }
  });
  return { success: true };
}

export async function adminRejectAffiliateWithdrawalRequest(
  id: string,
  reason?: string
) {
  const admin = await requireAdmin();
  const req = await prisma.affiliateWithdrawalRequest.findUnique({
    where: { id }
  });
  if (!req) throw new Error('Request not found');

  await prisma.affiliateWithdrawalRequest.update({
    where: { id },
    data: {
      status: WithdrawalStatus.CANCELLED,
      processedAt: new Date(),
      processedBy: admin.id,
      rejectionReason: reason || 'Rejected'
    }
  });
  return { success: true };
}

export async function adminMarkAffiliateWithdrawalPaidRequest(id: string) {
  const admin = await requireAdmin();
  const req = await prisma.affiliateWithdrawalRequest.findUnique({
    where: { id }
  });
  if (!req) throw new Error('Request not found');
  if (
    ![WithdrawalStatus.PROCESSING, WithdrawalStatus.PENDING].includes(
      req.status
    )
  ) {
    throw new Error('Not payable in current status');
  }

  await prisma.$transaction(async (tx) => {
    const wallet = await tx.affiliateWallet.findUnique({
      where: { marketerId: req.marketerId }
    });
    if (!wallet) throw new Error('Affiliate wallet not found');
    if (wallet.balance.lt(req.amount))
      throw new Error('Insufficient affiliate balance');

    await tx.affiliateWallet.update({
      where: { id: wallet.id },
      data: {
        balance: { decrement: req.amount },
        totalWithdrawn: { increment: req.amount }
      }
    });

    await tx.affiliateWithdrawalRequest.update({
      where: { id },
      data: {
        status: WithdrawalStatus.COMPLETED,
        processedAt: new Date(),
        processedBy: admin.id
      }
    });
  });

  return { success: true };
}

export async function adminRunAffiliateDailySettlement(input?: {
  mode?: 'yesterday' | 'date';
  dateISO?: string;
}) {
  await requireAdmin();
  const mode = input?.mode ?? 'yesterday';
  let target = new Date();
  if (mode === 'yesterday') {
    target = new Date();
    target.setDate(target.getDate() - 1);
  } else if (input?.dateISO) {
    // dateISO from <input type="date"> => YYYY-MM-DD
    const parsed = new Date(`${input.dateISO}T00:00:00.000Z`);
    if (!Number.isNaN(parsed.getTime())) target = parsed;
  }

  await applyAffiliateDailySettlement(target);
  return { success: true };
}

export async function adminReconcileAffiliateWeek(marketerId: string) {
  await requireAdmin();
  const res = await reconcileAffiliateWeek(marketerId, new Date());
  return res;
}

export async function adminReconcileAffiliateWeekAll() {
  await requireAdmin();
  const marketers = await prisma.affiliateMarketer.findMany({
    where: { status: AffiliateStatus.ACTIVE },
    select: { id: true }
  });

  let ok = 0;
  let fail = 0;
  for (const m of marketers) {
    try {
      await reconcileAffiliateWeek(m.id, new Date());
      ok += 1;
    } catch {
      fail += 1;
    }
  }

  return { success: true as const, ok, fail, total: marketers.length };
}

export async function adminCreateAffiliateManager(input: {
  name: string;
  username: string;
  email: string;
  phone: string;
  password: string;
  commissionPercentage: number;
  affiliateType?: 'TL' | 'MANAGER' | 'AFFILIATE';
  parentTlId?: string; // For Manager - assign to TL
  parentManagerId?: string; // For Affiliate - assign to Manager
}) {
  await requireAdmin();

  const name = input.name.trim();
  const username = input.username.trim().toLowerCase();
  const email = input.email.trim().toLowerCase();
  const phone = input.phone.trim();
  const password = input.password;
  const affiliateType = input.affiliateType || 'AFFILIATE';

  if (!name || !username || !email || !phone || !password) {
    return { success: false as const, error: 'Missing required fields' };
  }
  if (password.length < 6) {
    return {
      success: false as const,
      error: 'Password must be at least 6 characters'
    };
  }
  if (
    !Number.isFinite(input.commissionPercentage) ||
    input.commissionPercentage < 0 ||
    input.commissionPercentage > 100
  ) {
    return { success: false as const, error: 'Invalid commission percentage' };
  }

  // Determine user role based on affiliate type
  let userRole: UserRole;
  if (affiliateType === 'TL') {
    userRole = UserRole.AFFILIATE_TL;
  } else if (affiliateType === 'MANAGER') {
    userRole = UserRole.AFFILIATE_MANAGER;
  } else {
    userRole = UserRole.AFFILIATE;
  }

  const baseUrl = (
    process.env.NEXT_PUBLIC_APP_URL || 'https://www.betheven.com'
  ).replace(/\/$/, '');
  const promoCode = await ensureUniquePromoCode();
  const referralLink = `${baseUrl}/auth/register?promo=${promoCode}`;
  const hashed = await bcrypt.hash(password, 12);

  // Generate TL Code if creating TL
  let tlCode: string | null = null;
  if (affiliateType === 'TL') {
    tlCode = `TL${Date.now().toString(36).toUpperCase()}`;
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const exists = await tx.user.findFirst({
        where: { OR: [{ email }, { username }] },
        select: { id: true }
      });
      if (exists) throw new Error('User already exists (email/username)');

      const user = await tx.user.create({
        data: {
          name,
          username,
          email,
          phone,
          password: hashed,
          currency: 'BDT',
          role: userRole,
          myReferralCode: generateReferralCode(),
          usedReferralCode: null
        },
        select: { id: true }
      });

      await tx.wallet.create({
        data: { userId: user.id, balance: 0.0, currency: 'BDT' }
      });

      // Determine parent based on affiliate type
      let parentId: string | null = null;
      let tlId: string | null = null;

      if (affiliateType === 'MANAGER' && input.parentTlId) {
        // Manager is under TL
        parentId = input.parentTlId;
        tlId = input.parentTlId;
      } else if (affiliateType === 'AFFILIATE' && input.parentManagerId) {
        // Affiliate is under Manager
        parentId = input.parentManagerId;
        // Get manager's TL
        const manager = await tx.affiliateMarketer.findUnique({
          where: { id: input.parentManagerId },
          select: { tlId: true }
        });
        tlId = manager?.tlId || null;
      }

      const marketer = await tx.affiliateMarketer.create({
        data: {
          userId: user.id,
          commissionPercentage: input.commissionPercentage,
          promoCode,
          referralLink,
          affiliateType,
          tlCode,
          parentId,
          tlId,
          teamCommissionPct:
            affiliateType === 'TL' ? 5 : affiliateType === 'MANAGER' ? 3 : null,
          status: AffiliateStatus.ACTIVE,
          metadata: {
            createdByAdmin: true
          },
          wallet: {
            create: { balance: 0, totalEarned: 0, totalWithdrawn: 0 }
          }
        },
        select: { id: true }
      });

      await tx.affiliateWallet.upsert({
        where: { marketerId: marketer.id },
        update: {},
        create: {
          marketerId: marketer.id,
          balance: 0,
          totalEarned: 0,
          totalWithdrawn: 0
        }
      });

      return { markerId: marketer.id, tlCode };
    });

    return { success: true as const, tlCode: result.tlCode };
  } catch (e: any) {
    return {
      success: false as const,
      error: e?.message || 'Failed to create affiliate manager'
    };
  }
}

// Get all TLs for dropdown selection
export async function getAllTLs() {
  await requireAdmin();

  const tls = await prisma.affiliateMarketer.findMany({
    where: { affiliateType: 'TL' },
    include: {
      user: { select: { name: true, email: true } }
    },
    orderBy: { createdAt: 'desc' }
  });

  return tls.map((tl) => ({
    id: tl.id,
    name: tl.user.name,
    email: tl.user.email,
    tlCode: tl.tlCode
  }));
}

// Get all Managers for dropdown selection
export async function getAllManagers() {
  await requireAdmin();

  const managers = await prisma.affiliateMarketer.findMany({
    where: { affiliateType: 'MANAGER' },
    include: {
      user: { select: { name: true, email: true, username: true } }
    },
    orderBy: { createdAt: 'desc' }
  });

  return managers.map((m) => ({
    id: m.id,
    name: m.user.name || m.user.username,
    email: m.user.email,
    promoCode: m.promoCode
  }));
}
