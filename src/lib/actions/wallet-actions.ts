'use server';

import { getPendingTurnoverInfo } from '@/lib/turnover';
import {
  Channel,
  Currency,
  Prisma,
  TransactionStatus,
  TransactionType
} from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { auth } from 'auth';
import { revalidatePath } from 'next/cache';
import { prisma } from '../db';
import { generateTransactionId } from '../utils';

async function getUserId(): Promise<string> {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error('User not authenticated.');
  }
  return session.user.id as string;
}

export async function getWalletData() {
  const userId = await getUserId();

  let wallet = await prisma.wallet.findUnique({
    where: { userId },
    include: {
      transactions: {
        orderBy: { createdAt: 'desc' },
        take: 10
      }
    }
  });

  if (!wallet) {
    // Create a wallet if one doesn't exist for the user
    // This could also be done at user registration or first login
    wallet = await prisma.wallet.create({
      data: {
        userId,
        balance: 0 // Initial balance
      },
      include: {
        transactions: {
          orderBy: { createdAt: 'desc' },
          take: 10
        }
      }
    });
  }

  return {
    balance: wallet.balance.toNumber(),
    transactions: wallet.transactions.map((t) => ({
      ...t,
      amount: t.amount.toNumber(),
      createdAt: t.createdAt.toISOString()
    }))
  };
}

export async function getWalletBalance() {
  const userId = await getUserId();
  if (!userId) {
    throw new Error('User not authenticated.');
  }
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { wallet: { select: { balance: true } } }
  });
  if (!user) {
    throw new Error('User not found.');
  }
  return user.wallet?.balance.toNumber() ?? 0;
}

type BonusReferralCacheValue = {
  bonusAmount: number;
  referralAmount: number;
  currency: Currency;
};

const BONUS_REFERRAL_CACHE_TTL = 60 * 1000; // 1 minute
const bonusReferralCache = new Map<
  string,
  { value: BonusReferralCacheValue; expiresAt: number }
>();

export async function getBonusAndReferralBalance(options?: {
  force?: boolean;
}) {
  const force = options?.force ?? false;
  const userId = await getUserId();
  const cacheKey = userId;
  const now = Date.now();

  if (!force) {
    const cached = bonusReferralCache.get(cacheKey);
    if (cached && cached.expiresAt > now) {
      return cached.value;
    }
  }

  const [wallet, referralWallet, bonusWallet] = await Promise.all([
    prisma.wallet.findUnique({
      where: { userId },
      select: {
        currency: true
      }
    }),
    prisma.referralWallet.findUnique({
      where: { userId },
      select: {
        balance: true
      }
    }),
    prisma.bonusWallet.findUnique({
      where: { userId },
      select: {
        balance: true
      }
    })
  ]);

  const payload: BonusReferralCacheValue = {
    bonusAmount: bonusWallet?.balance?.toNumber() ?? 0,
    referralAmount: referralWallet?.balance?.toNumber() ?? 0,
    currency: wallet?.currency ?? Currency.BDT
  };

  bonusReferralCache.set(cacheKey, {
    value: payload,
    expiresAt: now + BONUS_REFERRAL_CACHE_TTL
  });

  return payload;
}

