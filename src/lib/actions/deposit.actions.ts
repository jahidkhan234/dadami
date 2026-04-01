'use server';

import { ensureTurnoverRequirementForDeposit } from '@/lib/turnover';
import {
  Channel,
  TransactionStatus,
  TransactionType,
  UserRole
} from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { auth } from 'auth';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '../db';
import { generateTransactionId } from '../utils';
import { processReferralReward } from './referral.action';

// Enhanced schemas for deposit management
const AdminDepositSchema = z.object({
  userId: z.string().cuid('Invalid user ID'),
  amount: z.coerce
    .number()
    .positive('Amount must be positive')
    .min(0.01, 'Amount must be at least 0.01')
    .max(1000000, 'Amount cannot exceed 1,000,000'),
  description: z.string().optional(),
  paymentMethod: z.nativeEnum(Channel).optional(),
  referenceId: z.string().optional(),
  metadata: z.record(z.any()).optional()
});

const DepositApprovalSchema = z.object({
  transactionId: z.string().cuid('Invalid transaction ID'),
  status: z.nativeEnum(TransactionStatus),
  adminNotes: z.string().optional()
});

const BulkDepositSchema = z.object({
  deposits: z
    .array(
      z.object({
        userId: z.string().cuid(),
        amount: z.number().positive().min(0.01).max(1000000),
        description: z.string().optional(),
        paymentMethod: z.string().optional()
      })
    )
    .min(1)
    .max(100) // Limit bulk operations
});

