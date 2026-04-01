'use server';

import {
  Channel,
  DisputeStatus,
  Prisma,
  TransactionStatus,
  TransactionType,
  UserRole,
  WithdrawalStatus
} from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { auth } from 'auth';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '../db';
import { getIpAddress, getOSInfo } from '../utils/getOSinfo';

const AssignAgentSchema = z.object({
  withdrawalId: z.string().min(1, 'Withdrawal ID is required'),
  agentId: z.string().min(1, 'Agent ID is required'),
  notes: z.string().optional()
});

const UpdateStatusSchema = z.object({
  withdrawalId: z.string().min(1, 'Withdrawal ID is required'),
  status: z.nativeEnum(WithdrawalStatus),
  notes: z.string().optional(),
  disputeReason: z.string().optional()
});

const UnassignAgentSchema = z.object({
  withdrawalId: z.string().min(1, 'Withdrawal ID is required'),
  notes: z.string().optional()
});

const BulkActionSchema = z.object({
  withdrawalIds: z
    .array(z.string())
    .min(1, 'At least one withdrawal must be selected'),
  action: z.enum(['assign', 'approve', 'reject', 'cancel']),
  agentId: z.string().optional(),
  notes: z.string().optional()
});

async function cancelAndRefundWithdrawalInTx(params: {
  tx: Prisma.TransactionClient;
  withdrawalId: string;
  actorUserId: string;
  notes?: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  auditAction: string;
  auditDescription?: string;
  auditMetadata?: Record<string, unknown>;
}) {
  const {
    tx,
    withdrawalId,
    actorUserId,
    notes,
    ipAddress,
    userAgent,
    auditAction,
    auditDescription,
    auditMetadata
  } = params;

  const withdrawal = await tx.withdrawalRequest.findUnique({
    where: { id: withdrawalId }
  });
  if (!withdrawal) throw new Error('Withdrawal not found');

  // Idempotency: do not refund twice
  if (withdrawal.status === WithdrawalStatus.CANCELLED) {
    return { refunded: false, alreadyCancelled: true };
  }

  // Safety: do not cancel completed withdrawals (money should have left the system)
  if (withdrawal.status === WithdrawalStatus.COMPLETED) {
    throw new Error('Cannot cancel a completed withdrawal');
  }

  if (!withdrawal.transactionId) {
    throw new Error('Withdrawal transaction not found');
  }

  const wallet = await tx.wallet.findUnique({
    where: { userId: withdrawal.userId }
  });
  if (!wallet) throw new Error('User wallet not found');

  const amount = new Decimal(withdrawal.amount);

  // Reverse totals safely (do not allow negative)
  const totalWithdrawnBefore = new Decimal(wallet.totalWithdrawn);
  const totalWithdrawnAfterRaw = totalWithdrawnBefore.minus(amount);
  const totalWithdrawnAfter = totalWithdrawnAfterRaw.lessThan(new Decimal(0))
    ? new Decimal(0)
    : totalWithdrawnAfterRaw;

  const walletUpdated = await tx.wallet.update({
    where: { id: wallet.id },
    data: {
      balance: { increment: amount },
      totalWithdrawn: totalWithdrawnAfter,
      lastActivity: new Date()
    }
  });

  const existingTx = await tx.transaction.findUnique({
    where: { id: withdrawal.transactionId }
  });

  // Update the original withdrawal transaction status (no separate REFUND tx per requirement)
  if (existingTx && existingTx.status !== TransactionStatus.CANCELLED) {
    await tx.transaction.update({
      where: { id: withdrawal.transactionId },
      data: {
        status: TransactionStatus.CANCELLED,
        processedAt: new Date(),
        description: existingTx.description
          ? `${existingTx.description} | Cancelled and refunded`
          : 'Cancelled and refunded',
        metadata: {
          ...(typeof existingTx.metadata === 'object' &&
          existingTx.metadata !== null
            ? (existingTx.metadata as Record<string, unknown>)
            : {}),
          cancelledBy: actorUserId,
          cancelledAt: new Date().toISOString(),
          cancelNotes: notes || null
        }
      }
    });
  }

  await tx.withdrawalRequest.update({
    where: { id: withdrawalId },
    data: {
      status: WithdrawalStatus.CANCELLED,
      agentNotes: notes || null,
      processedAt: new Date()
    }
  });

  await tx.auditLog.create({
    data: {
      userId: actorUserId,
      ipAddress: ipAddress || null,
      userAgent: userAgent || null,
      action: auditAction,
      entityType: 'WithdrawalRequest',
      entityId: withdrawalId,
      oldValues: {
        status: withdrawal.status,
        balance: wallet.balance,
        totalWithdrawn: wallet.totalWithdrawn
      },
      newValues: {
        status: WithdrawalStatus.CANCELLED,
        balance: walletUpdated.balance,
        totalWithdrawn: walletUpdated.totalWithdrawn,
        notes: notes
      },
      description: auditDescription || 'Withdrawal cancelled and refunded',
      metadata: {
        withdrawalId,
        userId: withdrawal.userId,
        transactionId: withdrawal.transactionId,
        amount: amount.toNumber(),
        ...(auditMetadata ?? {})
      }
    }
  });

  return { refunded: true, alreadyCancelled: false };
}