// User request withdrawal
export async function requestWithdrawal(formData: any): Promise<{
  success?: boolean;
  message?: string;
  errors?: Record<string, string[]>;
}> {
  const userId = await getUserId();

  const {
    amount,
    accountNumber,
    accountName,
    bankName,
    bankBranch,
    bankRoutingNumber,
    network,
    channel
  } = formData;

  const turnoverInfo = await getPendingTurnoverInfo(userId);
  if (turnoverInfo.remainingAmount > 0) {
    const remainingText = turnoverInfo.remainingAmount.toLocaleString(
      undefined,
      { minimumFractionDigits: 2, maximumFractionDigits: 2 }
    );
    return {
      success: false,
      message: `Complete ৳${remainingText} in gameplay to unlock withdrawals.`
    };
  }
  try {
    let decimalAmount: Decimal;
    try {
      decimalAmount = new Decimal(amount);
    } catch {
      return {
        success: false,
        message: 'Invalid withdrawal amount.'
      };
    }

    const MIN_WITHDRAWAL_BDT = new Decimal(300);
    if (decimalAmount.lessThan(MIN_WITHDRAWAL_BDT)) {
      return {
        success: false,
        message: 'Minimum withdrawal amount is ৳300.'
      };
    }

    await prisma.$transaction(async (tx) => {
      const wallet = await tx.wallet.findUniqueOrThrow({ where: { userId } });
      if (wallet.balance.lessThan(decimalAmount)) {
        throw new Error('Insufficient balance.');
      }
      // Create transaction record
      const trx = await tx.transaction.create({
        data: {
          userId,
          walletId: wallet.id,
          amount: decimalAmount,
          netAmount: decimalAmount,
          currency: 'BDT',
          channel: channel.channelName,
          type: TransactionType.WITHDRAWAL,
          status: TransactionStatus.PENDING,
          trxId: generateTransactionId(TransactionType.WITHDRAWAL),
          description: `Withdrawal request to ${channel.label} - Pending agent processing`,
          metadata: {
            accountName: accountName || null,
            bankName: bankName || null,
            bankBranch: bankBranch || null,
            bankRoutingNumber: bankRoutingNumber || null,
            network: network || null,
            ...channel
          }
        }
      });
      // Create withdrawal request
      await tx.withdrawalRequest.create({
        data: {
          userId,
          amount: decimalAmount,
          channel: channel.channelName,
          channelType: channel.channelType,
          currency: 'BDT',
          userAccountNumber: accountNumber,
          userAccountName: accountName || null,
          bankName: bankName || null,
          bankBranch: bankBranch || null,
          bankRoutingNumber: bankRoutingNumber || null,
          network: network || null,
          status: TransactionStatus.PENDING,
          transactionId: trx.id
        }
      });
      // Update wallet balance
      await tx.wallet.update({
        where: { id: wallet.id },
        data: {
          balance: {
            decrement: decimalAmount
          },
          totalWithdrawn: {
            increment: decimalAmount
          }
        }
      });
    });
    revalidatePath('/withdraw');
    revalidatePath('/profile/wallet');
    revalidatePath('/');
    return {
      success: true,
      message: 'Withdrawal request submitted successfully!'
    };
  } catch (error: any) {
    console.error('Withdrawal error:', error);
    return {
      message: error.message || 'Withdrawal failed.'
    };
  }
}

export type UserTransactionHistoryItem = {
  id: string;
  type: TransactionType;
  status: TransactionStatus;
  amount: number;
  currency: Currency;
  channel: Channel | null;
  fee: number | null;
  netAmount: number | null;
  commissionRate: number | null;
  commissionAmount: number | null;
  description: string | null;
  referenceId: string | null;
  trxId: string | null;
  providerTxnId: string | null;
  metadata: Prisma.JsonValue | null;
  createdAt: string;
  updatedAt: string;
  walletId: string | null;
  userId: string | null;
  agentId: string | null;
  balanceBefore: number | null;
  balanceAfter: number | null;
};

type UserTransactionHistoryResponse = {
  success: boolean;
  error?: string;
  transactions: UserTransactionHistoryItem[];
  nextCursor: string | null;
};