// Enhanced deposit retrieval with advanced filtering
export async function getDeposits(params?: {
  page?: number;
  limit?: number;
  search?: string;
  trxIdSearch?: string;
  status?: TransactionStatus | TransactionStatus[];
  paymentMethod?: Channel | Channel[] | string | string[];
  dateFrom?: Date;
  dateTo?: Date;
  minAmount?: number;
  maxAmount?: number;
  userId?: string;
  sortBy?: 'createdAt' | 'amount' | 'status';
  sortOrder?: 'asc' | 'desc';
}) {
  console.log('getDeposits params:', params?.status);
  try {
    const session = await auth();
    if (!session?.user) {
      throw new Error('Unauthorized');
    }

    const user = session.user as { role: string };
    const isAdmin =
      user.role === UserRole.ADMIN ||
      user.role === UserRole.SUPER_ADMIN ||
      user.role === UserRole.ACCOUNTANT;

    if (!isAdmin) {
      throw new Error('Insufficient permissions');
    }

    const page = params?.page || 1;
    const limit = Math.min(params?.limit || 20, 100); // Limit max results
    const skip = (page - 1) * limit;

    const where: any = {
      type: TransactionType.DEPOSIT
    };

    const asArray = <T>(value: T | T[] | undefined | null): T[] => {
      if (!value) return [];
      return Array.isArray(value) ? value : [value];
    };

    const coerceChannels = (
      value: Channel | Channel[] | string | string[] | undefined
    ): Channel[] => {
      const values = asArray(value).filter(Boolean) as Array<Channel | string>;
      const valid = new Set(Object.values(Channel));
      return values
        .map((v) => (typeof v === 'string' ? v.trim().toUpperCase() : v))
        .filter((v): v is Channel => valid.has(v as Channel));
    };

    const coerceStatuses = (
      value: TransactionStatus | TransactionStatus[] | undefined
    ): TransactionStatus[] => {
      const values = asArray(value).filter(Boolean) as TransactionStatus[];
      const valid = new Set(Object.values(TransactionStatus));
      return values.filter((v) => valid.has(v));
    };

    // Build dynamic filters
    if (params?.search) {
      where.OR = [
        { description: { contains: params.search, mode: 'insensitive' } },
        { referenceId: { contains: params.search, mode: 'insensitive' } },
        { trxId: { contains: params.search, mode: 'insensitive' } },
        { providerTxnId: { contains: params.search, mode: 'insensitive' } },
        {
          user: {
            OR: [
              { name: { contains: params.search, mode: 'insensitive' } },
              { username: { contains: params.search, mode: 'insensitive' } },
              { email: { contains: params.search, mode: 'insensitive' } }
            ]
          }
        }
      ];
    }

    // Trx ID search only (Deposit Management request)
    if (params?.trxIdSearch) {
      where.trxId = {
        contains: params.trxIdSearch,
        mode: 'insensitive'
      };
    }

    const statuses = coerceStatuses(params?.status);
    if (statuses.length > 0) {
      where.status = statuses.length === 1 ? statuses[0] : { in: statuses };
    }

    const channels = coerceChannels(params?.paymentMethod);
    if (channels.length > 0) {
      where.channel = channels.length === 1 ? channels[0] : { in: channels };
    }

    if (params?.dateFrom || params?.dateTo) {
      where.createdAt = {};
      if (params.dateFrom) {
        where.createdAt.gte = params.dateFrom;
      }
      if (params.dateTo) {
        where.createdAt.lte = params.dateTo;
      }
    }

    if (params?.minAmount || params?.maxAmount) {
      where.amount = {};
      if (params.minAmount) {
        where.amount.gte = new Decimal(params.minAmount);
      }
      if (params.maxAmount) {
        where.amount.lte = new Decimal(params.maxAmount);
      }
    }

    if (params?.userId) {
      where.userId = params.userId;
    }

    // Build sorting
    const orderBy: any = {};
    const sortBy = params?.sortBy || 'createdAt';
    const sortOrder = params?.sortOrder || 'desc';
    orderBy[sortBy] = sortOrder;

    const [deposits, total, stats] = await Promise.all([
      prisma.transaction.findMany({
        where,
        select: {
          id: true,
          userId: true,
          agentId: true,
          type: true,
          status: true,
          currency: true,
          channel: true,
          amount: true,
          description: true,
          referenceId: true,
          trxId: true,
          providerTxnId: true,
          createdAt: true,
          updatedAt: true,
          user: {
            select: {
              id: true,
              name: true,
              username: true,
              email: true,
              role: true,
              currency: true
            }
          },
          agent: {
            select: {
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
        skip,
        take: limit,
        orderBy
      }),
      prisma.transaction.count({ where }),
      // Get summary statistics
      prisma.transaction.aggregate({
        where,
        _sum: { amount: true },
        _avg: { amount: true },
        _count: { status: true }
      })
    ]);

    // Get status breakdown
    const statusBreakdown = await prisma.transaction.groupBy({
      by: ['status'],
      where: { ...where },
      _count: { status: true },
      _sum: { amount: true }
    });

    return {
      // IMPORTANT: must be plain JSON (no Prisma Decimal objects) for Client Components
      deposits: deposits.map((deposit) => ({
        id: deposit.id,
        userId: deposit.userId,
        agentId: deposit.agentId,
        type: deposit.type,
        status: deposit.status,
        currency: deposit.currency,
        channel: deposit.channel,
        amount: deposit.amount.toNumber(),
        description: deposit.description ?? undefined,
        referenceId: deposit.referenceId ?? undefined,
        trxId: deposit.trxId ?? undefined,
        providerTxnId: deposit.providerTxnId ?? undefined,
        user: deposit.user
          ? {
              id: deposit.user.id,
              name: deposit.user.name,
              username: deposit.user.username,
              email: deposit.user.email,
              role: deposit.user.role,
              currency: deposit.user.currency ?? undefined
            }
          : null,
        agent: deposit.agent?.user
          ? {
              id: deposit.agent.user.id,
              name: deposit.agent.user.name,
              username: deposit.agent.user.username,
              email: deposit.agent.user.email
            }
          : null,
        createdAt: deposit.createdAt.toISOString(),
        updatedAt: deposit.updatedAt.toISOString()
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      stats: {
        totalAmount: stats._sum.amount?.toNumber() || 0,
        averageAmount: stats._avg.amount?.toNumber() || 0,
        totalCount: stats._count.status || 0
      },
      statusBreakdown: statusBreakdown.map((item) => ({
        status: item.status,
        count: item._count.status,
        amount: item._sum.amount?.toNumber() || 0
      }))
    };
  } catch (error) {
    console.error('Get deposits error:', error);
    throw new Error('Failed to fetch deposits');
  }
}

// Get deposit by ID with full details
export async function getDepositById(id: string) {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new Error('Unauthorized');
    }

    const user = session.user as { role: string };
    const isAdmin = [UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.ACCOUNTANT]
      .map((role) => role.toString())
      .includes(user.role);

    if (!isAdmin) {
      throw new Error('Insufficient permissions');
    }

    const deposit = await prisma.transaction.findUnique({
      where: {
        id,
        type: TransactionType.DEPOSIT
      },
      select: {
        id: true,
        userId: true,
        agentId: true,
        type: true,
        status: true,
        currency: true,
        channel: true,
        amount: true,
        description: true,
        referenceId: true,
        trxId: true,
        providerTxnId: true,
        processedAt: true,
        createdAt: true,
        updatedAt: true,
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            email: true,
            phone: true,
            role: true,
            currency: true,
            createdAt: true,
            wallet: {
              select: {
                id: true,
                balance: true,
                currency: true,
                status: true,
                createdAt: true,
                updatedAt: true
              }
            }
          }
        }
      }
    });

    if (!deposit) {
      return { success: false, error: 'Deposit not found' };
    }

    return {
      success: true,
      deposit: {
        id: deposit.id,
        userId: deposit.userId,
        agentId: deposit.agentId,
        type: deposit.type,
        status: deposit.status,
        currency: deposit.currency,
        channel: deposit.channel,
        amount: deposit.amount.toNumber(),
        description: deposit.description ?? undefined,
        referenceId: deposit.referenceId ?? undefined,
        trxId: deposit.trxId ?? undefined,
        providerTxnId: deposit.providerTxnId ?? undefined,
        processedAt: deposit.processedAt?.toISOString(),
        user: deposit.user
          ? {
              ...deposit.user,
              createdAt: deposit.user.createdAt.toISOString(),
              wallet: deposit.user.wallet
                ? {
                    ...deposit.user.wallet,
                    balance: deposit.user.wallet.balance.toNumber(),
                    createdAt: deposit.user.wallet.createdAt.toISOString(),
                    updatedAt: deposit.user.wallet.updatedAt.toISOString()
                  }
                : null
            }
          : null,
        createdAt: deposit.createdAt.toISOString(),
        updatedAt: deposit.updatedAt.toISOString()
      }
    };
  } catch (error) {
    console.error('Get deposit by ID error:', error);
    return { success: false, error: 'Failed to fetch deposit' };
  }
}

// Admin create deposit (manual deposit)
export async function createManualDeposit(formData: FormData) {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new Error('Unauthorized');
    }

    const user = session.user as { role: string };
    const isAdmin = user.role === 'ADMIN' || user.role === 'SUPER_ADMIN';

    if (!isAdmin) {
      throw new Error('Insufficient permissions');
    }

    const data = {
      userId: formData.get('userId') as string,
      amount: parseFloat(formData.get('amount') as string),
      description: formData.get('description') as string,
      paymentMethod: formData.get('paymentMethod') as string,
      referenceId: formData.get('referenceId') as string,
      metadata: formData.get('metadata')
        ? JSON.parse(formData.get('metadata') as string)
        : undefined
    };

    const validatedData = AdminDepositSchema.parse(data);

    // Verify user exists and has a wallet
    const targetUser = await prisma.user.findUnique({
      where: { id: validatedData.userId },
      include: { wallet: true }
    });

    if (!targetUser) {
      throw new Error('User not found');
    }

    if (!targetUser.wallet) {
      throw new Error('User does not have a wallet');
    }

    const decimalAmount = new Decimal(validatedData.amount);
    const transactionId = generateTransactionId(TransactionType.DEPOSIT);

    const result = await prisma.$transaction(async (tx) => {
      // Update wallet balance
      const updatedWallet = await tx.wallet.update({
        where: { id: targetUser.wallet!.id },
        data: {
          balance: {
            increment: decimalAmount
          }
        }
      });

      // Create transaction record
      const transaction = await tx.transaction.create({
        data: {
          walletId: updatedWallet.id,
          userId: validatedData.userId,
          amount: decimalAmount,
          type: TransactionType.DEPOSIT,
          status: TransactionStatus.SUCCESS,
          description:
            validatedData.description ||
            `Manual deposit of ${decimalAmount.toFixed(2)}`,
          channel: validatedData.paymentMethod,
          referenceId: validatedData.referenceId,
          trxId: transactionId,
          metadata: validatedData.metadata
            ? JSON.stringify(validatedData.metadata)
            : undefined
        },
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
        }
      });

      await ensureTurnoverRequirementForDeposit({
        tx,
        deposit: transaction
      });

      // Trigger first deposit bonus if this is the user's first deposit
      const { maybeCreateFirstDepositBonusForDeposit } = await import(
        './bonus.actions'
      );
      await maybeCreateFirstDepositBonusForDeposit({
        userId: validatedData.userId,
        amount: decimalAmount,
        currency: transaction.currency,
        depositTransactionId: transaction.id
      });

      return transaction;
    });

    revalidatePath('/dashboard/deposits');
    revalidatePath('/dashboard/transactions');

    await processReferralReward(validatedData.userId, decimalAmount.toNumber());

    return {
      success: true,
      deposit: {
        ...result,
        amount: result.amount.toNumber()
      }
    };
  } catch (error) {
    console.error('Create manual deposit error:', error);
    if (error instanceof z.ZodError) {
      return { success: false, error: error.errors[0].message };
    }
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create deposit'
    };
  }
}