// Get all withdrawals with filters and pagination
export async function getAllWithdrawals(filters: {
  page: number;
  limit: number;
  status?: WithdrawalStatus[] | string;
  channel?: Channel[] | string;
  assignedAgentId?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  createdAt?: string;
}) {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new Error('Unauthorized');
    }

    const user = session.user as { role: string };
    if (!['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
      throw new Error('Insufficient permissions');
    }

    const {
      page = 1,
      limit = 10,
      status,
      channel,
      assignedAgentId,
      dateFrom,
      dateTo,
      search,
      createdAt
    } = filters;

    const where: Prisma.WithdrawalRequestWhereInput = {};

    // Status filter
    if (status && status.length > 0) {
      // Handle both string and array inputs
      const statusArray = Array.isArray(status) ? status : [status];
      where.status = { in: statusArray as WithdrawalStatus[] };
    }

    // Channel filter
    if (channel && channel.length > 0) {
      // Handle both string and array inputs
      const channelArray = Array.isArray(channel) ? channel : [channel];
      where.channel = { in: channelArray as Channel[] };
    }

    // Agent filter
    if (assignedAgentId) {
      where.assignedAgentId = assignedAgentId;
    }

    // Date range filter
    // if (dateFrom || dateTo) {
    //   where.createdAt = {};
    //   if (dateFrom) {
    //     where.createdAt.gte = new Date(dateFrom);
    //   }
    //   if (dateTo) {
    //     where.createdAt.lte = new Date(dateTo);
    //   }
    // }

    // Specific createdAt filter
    if (createdAt) {
      const start = new Date(Number(createdAt));
      const end = new Date(Number(createdAt));

      end.setHours(23, 59, 59, 999);
      where.createdAt = {
        gte: start,
        lte: end
      };
    }

    // Search filter
    if (search) {
      where.OR = [
        { userAccountNumber: { contains: search, mode: 'insensitive' } },
        { userAccountName: { contains: search, mode: 'insensitive' } },
        { bankName: { contains: search, mode: 'insensitive' } },
        { user: { name: { contains: search, mode: 'insensitive' } } },
        { user: { username: { contains: search, mode: 'insensitive' } } }
      ];
    }

    const [withdrawals, total] = await Promise.all([
      prisma.withdrawalRequest.findMany({
        where,
        include: {
          user: true,
          assignedAgent: true,
          assignedByAdmin: true
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit
      }),
      prisma.withdrawalRequest.count({ where })
    ]);

    // Convert Decimal objects to numbers for client components
    const serializedWithdrawals = withdrawals.map((withdrawal) => ({
      ...withdrawal,
      amount: withdrawal.amount.toNumber()
    }));

    return {
      withdrawals: serializedWithdrawals,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  } catch (error) {
    console.error('Get withdrawals error:', error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Failed to fetch withdrawals'
    };
  }
}

// Get withdrawal details
export async function getWithdrawalDetails(withdrawalId: string) {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new Error('Unauthorized');
    }

    const user = session.user as { role: string };
    if (!['ADMIN', 'SUPER_ADMIN', 'AGENT'].includes(user.role)) {
      throw new Error('Insufficient permissions');
    }

    const withdrawal = await prisma.withdrawalRequest.findUnique({
      where: { id: withdrawalId },
      include: {
        user: {
          include: {
            wallet: true
          }
        },
        assignedAgent: {
          select: {
            id: true,
            name: true,
            username: true,
            agentProfile: {
              select: {
                agentWallet: true
              }
            }
          }
        },
        assignedByAdmin: {
          select: {
            id: true,
            name: true,
            username: true
          }
        },
        resolvedByAdmin: {
          select: {
            id: true,
            name: true,
            username: true
          }
        },
        disputeLog: {
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!withdrawal) {
      throw new Error('Withdrawal not found');
    }

    // Get related transactions
    const transactions = await prisma.transaction.findMany({
      where: {
        userId: withdrawal.userId,
        type: TransactionType.WITHDRAWAL,
        metadata: {
          path: ['referenceId'],
          equals: withdrawalId
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Convert Decimal objects to numbers for client components
    const serializedWithdrawal = {
      ...withdrawal,
      amount: withdrawal.amount.toNumber(),
      user: {
        ...withdrawal.user,
        wallet: withdrawal.user.wallet
          ? {
              ...withdrawal.user.wallet,
              balance: withdrawal.user.wallet.balance.toNumber(),
              totalWithdrawn: withdrawal.user.wallet.totalWithdrawn.toNumber()
            }
          : null
      },
      assignedAgent: withdrawal.assignedAgent
        ? {
            ...withdrawal.assignedAgent,
            agentProfile: withdrawal.assignedAgent.agentProfile
              ? {
                  ...withdrawal.assignedAgent.agentProfile,
                  agentWallet: withdrawal.assignedAgent.agentProfile.agentWallet
                    ? {
                        ...withdrawal.assignedAgent.agentProfile.agentWallet,
                        principalBalance:
                          withdrawal.assignedAgent.agentProfile.agentWallet.principalBalance.toNumber(),
                        commissionBalance:
                          withdrawal.assignedAgent.agentProfile.agentWallet.commissionBalance.toNumber()
                      }
                    : null
                }
              : null
          }
        : null
    };

    const serializedTransactions = transactions.map((transaction) => ({
      ...transaction,
      amount: transaction.amount.toNumber()
    }));

    return {
      success: true,
      data: {
        withdrawal: serializedWithdrawal,
        transactions: serializedTransactions
      }
    };
  } catch (error) {
    console.error('Get withdrawal details error:', error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to fetch withdrawal details'
    };
  }
}

// Assign withdrawal to agent
export async function assignWithdrawalToAgent(
  data: z.infer<typeof AssignAgentSchema>
) {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new Error('Unauthorized');
    }

    const user = session.user as { role: string; id: string };
    if (!['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
      throw new Error('Insufficient permissions');
    }

    const validatedData = AssignAgentSchema.parse(data);

    // Check if withdrawal exists and is assignable
    const withdrawal = await prisma.withdrawalRequest.findUnique({
      where: { id: validatedData.withdrawalId },
      include: { assignedAgent: true }
    });

    if (!withdrawal) {
      throw new Error('Withdrawal not found');
    }

    if (
      ![WithdrawalStatus.PENDING, WithdrawalStatus.ASSIGNED].includes(
        withdrawal.status
      )
    ) {
      throw new Error('Withdrawal cannot be assigned in its current status');
    }

    // Check if agent exists and is active
    const agent = await prisma.user.findFirst({
      where: {
        id: validatedData.agentId,
        role: UserRole.AGENT,
        isActive: true
      },
      include: {
        agentProfile: true
      }
    });

    if (!agent || !agent.agentProfile) {
      throw new Error('Agent not found or inactive');
    }

    const isReassign = withdrawal.status === WithdrawalStatus.ASSIGNED;
    const previousAgentId = withdrawal.assignedAgentId;

    // Update withdrawal
    await prisma.$transaction(async (tx) => {
      await tx.withdrawalRequest.update({
        where: { id: validatedData.withdrawalId },
        data: {
          status: WithdrawalStatus.ASSIGNED,
          assignedAgentId: validatedData.agentId,
          agentProfileId: agent.agentProfile!.id,
          assignedAt: new Date(),
          assignedBy: user.id,
          agentNotes: validatedData.notes
        }
      });

      // Create audit log
      await tx.auditLog.create({
        data: {
          userId: user.id,
          action: isReassign ? 'REASSIGN_WITHDRAWAL' : 'ASSIGN_WITHDRAWAL',
          entityType: 'WithdrawalRequest',
          entityId: validatedData.withdrawalId,
          oldValues: isReassign
            ? {
                previousAgentId,
                notes: withdrawal.agentNotes || undefined
              }
            : undefined,
          newValues: {
            assignedAgentId: validatedData.agentId,
            status: WithdrawalStatus.ASSIGNED,
            notes: validatedData.notes
          }
        }
      });
    });

    revalidatePath('/dashboard/withdrawals');
    return {
      success: true,
      message: isReassign
        ? 'Withdrawal reassigned successfully'
        : 'Withdrawal assigned successfully'
    };
  } catch (error) {
    console.error('Assign withdrawal error:', error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Failed to assign withdrawal'
    };
  }
}

export async function unassignWithdrawalFromAgent(
  data: z.infer<typeof UnassignAgentSchema>
) {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new Error('Unauthorized');
    }

    const user = session.user as { role: string; id: string };
    if (!['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
      throw new Error('Insufficient permissions');
    }

    const validatedData = UnassignAgentSchema.parse(data);

    const withdrawal = await prisma.withdrawalRequest.findUnique({
      where: { id: validatedData.withdrawalId }
    });

    if (!withdrawal) {
      throw new Error('Withdrawal not found');
    }

    if (withdrawal.status !== WithdrawalStatus.ASSIGNED) {
      throw new Error('Only assigned withdrawals can be unassigned');
    }

    const previousAgentId = withdrawal.assignedAgentId;

    await prisma.$transaction(async (tx) => {
      await tx.withdrawalRequest.update({
        where: { id: validatedData.withdrawalId },
        data: {
          status: WithdrawalStatus.PENDING,
          assignedAgentId: null,
          agentProfileId: null,
          assignedAt: null,
          assignedBy: null,
          agentNotes: validatedData.notes || null
        }
      });

      await tx.auditLog.create({
        data: {
          userId: user.id,
          action: 'UNASSIGN_WITHDRAWAL',
          entityType: 'WithdrawalRequest',
          entityId: validatedData.withdrawalId,
          oldValues: {
            previousAgentId
          },
          newValues: {
            status: WithdrawalStatus.PENDING,
            notes: validatedData.notes
          }
        }
      });
    });

    revalidatePath('/dashboard/withdrawals');
    return { success: true, message: 'Withdrawal returned to queue' };
  } catch (error) {
    console.error('Unassign withdrawal error:', error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Failed to unassign withdrawal'
    };
  }
}

// Update withdrawal status
export async function updateWithdrawalStatus(
  data: z.infer<typeof UpdateStatusSchema>
) {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new Error('Unauthorized');
    }

    const user = session.user as { role: string; id: string };
    if (!['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
      throw new Error('Insufficient permissions');
    }

    const validatedData = UpdateStatusSchema.parse(data);

    const withdrawal = await prisma.withdrawalRequest.findUnique({
      where: { id: validatedData.withdrawalId }
    });

    if (!withdrawal) {
      throw new Error('Withdrawal not found');
    }

    // Cancellation requires refunding wallet (single-transaction, idempotent)
    if (validatedData.status === WithdrawalStatus.CANCELLED) {
      const ipAddress = getIpAddress();
      await prisma.$transaction(async (tx) => {
        await cancelAndRefundWithdrawalInTx({
          tx,
          withdrawalId: validatedData.withdrawalId,
          actorUserId: user.id,
          notes: validatedData.notes,
          ipAddress: ipAddress || null,
          userAgent: null,
          auditAction: 'UPDATE_WITHDRAWAL_STATUS',
          auditDescription: 'Withdrawal cancelled by admin (refunded)'
        });
      });

      revalidatePath('/dashboard/withdrawals');
      revalidatePath('/dashboard/withdrawals/list');
      return {
        success: true,
        message: 'Withdrawal cancelled and refunded successfully'
      };
    }

    const updateData: any = {
      status: validatedData.status,
      agentNotes: validatedData.notes
    };

    // Handle specific status updates
    if (validatedData.status === WithdrawalStatus.COMPLETED) {
      updateData.processedAt = new Date();
    } else if (validatedData.status === WithdrawalStatus.DISPUTED) {
      updateData.disputeStatus = DisputeStatus.PENDING;
      updateData.disputeReason = validatedData.disputeReason;
      updateData.disputeCreatedAt = new Date();
    } else if (validatedData.status === WithdrawalStatus.RESOLVED) {
      updateData.disputeStatus = DisputeStatus.RESOLVED;
      updateData.disputeResolvedAt = new Date();
      updateData.resolvedBy = user.id;
    }

    await prisma.$transaction(async (tx) => {
      await tx.withdrawalRequest.update({
        where: { id: validatedData.withdrawalId },
        data: updateData
      });

      // Create audit log
      await tx.auditLog.create({
        data: {
          userId: user.id,
          action: 'UPDATE_WITHDRAWAL_STATUS',
          entityType: 'WithdrawalRequest',
          entityId: validatedData.withdrawalId,
          oldValues: { status: withdrawal.status },
          newValues: {
            status: validatedData.status,
            notes: validatedData.notes
          }
        }
      });
    });

    revalidatePath('/dashboard/withdrawals');
    revalidatePath('/dashboard/withdrawals/list');
    return { success: true, message: 'Withdrawal status updated successfully' };
  } catch (error) {
    console.error('Update withdrawal status error:', error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to update withdrawal status'
    };
  }
}

// Bulk actions
export async function bulkWithdrawalAction(
  data: z.infer<typeof BulkActionSchema>
) {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new Error('Unauthorized');
    }
    const ipAddress = getIpAddress();

    const user = session.user as { role: string; id: string };
    if (!['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
      throw new Error('Insufficient permissions');
    }

    const validatedData = BulkActionSchema.parse(data);

    // This will collect duplicate assignment errors
    const duplicateAssignErrors: string[] = [];
    const successAssigns: string[] = [];

    await prisma.$transaction(async (tx) => {
      for (const withdrawalId of validatedData.withdrawalIds) {
        const withdrawal = await tx.withdrawalRequest.findUnique({
          where: { id: withdrawalId }
        });

        if (!withdrawal) continue;

        // Cancel/Reject must refund user wallet (idempotent)
        if (
          validatedData.action === 'reject' ||
          validatedData.action === 'cancel'
        ) {
          await cancelAndRefundWithdrawalInTx({
            tx,
            withdrawalId,
            actorUserId: user.id,
            notes: validatedData.notes,
            ipAddress: ipAddress || null,
            userAgent: data.agentId || null,
            auditAction: `BULK_${validatedData.action.toUpperCase()}_WITHDRAWAL`,
            auditDescription: `Bulk ${validatedData.action.toUpperCase()} withdrawal (refunded)`,
            auditMetadata: {
              withdrawalIds: validatedData.withdrawalIds,
              agentId: validatedData.agentId,
              notes: validatedData.notes,
              ...(await getOSInfo())
            }
          });
          successAssigns.push(withdrawalId);
          continue;
        }

        let updateData: any = {};

        switch (validatedData.action) {
          case 'assign':
            // Prevent duplicate assignment: allow only if not already assigned and not already assigned to the same agent
            if (
              validatedData.agentId &&
              (withdrawal.status !== WithdrawalStatus.ASSIGNED ||
                withdrawal.assignedAgentId !== validatedData.agentId)
            ) {
              updateData = {
                status: WithdrawalStatus.ASSIGNED,
                assignedAgentId: validatedData.agentId,
                assignedAt: new Date(),
                assignedBy: user.id,
                agentNotes: validatedData.notes
              };
            } else if (
              withdrawal.status === WithdrawalStatus.ASSIGNED &&
              withdrawal.assignedAgentId === validatedData.agentId
            ) {
              // It's already assigned to this agent; register as duplicate error
              duplicateAssignErrors.push(withdrawalId);
            } else if (withdrawal.status === WithdrawalStatus.ASSIGNED) {
              // Already assigned, but to another agent (depending on logic you may want to allow or not)
              duplicateAssignErrors.push(withdrawalId);
            }
            break;
          case 'approve':
            updateData = {
              status: WithdrawalStatus.PROCESSING,
              agentNotes: validatedData.notes
            };
            break;
        }

        if (Object.keys(updateData).length > 0) {
          await tx.withdrawalRequest.update({
            where: { id: withdrawalId },
            data: updateData
          });

          // Create audit log
          await tx.auditLog.create({
            data: {
              userId: user.id,
              ipAddress: ipAddress || null,
              userAgent: data.agentId,
              action: `BULK_${validatedData.action.toUpperCase()}_WITHDRAWAL`,
              entityType: 'WithdrawalRequest',
              entityId: withdrawalId,
              oldValues: { status: withdrawal.status },
              newValues: updateData,
              description: `Bulk ${validatedData.action.toUpperCase()} withdrawal`,
              metadata: {
                withdrawalIds: validatedData.withdrawalIds,
                agentId: validatedData.agentId,
                notes: validatedData.notes,
                ...(await getOSInfo())
              }
            }
          });
          successAssigns.push(withdrawalId);
        }
      }
    });

    revalidatePath('/dashboard/withdrawals');
    revalidatePath('/dashboard/withdrawals/list');
    if (
      validatedData.action === 'assign' &&
      duplicateAssignErrors.length > 0 &&
      successAssigns.length === 0
    ) {
      // All were duplicate-assigned
      return {
        success: false,
        error: `Some withdrawals could not be assigned because they are already assigned to the selected agent: ${duplicateAssignErrors
          .map((id) => `#${id}`)
          .join(', ')}.`
      };
    } else if (
      validatedData.action === 'assign' &&
      duplicateAssignErrors.length > 0
    ) {
      // Some failed; report partial error
      return {
        success: true,
        message: `Bulk action completed. Some withdrawals could not be assigned because they are already assigned to the selected agent: ${duplicateAssignErrors
          .map((id) => `#${id}`)
          .join(', ')}.`
      };
    } else {
      // All OK
      return { success: true, message: 'Bulk action completed successfully' };
    }
  } catch (error) {
    console.error('Bulk withdrawal action error:', error);
    // Special error handle for Prisma unique constraint (duplicate assignment race)
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      // Prisma v4 error code for unique constraint
      (error as any).code === 'P2002'
    ) {
      return {
        success: false,
        error:
          'Some assignments failed due to concurrent/duplicate assignment. Please refresh and try again.'
      };
    }
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Failed to perform bulk action'
    };
  }
}

// Get withdrawal analytics
export async function getWithdrawalAnalytics() {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new Error('Unauthorized');
    }

    const user = session.user as { role: string };
    if (!['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
      throw new Error('Insufficient permissions');
    }

    const [
      totalWithdrawals,
      pendingWithdrawals,
      completedWithdrawals,
      failedWithdrawals,
      totalAmount,
      pendingAmount,
      completedAmount,
      channelStats,
      statusStats
    ] = await Promise.all([
      prisma.withdrawalRequest.count(),
      prisma.withdrawalRequest.count({
        where: { status: WithdrawalStatus.PENDING }
      }),
      prisma.withdrawalRequest.count({
        where: { status: WithdrawalStatus.COMPLETED }
      }),
      prisma.withdrawalRequest.count({
        where: { status: WithdrawalStatus.FAILED }
      }),
      prisma.withdrawalRequest.aggregate({
        _sum: { amount: true }
      }),
      prisma.withdrawalRequest.aggregate({
        where: { status: WithdrawalStatus.PENDING },
        _sum: { amount: true }
      }),
      prisma.withdrawalRequest.aggregate({
        where: { status: WithdrawalStatus.COMPLETED },
        _sum: { amount: true }
      }),
      prisma.withdrawalRequest.groupBy({
        by: ['channel'],
        _count: { channel: true },
        _sum: { amount: true }
      }),
      prisma.withdrawalRequest.groupBy({
        by: ['status'],
        _count: { status: true },
        _sum: { amount: true }
      })
    ]);

    return {
      success: true,
      data: {
        summary: {
          totalWithdrawals,
          pendingWithdrawals,
          completedWithdrawals,
          failedWithdrawals,
          totalAmount: totalAmount._sum.amount?.toNumber() || 0,
          pendingAmount: pendingAmount._sum.amount?.toNumber() || 0,
          completedAmount: completedAmount._sum.amount?.toNumber() || 0
        },
        channelStats: channelStats.map((stat) => ({
          ...stat,
          _sum: {
            amount: stat._sum.amount?.toNumber() || 0
          }
        })),
        statusStats: statusStats.map((stat) => ({
          ...stat,
          _sum: {
            amount: stat._sum.amount?.toNumber() || 0
          }
        }))
      }
    };
  } catch (error) {
    console.error('Get withdrawal analytics error:', error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Failed to fetch analytics'
    };
  }
}

// Get available agents for assignment
export async function getAvailableAgents() {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new Error('Unauthorized');
    }

    const user = session.user as { role: string };
    if (!['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
      throw new Error('Insufficient permissions');
    }

    const agents = await prisma.user.findMany({
      where: {
        role: UserRole.AGENT,
        isActive: true,
        agentProfile: {
          isActive: true
        }
      },
      select: {
        id: true,
        name: true,
        username: true,
        agentProfile: {
          select: {
            agentWallet: {
              select: {
                principalBalance: true,
                commissionBalance: true
              }
            }
          }
        },
        _count: {
          select: {
            assignedWithdrawals: {
              where: {
                status: WithdrawalStatus.ASSIGNED
              }
            }
          }
        }
      },
      orderBy: {
        assignedWithdrawals: {
          _count: 'asc'
        }
      }
    });

    // Convert Decimal objects to numbers for client components
    const serializedAgents = agents.map((agent) => ({
      ...agent,
      agentProfile: agent.agentProfile
        ? {
            ...agent.agentProfile,
            agentWallet: agent.agentProfile.agentWallet
              ? {
                  ...agent.agentProfile.agentWallet,
                  principalBalance:
                    agent.agentProfile.agentWallet.principalBalance.toNumber(),
                  commissionBalance:
                    agent.agentProfile.agentWallet.commissionBalance.toNumber()
                }
              : null
          }
        : null
    }));

    return {
      success: true,
      data: serializedAgents
    };
  } catch (error) {
    console.error('Get available agents error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch agents'
    };
  }
}