export async function getUserTransactionHistory(params?: {
  status?: TransactionStatus;
  type?: TransactionType;
  search?: string;
  restrictToTypes?: TransactionType[];
  withinDays?: number;
  limit?: number;
  cursor?: string;
}): Promise<UserTransactionHistoryResponse> {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return {
        success: false,
        error: 'Unauthorized',
        transactions: [],
        nextCursor: null
      };
    }

    const userId = session.user.id;
    const {
      status,
      type,
      search,
      limit = 30,
      cursor,
      restrictToTypes
    } = params ?? {};

    const where: Prisma.TransactionWhereInput = {
      OR: [
        { userId },
        {
          wallet: {
            userId
          }
        }
      ]
    };

    if (status) {
      where.status = status;
    }

    const hasTypeWhitelist =
      Array.isArray(restrictToTypes) && restrictToTypes.length > 0;
    if (type) {
      if (hasTypeWhitelist && !restrictToTypes!.includes(type)) {
        where.type = { in: restrictToTypes };
      } else {
        where.type = type;
      }
    } else if (hasTypeWhitelist) {
      where.type = { in: restrictToTypes };
    }

    if (params?.withinDays && params.withinDays > 0) {
      const fromDate = new Date();
      fromDate.setDate(fromDate.getDate() - params.withinDays);
      where.createdAt = { gte: fromDate };
    }

    if (search) {
      const searchFilter: Prisma.TransactionWhereInput = {
        OR: [
          { trxId: { contains: search, mode: 'insensitive' } },
          { providerTxnId: { contains: search, mode: 'insensitive' } },
          { referenceId: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
          { id: { contains: search, mode: 'insensitive' } }
        ]
      };

      if (Array.isArray(where.AND)) {
        where.AND = [...where.AND, searchFilter];
      } else if (where.AND) {
        where.AND = [where.AND, searchFilter];
      } else {
        where.AND = [searchFilter];
      }
    }

    const queryOptions: Prisma.TransactionFindManyArgs = {
      where,
      orderBy: { createdAt: 'desc' },
      take: limit
    };

    if (cursor) {
      queryOptions.cursor = { id: cursor };
      queryOptions.skip = 1;
    }

    const transactions = await prisma.transaction.findMany(queryOptions);

    const serializedTransactions: UserTransactionHistoryItem[] =
      transactions.map((transaction) => ({
        id: transaction.id,
        type: transaction.type,
        status: transaction.status,
        amount: transaction.amount.toNumber(),
        currency: transaction.currency,
        channel: transaction.channel ?? null,
        fee: transaction.fee ? transaction.fee.toNumber() : null,
        netAmount: transaction.netAmount
          ? transaction.netAmount.toNumber()
          : null,
        commissionRate: transaction.commissionRate ?? null,
        commissionAmount: transaction.commissionAmount
          ? transaction.commissionAmount.toNumber()
          : null,
        description: transaction.description,
        referenceId: transaction.referenceId,
        trxId: transaction.trxId,
        providerTxnId: transaction.providerTxnId,
        metadata: transaction.metadata ?? null,
        createdAt: transaction.createdAt.toISOString(),
        updatedAt: transaction.updatedAt.toISOString(),
        walletId: transaction.walletId,
        userId: transaction.userId,
        agentId: transaction.agentId,
        balanceBefore: transaction.balanceBefore
          ? transaction.balanceBefore.toNumber()
          : null,
        balanceAfter: transaction.balanceAfter
          ? transaction.balanceAfter.toNumber()
          : null
      }));

    const nextCursor =
      transactions.length === limit
        ? transactions[transactions.length - 1]?.id
        : null;

    return {
      success: true,
      transactions: serializedTransactions,
      nextCursor
    };
  } catch (error) {
    console.error('Get user transactions error:', error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Failed to fetch transactions',
      transactions: [],
      nextCursor: null
    };
  }
}