// Update deposit status (approve/reject)
export async function updateDepositStatus(formData: FormData) {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new Error('Unauthorized');
    }

    const user = session.user as { role: string };
    const isAdmin = user.role === 'ADMIN' || user.role === 'SUPER_ADMIN';

    if (!isAdmin) {
      throw new Error('Insufficient permissions');
    }

    const data = {
      transactionId: formData.get('transactionId') as string,
      status: formData.get('status') as TransactionStatus,
      adminNotes: formData.get('adminNotes') as string
    };

    const validatedData = DepositApprovalSchema.parse(data);

    const existingDeposit = await prisma.transaction.findUnique({
      where: {
        id: validatedData.transactionId,
        type: TransactionType.DEPOSIT
      },
      include: { wallet: true }
    });

    if (!existingDeposit) {
      throw new Error('Deposit not found');
    }

    if (existingDeposit.status === TransactionStatus.SUCCESS) {
      throw new Error('Deposit already completed');
    }

    const result = await prisma.$transaction(async (tx) => {
      // If approving a pending deposit, update wallet balance
      if (
        validatedData.status === TransactionStatus.SUCCESS &&
        existingDeposit.status === TransactionStatus.PENDING
      ) {
        await tx.wallet.update({
          where: { id: existingDeposit.walletId as string },
          data: {
            balance: {
              increment: existingDeposit.amount
            }
          }
        });
      }

      // If rejecting a completed deposit, deduct from wallet
      if (
        validatedData.status === TransactionStatus.FAILED &&
        existingDeposit.status === TransactionStatus.SUCCESS
      ) {
        const wallet = await tx.wallet.findUnique({
          where: { id: existingDeposit.walletId as string }
        });

        if (wallet && wallet.balance.gte(existingDeposit.amount)) {
          await tx.wallet.update({
            where: { id: existingDeposit.walletId as string },
            data: {
              balance: {
                decrement: existingDeposit.amount
              }
            }
          });
        } else {
          throw new Error('Insufficient wallet balance for reversal');
        }
      }

      // Update transaction status
      const updatedDeposit = await tx.transaction.update({
        where: { id: validatedData.transactionId },
        data: {
          status: validatedData.status,
          description: validatedData.adminNotes
            ? `${existingDeposit.description || ''} | Admin: ${validatedData.adminNotes}`
            : existingDeposit.description
        },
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
        }
      });

      if (validatedData.status === TransactionStatus.SUCCESS) {
        await ensureTurnoverRequirementForDeposit({
          tx,
          deposit: updatedDeposit
        });

        // Trigger first deposit bonus if this is the user's first deposit
        if (updatedDeposit.userId) {
          const { maybeCreateFirstDepositBonusForDeposit } = await import(
            './bonus.actions'
          );
          await maybeCreateFirstDepositBonusForDeposit({
            userId: updatedDeposit.userId,
            amount: updatedDeposit.amount,
            currency: updatedDeposit.currency,
            depositTransactionId: updatedDeposit.id
          });
        }
      }

      return updatedDeposit;
    });

    revalidatePath('/dashboard/deposits');
    revalidatePath(`/dashboard/deposits/${validatedData.transactionId}`);

    return {
      success: true,
      deposit: {
        ...result,
        amount: result.amount.toNumber()
      }
    };
  } catch (error) {
    console.error('Update deposit status error:', error);
    if (error instanceof z.ZodError) {
      return { success: false, error: error.errors[0].message };
    }
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to update deposit status'
    };
  }
}

// Bulk deposit operations todo
export async function createBulkDeposits(formData: FormData) {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new Error('Unauthorized');
    }

    const user = session.user as { role: string };
    const isAdmin = user.role === UserRole.SUPER_ADMIN;

    if (!isAdmin) {
      throw new Error('Insufficient permissions');
    }

    const depositsData = JSON.parse(formData.get('deposits') as string);
    const validatedData = BulkDepositSchema.parse({ deposits: depositsData });

    const results = await prisma.$transaction(async (tx) => {
      const createdDeposits = [];

      for (const depositData of validatedData.deposits) {
        // Verify user exists and has wallet
        const targetUser = await tx.user.findUnique({
          where: { id: depositData.userId },
          include: { wallet: true }
        });

        if (!targetUser || !targetUser.wallet) {
          throw new Error(
            `User ${depositData.userId} not found or has no wallet`
          );
        }

        const decimalAmount = new Decimal(depositData.amount);
        const transactionId = generateTransactionId(TransactionType.DEPOSIT);

        // Update wallet balance
        await tx.wallet.update({
          where: { id: targetUser.wallet.id },
          data: {
            balance: { increment: decimalAmount }
          }
        });

        // Create transaction
        const transaction = await tx.transaction.create({
          data: {
            walletId: targetUser.wallet.id,
            userId: depositData.userId,
            amount: decimalAmount,
            type: TransactionType.DEPOSIT,
            status: TransactionStatus.SUCCESS,
            description:
              depositData.description ||
              `Bulk deposit of ${decimalAmount.toFixed(2)}`,
            // channel: depositData.paymentMethod,
            trxId: transactionId
          }
        });

        await ensureTurnoverRequirementForDeposit({
          tx,
          deposit: transaction
        });

        createdDeposits.push({
          ...transaction,
          amount: transaction.amount.toNumber()
        });
      }

      return createdDeposits;
    });

    revalidatePath('/dashboard/deposits');
    return { success: true, deposits: results };
  } catch (error) {
    console.error('Bulk deposit error:', error);
    if (error instanceof z.ZodError) {
      return { success: false, error: error.errors[0].message };
    }
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to create bulk deposits'
    };
  }
}