//! admin action
// Enhanced transactions retrieval with filters, pagination, and search
export async function getTransactions(params?: {
  page?: number;
  limit?: number;
  search?: string;
  // Supports single or multiple transaction types (e.g. "WITHDRAWAL,WIN")
  type?: TransactionType | TransactionType[] | string;
  status?: TransactionStatus;
  dateFrom?: Date;
  dateTo?: Date;
  minAmount?: number;
  maxAmount?: number;
  userId?: string;
  sortBy?: 'createdAt' | 'amount' | 'status';
  sortOrder?: 'asc' | 'desc';
}) {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new Error('Unauthorized');
    }

    const user = session.user as { role: string };
    const isAdmin =
      user.role === 'ADMIN' ||
      user.role === 'SUPER_ADMIN' ||
      user.role === 'ACCOUNTANT';

    if (!isAdmin) {
      throw new Error('Insufficient permissions');
    }

    const page = params?.page || 1;
    const limit = Math.min(params?.limit || 20, 100); // Limit max results
    const skip = (page - 1) * limit;

    const where: any = {};

    // Build dynamic filters
    if (params?.search) {
      where.OR = [
        { description: { contains: params.search, mode: 'insensitive' } },
        { referenceId: { contains: params.search, mode: 'insensitive' } },
        { trxId: { contains: params.search, mode: 'insensitive' } },
        { providerTxnId: { contains: params.search, mode: 'insensitive' } },
        { id: { contains: params.search, mode: 'insensitive' } },
        {
          wallet: {
            user: {
              OR: [
                { name: { contains: params.search, mode: 'insensitive' } },
                { username: { contains: params.search, mode: 'insensitive' } },
                { email: { contains: params.search, mode: 'insensitive' } }
              ]
            }
          }
        }
      ];
    }

    if (params?.type) {
      const t = params.type;
      if (Array.isArray(t)) {
        // Already an array of TransactionType
        where.type = { in: t };
      } else if (typeof t === 'string' && t.includes(',')) {
        // Parse comma-separated list from query string: "WITHDRAWAL,WIN"
        const parts = t
          .split(',')
          .map((v) => v.trim())
          .filter(Boolean) as TransactionType[];
        where.type = { in: parts };
      } else {
        // Single type value
        where.type = t as TransactionType;
      }
    }

    if (params?.status) {
      where.status = params.status;
    }

    if (params?.dateFrom || params?.dateTo) {
      where.createdAt = {};
      if (params.dateFrom) {
        where.createdAt.gte = new Date(params.dateFrom);
      }
      if (params.dateTo) {
        const dateTo = new Date(params.dateTo);
        dateTo.setHours(23, 59, 59, 999); // End of day
        where.createdAt.lte = dateTo;
      }
    }

    if (params?.minAmount || params?.maxAmount) {
      where.amount = {};
      if (params.minAmount) {
        where.amount.gte = params.minAmount;
      }
      if (params.maxAmount) {
        where.amount.lte = params.maxAmount;
      }
    }

    if (params?.userId) {
      where.wallet = {
        userId: params.userId
      };
    }

    // Sort order
    const sortBy = params?.sortBy || 'createdAt';
    const sortOrder = params?.sortOrder || 'desc';
    const orderBy: any = { [sortBy]: sortOrder };

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        include: {
          wallet: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  username: true,
                  email: true
                }
              }
            }
          }
        },
        orderBy,
        skip,
        take: limit
      }),
      prisma.transaction.count({ where })
    ]);

    // Convert Decimal objects to numbers for client components
    const serializedTransactions = transactions.map((transaction) => ({
      ...transaction,
      amount: transaction.amount.toNumber(),
      fee: transaction.fee ? transaction.fee.toNumber() : null,
      netAmount: transaction.netAmount
        ? transaction.netAmount.toNumber()
        : null,
      commissionAmount: transaction.commissionAmount
        ? transaction.commissionAmount.toNumber()
        : null,
      balanceBefore: transaction.balanceBefore
        ? transaction.balanceBefore.toNumber()
        : null,
      balanceAfter: transaction.balanceAfter
        ? transaction.balanceAfter.toNumber()
        : null,
      wallet: transaction.wallet
        ? {
            ...transaction.wallet,
            balance: transaction.wallet.balance.toNumber(),
            totalDeposited: transaction.wallet.totalDeposited.toNumber(),
            totalWithdrawn: transaction.wallet.totalWithdrawn.toNumber()
          }
        : null
    }));

    return {
      success: true,
      transactions: serializedTransactions,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  } catch (error) {
    console.error('Get transactions error:', error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Failed to fetch transactions',
      transactions: [],
      total: 0,
      page: 1,
      limit: 20,
      totalPages: 0
    };
  }
}