// Get deposit with full details including related data
export async function getDepositWithDetails(depositId: string) {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new Error('Unauthorized');
    }

    const user = session.user as { role: string };
    const isAdmin = [UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.ACCOUNTANT]
      .map((role) => role.toString())
      .includes(user.role);

    if (!isAdmin) {
      throw new Error('Insufficient permissions');
    }

    const deposit = await prisma.transaction.findUnique({
      where: {
        id: depositId,
        type: TransactionType.DEPOSIT
      },
      select: {
        id: true,
        userId: true,
        agentId: true,
        type: true,
        status: true,
        currency: true,
        channel: true,
        amount: true,
        fee: true,
        netAmount: true,
        commissionRate: true,
        commissionAmount: true,
        providerTxnId: true,
        trxId: true,
        referenceId: true,
        description: true,
        failureReason: true,
        metadata: true,
        processedAt: true,
        createdAt: true,
        updatedAt: true,
        parentTransactionId: true,
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            email: true,
            phone: true,
            role: true,
            currency: true,
            createdAt: true,
            wallet: {
              select: {
                id: true,
                balance: true,
                currency: true,
                status: true,
                createdAt: true,
                updatedAt: true
              }
            }
          }
        },
        agent: {
          select: {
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
      }
    });

    if (!deposit) {
      return { success: false, error: 'Deposit not found' };
    }

    // Get related transactions (same user, same time period)
    const relatedTransactions = await prisma.transaction.findMany({
      where: {
        userId: deposit.userId,
        id: { not: depositId },
        createdAt: {
          gte: new Date(deposit.createdAt.getTime() - 24 * 60 * 60 * 1000), // 24 hours before
          lte: new Date(deposit.createdAt.getTime() + 24 * 60 * 60 * 1000) // 24 hours after
        }
      },
      take: 10,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        userId: true,
        type: true,
        status: true,
        currency: true,
        channel: true,
        amount: true,
        description: true,
        trxId: true,
        referenceId: true,
        createdAt: true,
        user: {
          select: {
            name: true,
            username: true
          }
        }
      }
    });

    // Get user recent transactions (last 20)
    const userRecentTransactions = await prisma.transaction.findMany({
      where: {
        userId: deposit.userId
      },
      take: 20,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        userId: true,
        type: true,
        status: true,
        currency: true,
        channel: true,
        amount: true,
        description: true,
        trxId: true,
        referenceId: true,
        createdAt: true,
        user: {
          select: {
            name: true,
            username: true
          }
        }
      }
    });

    // Get audit logs for this deposit
    const auditLogs = await prisma.auditLog.findMany({
      where: {
        entityType: 'Transaction',
        entityId: depositId
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            email: true,
            role: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return {
      success: true,
      deposit: {
        id: deposit.id,
        userId: deposit.userId,
        agentId: deposit.agentId,
        type: deposit.type,
        status: deposit.status,
        currency: deposit.currency,
        channel: deposit.channel,
        amount: deposit.amount.toNumber(),
        fee: deposit.fee?.toNumber(),
        netAmount: deposit.netAmount?.toNumber(),
        commissionRate: deposit.commissionRate ?? undefined,
        commissionAmount: deposit.commissionAmount?.toNumber(),
        providerTxnId: deposit.providerTxnId ?? undefined,
        trxId: deposit.trxId ?? undefined,
        referenceId: deposit.referenceId ?? undefined,
        description: deposit.description ?? undefined,
        failureReason: deposit.failureReason ?? undefined,
        metadata: deposit.metadata ?? undefined,
        processedAt: deposit.processedAt?.toISOString(),
        parentTransactionId: deposit.parentTransactionId ?? undefined,
        agent: deposit.agent?.user
          ? {
              id: deposit.agent.user.id,
              name: deposit.agent.user.name,
              username: deposit.agent.user.username,
              email: deposit.agent.user.email
            }
          : null,
        user: deposit.user
          ? {
              ...deposit.user,
              createdAt: deposit.user.createdAt.toISOString(),
              wallet: deposit.user.wallet
                ? {
                    ...deposit.user.wallet,
                    balance: deposit.user.wallet.balance.toNumber(),
                    createdAt: deposit.user.wallet.createdAt.toISOString(),
                    updatedAt: deposit.user.wallet.updatedAt.toISOString()
                  }
                : null
            }
          : null,
        createdAt: deposit.createdAt.toISOString(),
        updatedAt: deposit.updatedAt.toISOString()
      },
      relatedTransactions: relatedTransactions.map((tx) => ({
        amount: tx.amount.toNumber(),
        createdAt: tx.createdAt.toISOString(),
        id: tx.id,
        userId: tx.userId,
        type: tx.type,
        status: tx.status,
        currency: tx.currency,
        channel: tx.channel,
        description: tx.description ?? undefined,
        trxId: tx.trxId ?? undefined,
        referenceId: tx.referenceId ?? undefined,
        user: tx.user
      })),
      userRecentTransactions: userRecentTransactions.map((tx) => ({
        amount: tx.amount.toNumber(),
        createdAt: tx.createdAt.toISOString(),
        id: tx.id,
        userId: tx.userId,
        type: tx.type,
        status: tx.status,
        currency: tx.currency,
        channel: tx.channel,
        description: tx.description ?? undefined,
        trxId: tx.trxId ?? undefined,
        referenceId: tx.referenceId ?? undefined,
        user: tx.user
      })),
      auditLogs: auditLogs.map((log) => ({
        ...log,
        oldValues: log.oldValues
          ? typeof log.oldValues === 'string'
            ? JSON.parse(log.oldValues)
            : log.oldValues
          : null,
        newValues: log.newValues
          ? typeof log.newValues === 'string'
            ? JSON.parse(log.newValues)
            : log.newValues
          : null,
        createdAt: log.createdAt.toISOString()
      }))
    };
  } catch (error) {
    console.error('Get deposit with details error:', error);
    return { success: false, error: 'Failed to fetch deposit details' };
  }
}

export async function getDepositAgentSummary(params?: {
  dateFrom?: Date;
  dateTo?: Date;
}) {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new Error('Unauthorized');
    }

    const user = session.user as { role: string };
    const isAdmin =
      user.role === UserRole.ADMIN ||
      user.role === UserRole.SUPER_ADMIN ||
      user.role === UserRole.ACCOUNTANT;

    if (!isAdmin) {
      throw new Error('Insufficient permissions');
    }

    const where: any = {
      type: TransactionType.DEPOSIT,
      agentId: { not: null }
    };

    if (params?.dateFrom || params?.dateTo) {
      where.createdAt = {};
      if (params.dateFrom) where.createdAt.gte = params.dateFrom;
      if (params.dateTo) where.createdAt.lte = params.dateTo;
    }

    const nonSuccessStatuses: TransactionStatus[] = [
      TransactionStatus.PENDING,
      TransactionStatus.FAILED,
      TransactionStatus.CANCELLED,
      TransactionStatus.REVERSED
    ];

    const grouped = await prisma.transaction.groupBy({
      by: ['agentId', 'status'],
      where,
      _count: { id: true },
      _sum: { amount: true }
    });

    const agentIds = Array.from(
      new Set(grouped.map((g) => g.agentId).filter(Boolean) as string[])
    );

    const agents = await prisma.agentProfile.findMany({
      where: { id: { in: agentIds } },
      include: {
        user: {
          select: { id: true, name: true, username: true, email: true }
        }
      }
    });

    const agentMap = new Map(agents.map((a) => [a.id, a]));

    const rows = agentIds
      .map((agentId) => {
        const agent = agentMap.get(agentId);
        const items = grouped.filter((g) => g.agentId === agentId);

        const success = items.find(
          (i) => i.status === TransactionStatus.SUCCESS
        );
        const failed = items.find((i) => i.status === TransactionStatus.FAILED);
        const nonSuccess = items.filter((i) =>
          nonSuccessStatuses.includes(i.status)
        );

        const nonSuccessAmount = nonSuccess.reduce(
          (sum, i) => sum + (i._sum.amount?.toNumber() || 0),
          0
        );
        const nonSuccessCount = nonSuccess.reduce(
          (sum, i) => sum + (i._count.id || 0),
          0
        );

        return {
          agentId,
          agentUser: agent?.user
            ? {
                id: agent.user.id,
                name: agent.user.name,
                username: agent.user.username,
                email: agent.user.email
              }
            : null,
          successAmount: success?._sum.amount?.toNumber() || 0,
          successCount: success?._count.id || 0,
          failedAmount: failed?._sum.amount?.toNumber() || 0,
          failedCount: failed?._count.id || 0,
          nonSuccessAmount,
          nonSuccessCount
        };
      })
      .sort((a, b) => b.successAmount - a.successAmount);

    return {
      success: true,
      totalAgents: agentIds.length,
      rows
    };
  } catch (error) {
    console.error('Get deposit agent summary error:', error);
    return { success: false, error: 'Failed to fetch agent summary' };
  }
}

// Get deposit analytics
export async function getDepositAnalytics(params?: {
  dateFrom?: Date;
  dateTo?: Date;
  groupBy?: 'day' | 'week' | 'month';
}) {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new Error('Unauthorized');
    }

    const user = session.user as { role: string };
    // Fixed error: isAdmin should be a boolean, not an array or invalid expression
    const isAdmin =
      user.role === 'ADMIN' ||
      user.role === 'SUPER_ADMIN' ||
      user.role === 'ACCOUNTANT';

    if (!isAdmin) {
      throw new Error('Insufficient permissions');
    }

    const dateFrom =
      params?.dateFrom || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // 30 days ago
    const dateTo = params?.dateTo || new Date();

    const where = {
      type: TransactionType.DEPOSIT,
      createdAt: {
        gte: dateFrom,
        lte: dateTo
      }
    };

    const nonSuccessStatuses: TransactionStatus[] = [
      TransactionStatus.PENDING,
      TransactionStatus.FAILED,
      TransactionStatus.CANCELLED,
      TransactionStatus.REVERSED
    ];

    const [totalStats, statusBreakdown, channelBreakdown, txs] =
      await Promise.all([
        prisma.transaction.aggregate({
          where,
          _sum: { amount: true },
          _avg: { amount: true },
          _count: { id: true },
          _min: { amount: true },
          _max: { amount: true }
        }),
        prisma.transaction.groupBy({
          by: ['status'],
          where,
          _count: { id: true },
          _sum: { amount: true }
        }),
        prisma.transaction.groupBy({
          by: ['channel'],
          where,
          _count: { id: true },
          _sum: { amount: true }
        }),
        prisma.transaction.findMany({
          where,
          select: { createdAt: true, status: true, amount: true }
        })
      ]);

    // Build daily series: success vs non-success
    const dayKey = (d: Date) => d.toISOString().slice(0, 10); // YYYY-MM-DD (UTC)
    const dailyMap = new Map<
      string,
      {
        date: string;
        success_count: number;
        success_amount: number;
        non_success_count: number;
        non_success_amount: number;
      }
    >();

    for (const tx of txs) {
      const key = dayKey(tx.createdAt);
      const row = dailyMap.get(key) || {
        date: key,
        success_count: 0,
        success_amount: 0,
        non_success_count: 0,
        non_success_amount: 0
      };

      const amount = tx.amount.toNumber();
      if (tx.status === TransactionStatus.SUCCESS) {
        row.success_count += 1;
        row.success_amount += amount;
      } else if (nonSuccessStatuses.includes(tx.status)) {
        row.non_success_count += 1;
        row.non_success_amount += amount;
      }

      dailyMap.set(key, row);
    }

    const dailyStats = Array.from(dailyMap.values()).sort((a, b) =>
      a.date < b.date ? -1 : 1
    );

    return {
      success: true,
      analytics: {
        totalStats: {
          totalAmount: totalStats._sum.amount?.toNumber() || 0,
          averageAmount: totalStats._avg.amount?.toNumber() || 0,
          totalCount: totalStats._count.id || 0,
          minAmount: totalStats._min.amount?.toNumber() || 0,
          maxAmount: totalStats._max.amount?.toNumber() || 0
        },
        statusBreakdown: statusBreakdown.map((item) => ({
          status: item.status,
          count: item._count.id,
          amount: item._sum.amount?.toNumber() || 0
        })),
        channelBreakdown: channelBreakdown.map((item) => ({
          channel: item.channel || 'Unknown',
          count: item._count.id,
          amount: item._sum.amount?.toNumber() || 0
        })),
        dailyStats
      }
    };
  } catch (error) {
    console.error('Get deposit analytics error:', error);
    return { success: false, error: 'Failed to fetch analytics' };
  }
}
