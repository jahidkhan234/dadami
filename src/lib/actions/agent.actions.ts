'use server';

import { ensureTurnoverRequirementForDeposit } from '@/lib/turnover';
import {
  Channel,
  Currency,
  DisputeStatus,
  KycStatus,
  Prisma,
  TopUpMethod,
  TopUpStatus,
  TransactionStatus,
  TransactionType,
  UserRole,
  WithdrawalStatus
} from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { auth } from 'auth';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import {
  AuditAction,
  AuditEntityType,
  AuditSeverity,
  writeAuditLog
} from '../audit/audit-logger';
import { prisma } from '../db';
import { generateTransactionId } from '../utils';

// Schema for agent deposit to user
const AgentDepositSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
  amount: z.number().positive('Amount must be positive'),
  method: z.nativeEnum(Channel),
  reference: z.string().min(1, 'Reference is required'),
  description: z.string().optional()
});

// Schema for agent withdrawal processing
const AgentWithdrawalSchema = z.object({
  withdrawalId: z.string().min(1, 'Withdrawal ID is required'),
  providerPayoutId: z.string().min(1, 'Provider payout ID is required'),
  metadata: z.record(z.any()).optional()
});

// Schema for agent balance top-up
const AgentTopUpSchema = z.object({
  method: z.enum(['BINANCE', 'BANK']),
  amount: z.number().positive('Amount must be positive'),
  reference: z.string().min(1, 'Reference is required'),
  evidenceUrl: z.string().url('Valid evidence URL is required').optional(),
  currency: z.nativeEnum(Currency),
  paymentId: z.string().optional()
});

// Get all agents with pagination and search
export async function getAgents(params?: {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
}) {
  try {
    const page = params?.page || 1;
    const limit = params?.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = {
      role: UserRole.AGENT
    };

    if (params?.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { username: { contains: params.search, mode: 'insensitive' } },
        { email: { contains: params.search, mode: 'insensitive' } }
      ];
    }

    const [agents, total] = await Promise.all([
      prisma.user.findMany({
        where,
        include: {
          wallet: true,
          agentProfile: {
            include: {
              agentWallet: true,
              agentDevices: {
                include: {
                  payoutAccounts: true
                }
              }
            }
          }
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' }
      }),
      prisma.user.count({ where })
    ]);

    return {
      agents,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  } catch (error) {
    console.error('Get agents error:', error);
    throw new Error('Failed to fetch agents');
  }
}

// Get agent by ID with full profile
export async function getAgentById(id: string) {
  try {
    const agent = await prisma.user.findUnique({
      where: {
        id,
        role: UserRole.AGENT
      },
      include: {
        agentProfile: {
          include: {
            agentWallet: true,
            payoutAccounts: true
          }
        }
      }
    });

    if (!agent) {
      return { success: false, error: 'Agent not found' };
    }

    return {
      success: true,
      agent: serializeAgentProfile(agent)
    };
  } catch (error) {
    console.error('Get agent by ID error:', error);
    return { success: false, error: 'Failed to fetch agent' };
  }
}

type AgentWithProfile = Prisma.UserGetPayload<{
  include: {
    agentProfile: {
      include: {
        agentWallet: true;
        payoutAccounts: true;
      };
    };
  };
}>;

function serializeAgentProfile(agent: AgentWithProfile) {
  if (!agent.agentProfile) {
    return agent;
  }

  const wallet = agent.agentProfile.agentWallet;

  return {
    ...agent,
    agentProfile: {
      ...agent.agentProfile,
      dailyMaxAmount: agent.agentProfile.dailyMaxAmount.toNumber(),
      monthlyMaxAmount: agent.agentProfile.monthlyMaxAmount.toNumber(),
      agentWallet: wallet
        ? {
            ...wallet,
            principalBalance: wallet.principalBalance.toNumber(),
            commissionBalance: wallet.commissionBalance.toNumber(),
            totalEarned: wallet.totalEarned.toNumber(),
            totalPaidOut: wallet.totalPaidOut.toNumber()
          }
        : null
    }
  };
}

// Create a new agent
export async function createAgentAction(formData: FormData) {
  try {
    const data = {
      name: formData.get('name') as string,
      username: formData.get('username') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      password: formData.get('password') as string,
      currency: formData.get('currency') as string,
      depositBps: parseInt(formData.get('depositBps') as string) || 0,
      withdrawalBps: parseInt(formData.get('withdrawalBps') as string) || 0,
      isActive: formData.get('isActive') === 'true'
    };

    // Validate required fields
    if (!data.name || !data.username || !data.email || !data.password) {
      throw new Error('Missing required fields');
    }

    // Check if agent already exists
    const existingAgent = await prisma.user.findFirst({
      where: {
        OR: [{ email: data.email }, { username: data.username }]
      }
    });

    if (existingAgent) {
      if (existingAgent.email === data.email) {
        throw new Error('Agent with this email already exists');
      }
      if (existingAgent.username === data.username) {
        throw new Error('Agent with this username already exists');
      }
    }

    // Hash password
    const bcrypt = await import('bcryptjs');
    const hashedPassword = await bcrypt.hash(data.password, 12);

    // Create agent with profile and wallet in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create user
      const user = await tx.user.create({
        data: {
          name: data.name,
          username: data.username,
          email: data.email,
          phone: data.phone,
          password: hashedPassword,
          currency: data.currency as Currency,
          role: UserRole.AGENT,
          isActive: data.isActive
        }
      });

      // Create agent profile
      const agentProfile = await tx.agentProfile.create({
        data: {
          userId: user.id,
          depositBps: data.depositBps,
          withdrawalBps: data.withdrawalBps,
          isActive: data.isActive
        }
      });

      // Create agent wallet
      await tx.agentWallet.create({
        data: {
          agentId: agentProfile.id,
          currency: data.currency as Currency
        }
      });

      // Create user wallet
      await tx.wallet.create({
        data: {
          userId: user.id,
          currency: data.currency as Currency
        }
      });

      return user;
    });

    // Record audit log for agent creation
    await writeAuditLog({
      action: AuditAction.AGENT_CREATED,
      entityType: AuditEntityType.AGENT,
      entityId: result.id,
      newValues: {
        name: data.name,
        username: data.username,
        email: data.email,
        role: 'AGENT',
        isActive: data.isActive
      },
      description: `Agent created: ${data.name} (${data.username})`,
      metadata: {
        depositBps: data.depositBps,
        withdrawalBps: data.withdrawalBps,
        currency: data.currency
      },
      severity: AuditSeverity.MEDIUM
    });

    revalidatePath('/dashboard/agents');
    return { success: true, agent: result };
  } catch (error) {
    console.error('Create agent error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create agent'
    };
  }
}

// Update agent Admin action
export async function updateAgentAction(id: string, formData: FormData) {
  try {
    const data = {
      name: formData.get('name') as string,
      username: formData.get('username') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      currency: formData.get('currency') as string,
      depositBps: parseInt(formData.get('depositBps') as string) || 0,
      withdrawalBps: parseInt(formData.get('withdrawalBps') as string) || 0,
      isActive: formData.get('isActive') === 'true'
    };

    // Validate required fields
    if (!data.name || !data.username || !data.email) {
      throw new Error('Missing required fields');
    }

    // Check if agent exists
    const existingAgent = await prisma.user.findUnique({
      where: {
        id,
        role: UserRole.AGENT
      },
      include: {
        agentProfile: true
      }
    });

    if (!existingAgent) {
      throw new Error('Agent not found');
    }

    // Check for duplicate username/email (excluding current agent)
    const duplicateAgent = await prisma.user.findFirst({
      where: {
        id: { not: id },
        OR: [{ email: data.email }, { username: data.username }]
      }
    });

    if (duplicateAgent) {
      if (duplicateAgent.email === data.email) {
        throw new Error('Agent with this email already exists');
      }
      if (duplicateAgent.username === data.username) {
        throw new Error('Agent with this username already exists');
      }
    }

    // Update agent and profile in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Update user
      const user = await tx.user.update({
        where: { id },
        data: {
          name: data.name,
          username: data.username,
          email: data.email,
          phone: data.phone,
          currency: data.currency as Currency,
          isActive: data.isActive
        }
      });

      // Update agent profile
      if (existingAgent.agentProfile) {
        await tx.agentProfile.update({
          where: { id: existingAgent.agentProfile.id },
          data: {
            depositBps: data.depositBps,
            withdrawalBps: data.withdrawalBps,
            isActive: data.isActive
          }
        });
      }

      return user;
    });

    // Record audit log for agent update
    await writeAuditLog({
      action: AuditAction.AGENT_UPDATED,
      entityType: AuditEntityType.AGENT,
      entityId: id,
      oldValues: {
        name: existingAgent.name,
        username: existingAgent.username,
        email: existingAgent.email,
        isActive: existingAgent.isActive
      },
      newValues: {
        name: data.name,
        username: data.username,
        email: data.email,
        isActive: data.isActive
      },
      description: `Agent updated: ${data.name} (${data.username})`,
      metadata: {
        depositBps: data.depositBps,
        withdrawalBps: data.withdrawalBps,
        currency: data.currency
      },
      severity: AuditSeverity.MEDIUM
    });

    revalidatePath('/dashboard/agents');
    revalidatePath(`/dashboard/agents/${id}`);
    return { success: true, agent: result };
  } catch (error) {
    console.error('Update agent error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update agent'
    };
  }
}

// Update agent AgentSelf action
export async function updateAgentSelfAction(id: string, data: any) {
  try {
    // Validate required fields
    if (!data.fullName) {
      throw new Error('Name is required');
    }
    // Check if agent exists
    const existingAgent = await prisma.user.findUnique({
      where: {
        id,
        role: UserRole.AGENT
      }
    });

    if (!existingAgent) {
      throw new Error('Agent not found');
    }
    data.kycStatus = KycStatus.PENDING; // Reset KYC status on profile change
    // Update agent
    const result = await prisma.agentProfile.update({
      where: { userId: id },
      data
    });

    revalidatePath('/agent/profile');
    return { success: true, agent: result };
  } catch (error) {
    console.error('Update agent self error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update profile'
    };
  }
}
// Delete agent Admin action
export async function deleteAgentAction(id: string) {
  try {
    // Check if agent exists
    const existingAgent = await prisma.user.findUnique({
      where: {
        id,
        role: UserRole.AGENT
      }
    });

    if (!existingAgent) {
      throw new Error('Agent not found');
    }

    // Record audit log for agent deletion
    await writeAuditLog({
      action: AuditAction.USER_DELETED,
      entityType: AuditEntityType.AGENT,
      entityId: id,
      oldValues: {
        name: existingAgent.name,
        username: existingAgent.username,
        email: existingAgent.email,
        role: 'AGENT'
      },
      description: `Agent deleted: ${existingAgent.name} (${existingAgent.username})`,
      severity: AuditSeverity.CRITICAL
    });

    // Delete the agent (cascade will handle related records)
    await prisma.user.delete({
      where: { id }
    });

    revalidatePath('/dashboard/agents');
    return { success: true };
  } catch (error) {
    console.error('Delete agent error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete agent'
    };
  }
}

// Toggle agent status
export async function toggleAgentStatus(id: string) {
  try {
    const agent = await prisma.user.findUnique({
      where: {
        id,
        role: UserRole.AGENT
      },
      include: {
        agentProfile: true
      }
    });

    if (!agent) {
      throw new Error('Agent not found');
    }

    const newStatus = !agent.isActive;

    // Update both user and agent profile status
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id },
        data: { isActive: newStatus }
      });

      if (agent.agentProfile) {
        await tx.agentProfile.update({
          where: { id: agent.agentProfile.id },
          data: { isActive: newStatus }
        });
      }

      return user;
    });

    // Record audit log for agent status change
    await writeAuditLog({
      action: newStatus
        ? AuditAction.AGENT_ACTIVATED
        : AuditAction.AGENT_DEACTIVATED,
      entityType: AuditEntityType.AGENT,
      entityId: id,
      oldValues: {
        isActive: agent.isActive
      },
      newValues: {
        isActive: newStatus
      },
      description: `Agent ${newStatus ? 'activated' : 'deactivated'}: ${agent.name} (${agent.username})`,
      severity: AuditSeverity.HIGH
    });

    revalidatePath('/dashboard/agents');
    return { success: true, agent: result };
  } catch (error) {
    console.error('Toggle agent status error:', error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Failed to update agent status'
    };
  }
}

// Agent deposit to user
export async function agentDepositToUser(
  data: z.infer<typeof AgentDepositSchema>
) {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new Error('Unauthorized');
    }

    const agentId = session.user.id;

    // Get agent profile and wallet
    const agent = await prisma.user.findUnique({
      where: { id: agentId, role: UserRole.AGENT },
      include: {
        agentProfile: {
          include: {
            agentWallet: true
          }
        }
      }
    });

    if (!agent || !agent.agentProfile || !agent.agentProfile.agentWallet) {
      throw new Error('Agent not found or wallet not available');
    }

    // check if agent has enough balance
    if (agent.agentProfile.agentWallet.principalBalance.lt(data.amount)) {
      throw new Error('Agent has not enough balance');
    }

    // Get user and wallet
    const user = await prisma.user.findUnique({
      where: { id: data.userId, role: UserRole.USER },
      include: { wallet: true }
    });

    if (!user || !user.wallet) {
      throw new Error('User not found or wallet not available');
    }

    // Calculate commission
    const commissionRate = agent.agentProfile.depositBps / 10000; // Convert basis points to decimal
    const commissionAmount = data.amount * commissionRate;

    // Process deposit in transaction with extended timeout
    // Using maxWait and timeout to prevent P2028 errors
    const result = await prisma.$transaction(
      async (tx) => {
        // Update user's wallet
        await tx.wallet.update({
          where: { id: user.wallet!.id },
          data: {
            balance: {
              increment: data.amount
            }
          }
        });

        // Optimize: Combine all agent wallet updates into a single operation
        // Net effect: principalBalance decreases by (amount - commissionAmount)
        // and commissionBalance increases by commissionAmount
        await tx.agentWallet.update({
          where: { id: agent.agentProfile!.agentWallet!.id },
          data: {
            principalBalance: {
              decrement: data.amount - commissionAmount // Net decrease after commission
            },
            commissionBalance: {
              increment: commissionAmount
            }
          }
        });

        // Main deposit transaction for user // userDeposit
        const userDeposit = await tx.transaction.create({
          data: {
            type: TransactionType.DEPOSIT,
            userId: user.id,
            agentId: agent.agentProfile!.id, // Use AgentProfile ID, not User ID
            amount: data.amount,
            netAmount: data.amount, // User gets full amount
            currency: Currency.BDT,
            channel: Channel.MANUAL,
            status: TransactionStatus.SUCCESS,
            trxId: generateTransactionId(TransactionType.DEPOSIT),
            referenceId: data.reference,
            commissionRate: commissionRate,
            commissionAmount: commissionAmount,
            description: `Deposit via agent - ${Channel.MANUAL}`,
            processedAt: new Date()
          }
        });

        await ensureTurnoverRequirementForDeposit({
          tx,
          deposit: {
            id: userDeposit.id,
            userId: userDeposit.userId,
            amount: userDeposit.amount,
            currency: userDeposit.currency
          }
        });

        // Agent fund transfer record
        await tx.transaction.create({
          data: {
            type: TransactionType.AGENT_FUND_TRANSFER,
            agentId: agent.agentProfile!.id, // Use AgentProfile ID, not User ID
            amount: data.amount,
            netAmount: data.amount - commissionAmount, // Agent pays after commission
            fee: commissionAmount,
            currency: Currency.BDT,
            channel: Channel.MANUAL,
            status: TransactionStatus.SUCCESS,
            parentTransactionId: userDeposit.id,
            trxId: generateTransactionId(TransactionType.AGENT_FUND_TRANSFER),
            referenceId: data.reference,
            commissionRate: commissionRate,
            commissionAmount: commissionAmount,
            description: `Fund transfer to user for deposit`,
            processedAt: new Date()
          }
        });
        // Commission transaction
        await tx.transaction.create({
          data: {
            type: TransactionType.AGENT_COMMISSION,
            agentId: agent.agentProfile!.id, // Use AgentProfile ID, not User ID
            amount: commissionAmount,
            netAmount: commissionAmount,
            currency: Currency.BDT,
            channel: Channel.SYSTEM,
            status: TransactionStatus.SUCCESS,
            parentTransactionId: userDeposit.id,
            trxId: generateTransactionId(TransactionType.AGENT_COMMISSION),
            referenceId: data.reference,
            commissionRate: commissionRate,
            commissionAmount: commissionAmount,
            description: `Commission earned from deposit`,
            processedAt: new Date()
          }
        });

        return { success: true, transactionId: userDeposit.referenceId };
      },
      {
        maxWait: 30000, // Maximum time to wait for a transaction slot (30 seconds)
        timeout: 30000 // Maximum time the transaction can run (30 seconds)
      }
    );

    revalidatePath('/dashboard/agent');
    return result;
  } catch (error) {
    console.error('Agent deposit to user error:', error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Failed to process deposit'
    };
  }
}

// Get pending withdrawals for agent
export async function getPendingWithdrawals() {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new Error('Unauthorized');
    }

    const user = session.user as { role: string; id: string };
    if (!['AGENT', 'ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
      throw new Error('Insufficient permissions');
    }

    // If agentId is provided, use it; otherwise use current user's ID for agents
    const targetAgentId = session.user.id;

    const where: any = {
      assignedAgentId: targetAgentId,
      OR: [
        { status: WithdrawalStatus.PENDING },
        { status: WithdrawalStatus.ASSIGNED },
        { status: WithdrawalStatus.COMPLETED }
      ]
    };

    const withdrawals = await prisma.withdrawalRequest.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            phone: true,
            email: true
          }
        },
        assignedAgent: {
          select: {
            id: true,
            name: true,
            username: true
          }
        },
        assignedByAdmin: {
          select: {
            id: true,
            name: true,
            username: true
          }
        }
      },
      orderBy: [{ updatedAt: 'desc' }]
    });

    // Convert Decimal objects to numbers for client components
    const serializedWithdrawals = withdrawals.map((withdrawal) => ({
      ...withdrawal,
      amount: withdrawal.amount.toNumber()
    }));

    return {
      success: true,
      withdrawals: serializedWithdrawals,
      total: serializedWithdrawals.length
    };
  } catch (error) {
    console.error('Get pending withdrawals error:', error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Failed to fetch withdrawals',
      withdrawals: [],
      total: 0
    };
  }
}

// Agent process withdrawal
export async function agentProcessWithdrawal(
  data: z.infer<typeof AgentWithdrawalSchema>
) {
  const session = await auth();
  if (!session?.user) {
    throw new Error('Unauthorized');
  }

  const user = session.user as { role: string; id: string };
  if (!['AGENT'].includes(user.role)) {
    throw new Error('Insufficient permissions');
  }

  try {
    // Get withdrawal request
    const withdrawal = await prisma.withdrawalRequest.findUnique({
      where: { id: data.withdrawalId },
      include: {
        assignedAgent: {
          include: {
            agentProfile: {
              include: {
                agentWallet: true
              }
            }
          }
        }
      }
    });

    if (!withdrawal) {
      throw new Error('Withdrawal request not found');
    }

    if (withdrawal.assignedAgentId !== session.user.id) {
      throw new Error('Withdrawal not assigned to this agent');
    }

    if (withdrawal.status !== WithdrawalStatus.ASSIGNED) {
      throw new Error('Withdrawal is not in assigned status');
    }

    // Get user and wallet
    const withdrawalUser = await prisma.user.findUnique({
      where: { id: withdrawal.userId },
      include: { wallet: true }
    });

    if (!withdrawalUser || !withdrawalUser.wallet) {
      throw new Error('User not found or wallet not available');
    }

    const transactionId = generateTransactionId(TransactionType.AGENT_PAYOUT);

    // Calculate commission
    const commissionRate =
      withdrawal.assignedAgent!.agentProfile!.withdrawalBps / 10000;
    const commissionAmount = withdrawal.amount.toNumber() * commissionRate;

    // Process withdrawal in transaction
    const result = await prisma.$transaction(async (tx) => {
      // Update the transaction if it exists
      let userWithdrawal = null;
      if (withdrawal.transactionId) {
        userWithdrawal = await tx.transaction.update({
          where: { id: withdrawal.transactionId },
          data: {
            status: TransactionStatus.SUCCESS,
            agentId: withdrawal.assignedAgent!.agentProfile!.id,
            netAmount: withdrawal.amount.toNumber(),
            description: `Withdrawal processed to ${withdrawal.channel}`,
            processedAt: new Date(),
            referenceId: data.providerPayoutId,
            metadata: data.metadata
          }
        });
      }
      // Update withdrawal status
      await tx.withdrawalRequest.update({
        where: { id: data.withdrawalId },
        data: {
          status: WithdrawalStatus.COMPLETED,
          providerTxnId: data.providerPayoutId,
          processedAt: new Date(),
          agentConfirmedAt: new Date(),
          agentNotes: data.metadata?.notes || 'Processed by agent'
        }
      });
      // Update agent wallet - deduct principal and add commission
      await tx.agentWallet.update({
        where: { id: withdrawal.assignedAgent!.agentProfile!.agentWallet!.id },
        data: {
          commissionBalance: {
            increment: commissionAmount
          },
          principalBalance: {
            increment: withdrawal.amount.toNumber() + commissionAmount
          }
        }
      });
      // Record agent transaction
      await tx.transaction.create({
        data: {
          agentId: withdrawal.assignedAgent!.agentProfile!.id,
          type: TransactionType.AGENT_PAYOUT,
          amount: withdrawal.amount,
          netAmount: withdrawal.amount.toNumber(),
          commissionAmount: commissionAmount,
          currency: Currency.BDT,
          trxId: transactionId,
          commissionRate: commissionRate,
          referenceId: data.providerPayoutId,
          status: TransactionStatus.SUCCESS,
          channel: withdrawal.channel,
          parentTransactionId: userWithdrawal?.id,
          description: `Sent ${withdrawal.amount.toNumber()} BDT to user via ${withdrawal.channel}`,
          metadata: {
            userId: withdrawalUser.id,
            providerPayoutId: data.providerPayoutId,
            commissionAmount: commissionAmount,
            netAmount: withdrawal.amount.toNumber() - commissionAmount,
            metadata: data.metadata
          },
          processedAt: new Date()
        }
      });
      // recore commission transaction
      await tx.transaction.create({
        data: {
          agentId: withdrawal.assignedAgent!.agentProfile!.id,
          type: TransactionType.AGENT_COMMISSION,
          amount: commissionAmount,
          netAmount: commissionAmount,
          currency: Currency.BDT,
          trxId: generateTransactionId(TransactionType.AGENT_COMMISSION),
          commissionRate: commissionRate,
          commissionAmount: commissionAmount,
          status: TransactionStatus.SUCCESS,
          parentTransactionId: userWithdrawal?.id,
          description: `Commission for withdrawal to user ${withdrawalUser.username}`,
          referenceId: data.providerPayoutId,
          metadata: {
            userId: withdrawalUser.id,
            providerPayoutId: data.providerPayoutId,
            commissionAmount: commissionAmount,
            netAmount: withdrawal.amount.toNumber() - commissionAmount,
            metadata: data.metadata
          },
          processedAt: new Date()
        }
      });
      // Create audit log
      await tx.auditLog.create({
        data: {
          userId: session.user.id,
          action: 'WITHDRAWAL_PROCESSED',
          entityType: 'WithdrawalRequest',
          entityId: withdrawal.id,
          oldValues: { status: withdrawal.status },
          newValues: {
            status: WithdrawalStatus.COMPLETED,
            processedAt: new Date(),
            agentConfirmedAt: new Date()
          }
        }
      });
      // Create dispute log
      await tx.disputeLog.create({
        data: {
          withdrawalId: withdrawal.id,
          reportedBy: withdrawalUser.id,
          agentId: session.user.id,
          userId: withdrawalUser.id,
          reason: 'Withdrawal processed successfully',
          description: `Agent ${withdrawal.assignedAgent?.name ?? ''} has processed withdrawal of ${withdrawal.amount.toNumber()} ${withdrawal.currency}`,
          status: DisputeStatus.RESOLVED,
          resolvedBy: session.user.id,
          resolution: `Withdrawal to ${withdrawal.channel} completed and verified.`,
          resolvedAt: new Date(),
          evidence: null // you can store proof image/file URL here if available
        }
      });
      return { success: true, transactionId: userWithdrawal?.referenceId };
    });

    revalidatePath('/agent/withdrawals');
    return result;
  } catch (error) {
    console.error('Agent process withdrawal error:', error);

    // Enhanced error handling to identify transaction-specific issues
    if (error instanceof Error) {
      if (
        error.message.includes('Transaction not found') ||
        error.message.includes('invalid transaction')
      ) {
        return {
          success: false,
          error:
            'Database transaction error. Please try again. If the issue persists, contact support.'
        };
      }
    }

    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Failed to process withdrawal'
    };
  }
}

// Update KYC status
export async function updateKycStatus(agentId: string, status: KycStatus) {
  try {
    // Get current KYC status for audit log
    const currentProfile = await prisma.agentProfile.findUnique({
      where: { id: agentId },
      include: { user: true }
    });

    const result = await prisma.agentProfile.update({
      where: { id: agentId },
      data: { kycStatus: status }
    });

    // Record audit log for KYC status change
    await writeAuditLog({
      action:
        status === KycStatus.APPROVED
          ? AuditAction.AGENT_KYC_APPROVED
          : AuditAction.AGENT_KYC_REJECTED,
      entityType: AuditEntityType.AGENT_PROFILE,
      entityId: agentId,
      oldValues: {
        kycStatus: currentProfile?.kycStatus
      },
      newValues: {
        kycStatus: status
      },
      description: `Agent KYC status changed to ${status}: ${currentProfile?.user.name}`,
      metadata: {
        agentId,
        previousStatus: currentProfile?.kycStatus,
        newStatus: status
      },
      severity: AuditSeverity.HIGH
    });

    return { success: true, data: result };
  } catch (error) {
    console.error('Update KYC status error:', error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Failed to update KYC status'
    };
  }
}

// Agent top-up balance request
export async function agentTopUpBalance(
  agentId: string,
  data: z.infer<typeof AgentTopUpSchema>
) {
  try {
    // Verify agent exists
    const agent = await prisma.user.findUnique({
      where: { id: agentId, role: UserRole.AGENT }
    });

    if (!agent) {
      throw new Error('Agent not found');
    }

    // Create top-up proof
    const result = await prisma.topUpProof.create({
      data: {
        agentUserId: agentId,
        method: data.method as TopUpMethod,
        amount: data.amount,
        reference: data.reference,
        evidenceImage: data.evidenceUrl,
        currency: data.currency,
        status: TopUpStatus.PENDING,
        payId: data.paymentId || null
      }
    });

    revalidatePath('/dashboard/agent/top-ups');
    revalidatePath('/agent/topup');
    return { success: true, topUpId: result.id };
  } catch (error) {
    console.error('Agent top-up balance error:', error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to create top-up request'
    };
  }
}

// Get agent top-up history
export async function getAgentTopUpHistory() {
  const session = await auth();
  if (!session?.user) {
    throw new Error('Unauthorized');
  }

  const agentId = session.user.id;
  try {
    const topUps = await prisma.topUpProof.findMany({
      where: { agentUserId: agentId }
    });
    return { success: true, topUps };
  } catch (error) {
    console.error('Get agent top-up history error:', error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to fetch top-up history'
    };
  }
}

// Verify agent top-up
export async function verifyAgentTopUp(
  topUpId: string,
  isApproved: boolean,
  amountInBDT?: number
) {
  const session = await auth();
  if (!session?.user) {
    throw new Error('Unauthorized');
  }

  const adminId = session.user.id;

  try {
    // Get top-up proof
    const topUp = await prisma.topUpProof.findUnique({
      where: { id: topUpId }
    });

    if (!topUp) {
      throw new Error('Top-up proof not found');
    }

    if (topUp.verifiedAt) {
      throw new Error('Top-up already verified');
    }

    // Get admin user
    const admin = await prisma.user.findUnique({
      where: {
        id: adminId,
        role: {
          in: [UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.ACCOUNTANT]
        }
      }
    });

    if (!admin) {
      throw new Error('Admin not found or unauthorized');
    }

    const USD_TO_BDT_RATE = await prisma.systemConfig.findFirst({
      where: { key: 'currency_exchange_rate' }
    });
    const exchangeRate = Number(USD_TO_BDT_RATE?.value) || 0;

    // Get agent profile and wallet
    const agentProfile = await prisma.agentProfile.findUnique({
      where: { userId: topUp.agentUserId },
      include: { agentWallet: true }
    });

    if (!agentProfile) {
      throw new Error('Agent profile not found');
    }

    if (!agentProfile.agentWallet) {
      throw new Error('Agent wallet not found');
    }

    // Process verification in transaction
    const result = await prisma.$transaction(async (tx) => {
      // Update top-up proof status
      await tx.topUpProof.update({
        where: { id: topUpId },
        data: {
          verifiedByAdminId: adminId,
          verifiedAt: new Date(),
          status: isApproved ? TopUpStatus.APPROVED : TopUpStatus.REJECTED
        }
      });

      if (isApproved) {
        const computedBDT =
          typeof amountInBDT === 'number' && Number.isFinite(amountInBDT)
            ? amountInBDT
            : topUp.currency === Currency.BDT
              ? Number(topUp.amount)
              : exchangeRate > 0
                ? Number(topUp.amount) * exchangeRate
                : NaN;

        if (!Number.isFinite(computedBDT) || computedBDT <= 0) {
          throw new Error(
            'Converted amount (BDT) is required. Please set currency exchange rate in SystemConfig.'
          );
        }

        // Add amount to agent's wallet
        await tx.agentWallet.update({
          where: { id: agentProfile.agentWallet!.id },
          data: {
            principalBalance: {
              increment: computedBDT
            },
            totalEarned: {
              increment: computedBDT
            },
            lastActivity: new Date()
          }
        });
        // Record agent transaction
        await tx.transaction.create({
          data: {
            type: TransactionType.AGENT_TOP_UP,
            status: TransactionStatus.SUCCESS,
            agentId: agentProfile.id,
            amount: topUp.amount,
            netAmount: computedBDT,
            currency: topUp.currency,
            channel: topUp.method,
            referenceId: topUp.reference,
            description: `Funds added to admin pool from agent top-up`,
            trxId: generateTransactionId(TransactionType.AGENT_TOP_UP),
            metadata: {
              evidenceImage: topUp.evidenceImage,
              method: topUp.method,
              reference: topUp.reference,
              originalAmount: topUp.amount,
              originalCurrency: topUp.currency,
              convertedAmount: computedBDT,
              conversionRate: exchangeRate
            },
            processedAt: new Date()
          }
        });
        // Create audit log
        await writeAuditLog({
          action: AuditAction.AGENT_TOP_UP_APPROVED,
          entityType: AuditEntityType.TOP_UP_PROOF,
          entityId: topUpId,
          newValues: {
            status: TopUpStatus.APPROVED,
            amount: topUp.amount,
            currency: topUp.currency,
            adminId: adminId
          },
          metadata: {
            method: topUp.method,
            reference: topUp.reference,
            evidenceImage: topUp.evidenceImage,
            originalAmount: topUp.amount,
            originalCurrency: topUp.currency,
            convertedAmount: computedBDT,
            conversionRate: exchangeRate
          },
          severity: AuditSeverity.MEDIUM,
          description: `Agent top-up approved: ${topUp.amount} ${topUp.currency} converted to BDT ${computedBDT}`
        });
      } else {
        await writeAuditLog({
          action: AuditAction.AGENT_TOP_UP_REJECTED,
          entityType: AuditEntityType.TOP_UP_PROOF,
          entityId: topUpId,
          newValues: {
            status: TopUpStatus.REJECTED,
            adminId: adminId
          },
          severity: AuditSeverity.MEDIUM,
          description: `Agent top-up rejected: ${topUp.amount} ${topUp.currency}`,
          metadata: {
            method: topUp.method,
            reference: topUp.reference,
            evidenceImage: topUp.evidenceImage,
            originalAmount: topUp.amount,
            originalCurrency: topUp.currency,
            conversionRate: exchangeRate
          }
        });
      }

      return { success: true };
    });

    revalidatePath('/dashboard/agents/top-ups');
    return result;
  } catch (error) {
    console.error('Verify agent top-up error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to verify top-up'
    };
  }
}

//! Admin: get a single agent's top-up proofs (wallet page)
export async function getAgentTopUpRequestsForAdmin(
  agentUserId: string,
  params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: TopUpStatus;
  }
) {
  const session = await auth();
  if (!session?.user) throw new Error('Unauthorized');

  // allow ADMIN / SUPER_ADMIN / ACCOUNTANT
  const admin = await prisma.user.findFirst({
    where: {
      id: session.user.id,
      role: { in: [UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.ACCOUNTANT] }
    },
    select: { id: true }
  });
  if (!admin) throw new Error('Unauthorized');

  const page = params?.page || 1;
  const limit = params?.limit || 10;
  const skip = (page - 1) * limit;

  const where: Prisma.TopUpProofWhereInput = {
    agentUserId
  };

  if (params?.status) where.status = params.status;

  if (params?.search) {
    where.OR = [
      { reference: { contains: params.search, mode: 'insensitive' } },
      { notes: { contains: params.search, mode: 'insensitive' } }
    ];
  }

  const [rows, total] = await Promise.all([
    prisma.topUpProof.findMany({
      where,
      include: {
        verifiedBy: {
          select: { id: true, name: true, username: true, email: true }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    }),
    prisma.topUpProof.count({ where })
  ]);

  return {
    success: true as const,
    topUps: rows.map((t) => ({
      id: t.id,
      amount: t.amount.toNumber(),
      currency: t.currency,
      method: t.method,
      reference: t.reference,
      evidenceImage: t.evidenceImage ?? null,
      status: t.status,
      createdAt: t.createdAt.toISOString(),
      verifiedAt: t.verifiedAt?.toISOString() ?? null,
      notes: t.notes ?? null,
      verifiedBy: t.verifiedBy
        ? {
            id: t.verifiedBy.id,
            name: t.verifiedBy.name,
            username: t.verifiedBy.username,
            email: t.verifiedBy.email
          }
        : null
    })),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit)
  };
}

//! Admin: get agent transaction history for a specific agent userId (wallet page)
export async function getAgentTransactionsForAdmin(
  agentUserId: string,
  params?: {
    page?: number;
    limit?: number;
    type?: TransactionType;
    status?: TransactionStatus;
    search?: string;
  }
) {
  const session = await auth();
  if (!session?.user) throw new Error('Unauthorized');

  const admin = await prisma.user.findFirst({
    where: {
      id: session.user.id,
      role: { in: [UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.ACCOUNTANT] }
    },
    select: { id: true }
  });
  if (!admin) throw new Error('Unauthorized');

  const page = params?.page || 1;
  const limit = params?.limit || 50;
  const skip = (page - 1) * limit;

  const agentProfile = await prisma.agentProfile.findFirst({
    where: { userId: agentUserId },
    select: { id: true }
  });
  if (!agentProfile) {
    return {
      success: false as const,
      error: 'Agent not found',
      transactions: [],
      total: 0,
      page,
      limit,
      totalPages: 0
    };
  }

  const where: Prisma.TransactionWhereInput = {
    agentId: agentProfile.id,
    userId: null
  };

  if (params?.type) where.type = params.type;
  if (params?.status) where.status = params.status;
  if (params?.search) {
    where.OR = [
      { description: { contains: params.search, mode: 'insensitive' } },
      { referenceId: { contains: params.search, mode: 'insensitive' } },
      { trxId: { contains: params.search, mode: 'insensitive' } }
    ];
  }

  const [transactions, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    }),
    prisma.transaction.count({ where })
  ]);

  return {
    success: true as const,
    transactions: transactions.map((tx) => ({
      id: tx.id,
      amount: tx.amount.toNumber(),
      type: tx.type,
      status: tx.status,
      description: tx.description ?? '',
      referenceId: tx.referenceId ?? '',
      channel: tx.channel ?? null,
      createdAt: tx.createdAt.toISOString(),
      metadata: tx.metadata ?? null
    })),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit)
  };
}

// Get agent statistics
export async function getAgentStats(
  agentId: string,
  timePeriod: 'today' | 'week' | 'month' | 'all' = 'all'
) {
  try {
    // Get agent profile
    const agent = await prisma.user.findUnique({
      where: { id: agentId, role: UserRole.AGENT },
      include: { agentProfile: true }
    });

    if (!agent || !agent.agentProfile) {
      throw new Error('Agent not found');
    }

    // Calculate date range based on time period
    const now = new Date();
    let startDate: Date | undefined;

    switch (timePeriod) {
      case 'today':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'week':
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay());
        startOfWeek.setHours(0, 0, 0, 0);
        startDate = startOfWeek;
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'all':
      default:
        startDate = undefined;
        break;
    }

    // Build date filter for transactions
    const dateFilter = startDate
      ? {
          updatedAt: {
            gte: startDate
          }
        }
      : {};

    // Get statistics
    const [
      depositStats,
      withdrawalStats,
      commissionStats,
      pendingWithdrawals,
      pendingTopUps
    ] = await Promise.all([
      // Deposit statistics
      prisma.transaction.aggregate({
        where: {
          agentId: agent.agentProfile.id,
          type: TransactionType.AGENT_FUND_TRANSFER, //
          status: TransactionStatus.SUCCESS,
          ...dateFilter
        },
        _sum: { amount: true },
        _count: true
      }),

      // Withdrawal statistics
      prisma.transaction.aggregate({
        where: {
          agentId: agent.agentProfile.id,
          type: TransactionType.AGENT_PAYOUT, //
          status: TransactionStatus.SUCCESS,
          ...dateFilter
        },
        _sum: { amount: true },
        _count: true
      }),

      // Commission statistics
      prisma.transaction.aggregate({
        where: {
          agentId: agent.agentProfile.id,
          type: TransactionType.AGENT_COMMISSION,
          status: TransactionStatus.SUCCESS,
          ...dateFilter
        },
        _sum: { amount: true }
      }),

      // Pending withdrawals
      prisma.withdrawalRequest.count({
        where: {
          assignedAgentId: agent.agentProfile.id,
          status: WithdrawalStatus.ASSIGNED
        }
      }),

      // Pending top-ups
      prisma.topUpProof.count({
        where: {
          agentUserId: agentId,
          verifiedAt: null
        }
      })
    ]);

    console.log('pendingTopUps', pendingTopUps);

    return {
      success: true,
      stats: {
        totalDeposits: depositStats._sum.amount?.toNumber() || 0,
        totalWithdrawals: withdrawalStats._sum.amount?.toNumber() || 0,
        totalCommission: commissionStats._sum.amount?.toNumber() || 0,
        depositCount: depositStats._count || 0,
        withdrawalCount: withdrawalStats._count || 0,
        pendingWithdrawals,
        pendingTopUps
      }
    };
  } catch (error) {
    console.error('Get agent stats error:', error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Failed to fetch statistics',
      stats: {
        totalDeposits: 0,
        totalWithdrawals: 0,
        totalCommission: 0,
        depositCount: 0,
        withdrawalCount: 0,
        pendingWithdrawals: 0,
        pendingTopUps: 0
      }
    };
  }
}

// Get top-up requests for admin review
export async function getTopUpRequests(filters: {
  page?: number;
  limit?: number;
  search?: string;
}) {
  try {
    const { page = 1, limit = 10, search } = filters;
    const skip = (page - 1) * limit;

    // Build where clause
    const whereClause: any = {
      verifiedAt: null
    };

    // Add search functionality if search term is provided
    if (search) {
      const agentIds = await prisma.user
        .findMany({
          where: {
            OR: [
              { username: { contains: search, mode: 'insensitive' } },
              { name: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } }
            ],
            role: UserRole.AGENT
          },
          select: { id: true }
        })
        .then((users) => users.map((u) => u.id));

      if (agentIds.length > 0) {
        whereClause.agentUserId = { in: agentIds };
      } else {
        // If no agents found, return empty result
        whereClause.agentUserId = 'no-results';
      }
    }

    // Get total count for pagination
    const totalCount = await prisma.topUpProof.count({
      where: whereClause
    });

    // Get paginated results
    const topUps = await prisma.topUpProof.findMany({
      where: whereClause,
      include: {
        verifiedBy: {
          select: {
            id: true,
            name: true,
            username: true,
            email: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    });

    // Get agent information for each top-up
    const topUpsWithAgentInfo = await Promise.all(
      topUps.map(async (topUp) => {
        const agent = await prisma.user.findUnique({
          where: { id: topUp.agentUserId },
          select: {
            id: true,
            name: true,
            username: true,
            email: true
          }
        });

        return {
          ...topUp,
          agent: agent
        };
      })
    );

    const total = Math.ceil(totalCount / limit);

    return {
      success: true,
      topUps: topUpsWithAgentInfo,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    };
  } catch (error) {
    console.error('Get top-up requests error:', error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to fetch top-up requests',
      topUps: [],
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0
    };
  }
}

// Add balance to agent wallet
export async function addAgentBalance(data: {
  agentId: string;
  amount: number;
  targetWallet: 'principal' | 'commission';
  reason: string;
  adminId: string;
}) {
  try {
    // Verify admin exists and has permission
    const admin = await prisma.user.findFirst({
      where: {
        id: data.adminId,
        role: { in: [UserRole.ADMIN, UserRole.SUPER_ADMIN] }
      }
    });

    if (!admin) {
      return { success: false, error: 'Unauthorized: Admin access required' };
    }

    // Get agent profile and wallet
    const agent = await prisma.agentProfile.findFirst({
      where: { userId: data.agentId },
      include: { agentWallet: true }
    });

    if (!agent) {
      return { success: false, error: 'Agent not found' };
    }

    if (!agent.agentWallet) {
      return { success: false, error: 'Agent wallet not found' };
    }

    // Check if wallet is frozen
    if (agent.agentWallet.status === 'FROZEN') {
      return { success: false, error: 'Cannot modify frozen wallet' };
    }

    const result = await prisma.$transaction(async (tx) => {
      // Update wallet balance
      const updateData: any = {};
      if (data.targetWallet === 'principal') {
        updateData.principalBalance = {
          increment: data.amount
        };
      } else {
        updateData.commissionBalance = {
          increment: data.amount
        };
      }

      const updatedWallet = await tx.agentWallet.update({
        where: { id: agent.agentWallet?.id },
        data: updateData
      });

      // Record audit log for balance adjustment
      await writeAuditLog({
        action: AuditAction.WALLET_BALANCE_ADJUSTED,
        entityType: AuditEntityType.AGENT_WALLET,
        entityId: agent.agentWallet?.id,
        oldValues: {
          principalBalance:
            agent.agentWallet?.principalBalance?.toNumber() || 0,
          commissionBalance:
            agent.agentWallet?.commissionBalance?.toNumber() || 0
        },
        newValues: {
          principalBalance:
            data.targetWallet === 'principal'
              ? (agent.agentWallet?.principalBalance?.toNumber() || 0) +
                data.amount
              : agent.agentWallet?.principalBalance?.toNumber() || 0,
          commissionBalance:
            data.targetWallet === 'commission'
              ? (agent.agentWallet?.commissionBalance?.toNumber() || 0) +
                data.amount
              : agent.agentWallet?.commissionBalance?.toNumber() || 0
        },
        description: `Agent wallet balance added: ${data.amount} to ${data.targetWallet} wallet`,
        metadata: {
          operation: 'add_balance',
          targetWallet: data.targetWallet,
          reason: data.reason,
          adminId: data.adminId,
          agentId: data.agentId
        },
        userId: data.adminId,
        severity: AuditSeverity.HIGH
      });

      return updatedWallet;
    });

    revalidatePath('/dashboard/agents');
    revalidatePath(`/dashboard/agents/${data.agentId}/wallet`);

    return { success: true, wallet: result };
  } catch (error) {
    console.error('Add agent balance error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to add balance'
    };
  }
}

// Remove balance from agent wallet
export async function removeAgentBalance(data: {
  agentId: string;
  amount: number;
  targetWallet: 'principal' | 'commission';
  reason: string;
  adminId: string;
}) {
  try {
    // Verify admin exists and has permission
    const admin = await prisma.user.findFirst({
      where: {
        id: data.adminId,
        role: { in: [UserRole.ADMIN, UserRole.SUPER_ADMIN] }
      }
    });

    if (!admin) {
      return { success: false, error: 'Unauthorized: Admin access required' };
    }

    // Get agent profile and wallet
    const agent = await prisma.agentProfile.findFirst({
      where: { userId: data.agentId },
      include: { agentWallet: true }
    });

    if (!agent) {
      return { success: false, error: 'Agent not found' };
    }

    if (!agent.agentWallet) {
      return { success: false, error: 'Agent wallet not found' };
    }

    // Check if wallet is frozen
    if (agent.agentWallet.status === 'FROZEN') {
      return { success: false, error: 'Cannot modify frozen wallet' };
    }

    // Check if sufficient balance exists
    const currentBalance =
      data.targetWallet === 'principal'
        ? agent.agentWallet.principalBalance.toNumber()
        : agent.agentWallet.commissionBalance.toNumber();

    if (currentBalance < data.amount) {
      return {
        success: false,
        error: `Insufficient balance. Current ${data.targetWallet} balance: ${currentBalance}`
      };
    }

    const result = await prisma.$transaction(async (tx) => {
      // Update wallet balance
      const updateData: any = {};
      if (data.targetWallet === 'principal') {
        updateData.principalBalance = {
          decrement: data.amount
        };
      } else {
        updateData.commissionBalance = {
          decrement: data.amount
        };
      }

      const updatedWallet = await tx.agentWallet.update({
        where: { id: agent.agentWallet?.id },
        data: updateData
      });

      // Record audit log for balance removal
      await writeAuditLog({
        action: AuditAction.WALLET_BALANCE_ADJUSTED,
        entityType: AuditEntityType.AGENT_WALLET,
        entityId: agent.agentWallet?.id,
        oldValues: {
          principalBalance:
            agent.agentWallet?.principalBalance?.toNumber() || 0,
          commissionBalance:
            agent.agentWallet?.commissionBalance?.toNumber() || 0
        },
        newValues: {
          principalBalance:
            data.targetWallet === 'principal'
              ? (agent.agentWallet?.principalBalance?.toNumber() || 0) -
                data.amount
              : agent.agentWallet?.principalBalance?.toNumber() || 0,
          commissionBalance:
            data.targetWallet === 'commission'
              ? (agent.agentWallet?.commissionBalance?.toNumber() || 0) -
                data.amount
              : agent.agentWallet?.commissionBalance?.toNumber() || 0
        },
        description: `Agent wallet balance removed: ${data.amount} from ${data.targetWallet} wallet`,
        metadata: {
          operation: 'remove_balance',
          targetWallet: data.targetWallet,
          reason: data.reason,
          adminId: data.adminId,
          agentId: data.agentId,
          previousBalance: currentBalance
        },
        userId: data.adminId,
        severity: AuditSeverity.HIGH
      });

      return updatedWallet;
    });

    revalidatePath('/dashboard/agents');
    revalidatePath(`/dashboard/agents/${data.agentId}/wallet`);

    return { success: true, wallet: result };
  } catch (error) {
    console.error('Remove agent balance error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to remove balance'
    };
  }
}

// Freeze agent wallet
export async function freezeAgentWallet(data: {
  agentId: string;
  reason: string;
  adminId: string;
}) {
  try {
    // Verify admin exists and has permission
    const admin = await prisma.user.findFirst({
      where: {
        id: data.adminId,
        role: { in: [UserRole.ADMIN, UserRole.SUPER_ADMIN] }
      }
    });

    if (!admin) {
      return { success: false, error: 'Unauthorized: Admin access required' };
    }

    // Get agent profile and wallet
    const agent = await prisma.agentProfile.findFirst({
      where: { userId: data.agentId },
      include: { agentWallet: true }
    });

    if (!agent) {
      return { success: false, error: 'Agent not found' };
    }

    if (!agent.agentWallet) {
      return { success: false, error: 'Agent wallet not found' };
    }

    // Check if already frozen
    if (agent.agentWallet.status === 'FROZEN') {
      return { success: false, error: 'Wallet is already frozen' };
    }

    const result = await prisma.$transaction(async (tx) => {
      // Update wallet status
      const updatedWallet = await tx.agentWallet.update({
        where: { id: agent.agentWallet?.id },
        data: { status: 'FROZEN' }
      });

      // Record audit log for wallet freeze
      await writeAuditLog({
        action: AuditAction.WALLET_FROZEN,
        entityType: AuditEntityType.AGENT_WALLET,
        entityId: agent.agentWallet?.id,
        oldValues: {
          status: agent.agentWallet?.status
        },
        newValues: {
          status: 'FROZEN'
        },
        description: `Agent wallet frozen by admin: ${data.reason}`,
        metadata: {
          operation: 'freeze_wallet',
          reason: data.reason,
          adminId: data.adminId,
          agentId: data.agentId,
          previousStatus: agent.agentWallet?.status
        },
        userId: data.adminId,
        severity: AuditSeverity.HIGH
      });

      return updatedWallet;
    });

    revalidatePath('/dashboard/agents');
    revalidatePath(`/dashboard/agents/${data.agentId}/wallet`);

    return { success: true, wallet: result };
  } catch (error) {
    console.error('Freeze agent wallet error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to freeze wallet'
    };
  }
}

// Unfreeze agent wallet
export async function unfreezeAgentWallet(data: {
  agentId: string;
  reason: string;
  adminId: string;
}) {
  try {
    // Verify admin exists and has permission
    const admin = await prisma.user.findFirst({
      where: {
        id: data.adminId,
        role: { in: [UserRole.ADMIN, UserRole.SUPER_ADMIN] }
      }
    });

    if (!admin) {
      return { success: false, error: 'Unauthorized: Admin access required' };
    }

    // Get agent profile and wallet
    const agent = await prisma.agentProfile.findFirst({
      where: { userId: data.agentId },
      include: { agentWallet: true }
    });

    if (!agent) {
      return { success: false, error: 'Agent not found' };
    }

    if (!agent.agentWallet) {
      return { success: false, error: 'Agent wallet not found' };
    }

    // Check if already active
    if (agent.agentWallet.status === 'ACTIVE') {
      return { success: false, error: 'Wallet is already active' };
    }

    const result = await prisma.$transaction(async (tx) => {
      // Update wallet status
      const updatedWallet = await tx.agentWallet.update({
        where: { id: agent.agentWallet?.id },
        data: { status: 'ACTIVE' }
      });

      // Record audit log for wallet unfreeze
      await writeAuditLog({
        action: AuditAction.WALLET_UNFROZEN,
        entityType: AuditEntityType.AGENT_WALLET,
        entityId: agent.agentWallet?.id,
        oldValues: {
          status: agent.agentWallet?.status
        },
        newValues: {
          status: 'ACTIVE'
        },
        description: `Agent wallet unfrozen by admin: ${data.reason}`,
        metadata: {
          operation: 'unfreeze_wallet',
          reason: data.reason,
          adminId: data.adminId,
          agentId: data.agentId,
          previousStatus: agent.agentWallet?.status
        },
        userId: data.adminId,
        severity: AuditSeverity.HIGH
      });

      return updatedWallet;
    });

    revalidatePath('/dashboard/agents');
    revalidatePath(`/dashboard/agents/${data.agentId}/wallet`);

    return { success: true, wallet: result };
  } catch (error) {
    console.error('Unfreeze agent wallet error:', error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Failed to unfreeze wallet'
    };
  }
}

//! Get agent transaction history
export async function getAgentTransactions(params?: {
  page?: number;
  limit?: number;
  type?: TransactionType;
  status?: TransactionStatus;
  search?: string;
}) {
  const session = await auth();
  if (!session?.user) {
    throw new Error('Unauthorized');
  }
  try {
    const page = params?.page || 1;
    const limit = params?.limit || 50;
    const skip = (page - 1) * limit;

    // Get agent profile first
    const agent = await prisma.agentProfile.findFirst({
      where: { userId: session.user.id }
    });

    if (!agent) {
      return { success: false, error: 'Agent not found' };
    }

    const where: any = {
      agentId: agent.id,
      userId: null
    };

    if (params?.type) {
      where.type = params.type;
    }

    if (params?.status) {
      where.status = params.status;
    }

    if (params?.search) {
      where.OR = [
        { description: { contains: params.search, mode: 'insensitive' } },
        { referenceId: { contains: params.search, mode: 'insensitive' } },
        { transactionId: { contains: params.search, mode: 'insensitive' } }
      ];
    }

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.transaction.count({ where })
    ]);

    return {
      success: true,
      transactions: transactions.map((tx) => ({
        ...tx,
        amount: tx.amount.toNumber(),
        createdAt: tx.createdAt,
        updatedAt: tx.updatedAt
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  } catch (error) {
    console.error('Get agent transactions error:', error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Failed to fetch transactions',
      transactions: [],
      total: 0,
      page: 1,
      limit: 50,
      totalPages: 0
    };
  }
}

// Search user by username, email, or phone for agent deposit
export async function searchUserForDeposit(searchTerm: string) {
  try {
    if (!searchTerm || searchTerm.trim().length < 2) {
      return {
        success: false,
        message: 'Search term must be at least 2 characters'
      };
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { username: { equals: searchTerm.trim(), mode: 'default' } },
          { email: { equals: searchTerm.trim(), mode: 'insensitive' } },
          { phone: { equals: searchTerm.trim(), mode: 'insensitive' } }
        ],
        role: UserRole.USER
      },
      include: {
        wallet: {
          select: {
            balance: true,
            status: true,
            currency: true
          }
        }
      }
    });

    if (!user) {
      return { success: false, message: 'User not found' };
    }

    return {
      success: true,
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
        phone: user.phone,
        profileImage: user.profileImage,
        isActive: user.isActive,
        wallet: user.wallet
          ? {
              balance: user.wallet.balance.toNumber(),
              status: user.wallet.status,
              currency: user.wallet.currency
            }
          : null
      }
    };
  } catch (error) {
    console.error('Error searching user for deposit:', error);
    return { success: false, message: 'Failed to search user' };
  }
}

// Approve agent transaction
export async function approveAgentTransaction(transactionId: string) {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new Error('Unauthorized');
    }

    // Get agent profile for current user
    const agent = await prisma.user.findUnique({
      where: { id: session.user.id, role: UserRole.AGENT },
      include: {
        agentProfile: true
      }
    });

    if (!agent || !agent.agentProfile) {
      throw new Error('Agent profile not found');
    }

    // Get transaction
    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId },
      include: {
        agent: {
          include: {
            user: true
          }
        }
      }
    });

    if (!transaction) {
      throw new Error('Transaction not found');
    }

    if (transaction.agentId !== agent.agentProfile.id) {
      throw new Error('Unauthorized to approve this transaction');
    }

    if (transaction.status !== TransactionStatus.PENDING) {
      throw new Error('Transaction is not in pending status');
    }

    // Update transaction status
    const result = await prisma.transaction.update({
      where: { id: transactionId },
      data: {
        status: TransactionStatus.SUCCESS,
        updatedAt: new Date()
      }
    });

    // Record audit log
    await writeAuditLog({
      action: AuditAction.TRANSACTION_COMPLETED,
      entityType: AuditEntityType.TRANSACTION,
      entityId: transactionId,
      oldValues: {
        status: TransactionStatus.PENDING
      },
      newValues: {
        status: TransactionStatus.SUCCESS
      },
      description: `Agent transaction approved: ${transaction.description}`,
      metadata: {
        transactionId,
        agentId: agent.agentProfile.id,
        amount: transaction.amount.toNumber(),
        type: transaction.type
      },
      userId: session.user.id,
      severity: AuditSeverity.MEDIUM
    });

    revalidatePath('/agent/deposits');
    return { success: true, transaction: result };
  } catch (error) {
    console.error('Approve agent transaction error:', error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Failed to approve transaction'
    };
  }
}

// Agent decline withdrawal request
export async function agentDeclineWithdrawal(
  withdrawalId: string,
  reason?: string
) {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new Error('Unauthorized');
    }

    const user = session.user as { role: string; id: string };
    if (!['AGENT'].includes(user.role)) {
      throw new Error('Insufficient permissions');
    }

    // Get withdrawal request with agent details
    const withdrawal = await prisma.withdrawalRequest.findUnique({
      where: { id: withdrawalId }
    });

    if (!withdrawal) {
      throw new Error('Withdrawal request not found');
    }

    if (withdrawal.assignedAgentId !== session.user.id) {
      throw new Error('Withdrawal not assigned to this agent');
    }

    if (
      !(
        withdrawal.status === WithdrawalStatus.PENDING ||
        withdrawal.status === WithdrawalStatus.ASSIGNED
      )
    ) {
      throw new Error('Withdrawal cannot be declined in current status');
    }

    // Process decline in transaction
    const result = await prisma.$transaction(async (tx) => {
      // Update withdrawal status to CANCELLED
      await tx.withdrawalRequest.update({
        where: { id: withdrawalId },
        data: {
          status: WithdrawalStatus.CANCELLED,
          agentNotes: reason || 'Declined by agent',
          processedAt: new Date(),
          agentConfirmedAt: new Date()
        }
      });

      // Create dispute log for tracking
      await tx.disputeLog.create({
        data: {
          withdrawalId: withdrawal.id,
          reportedBy: withdrawal.userId,
          agentId: session.user.id,
          userId: withdrawal.userId,
          reason: 'Withdrawal declined by agent',
          description: `Agent ${session.user.name} declined withdrawal of ${withdrawal.amount.toNumber()} ${withdrawal.currency}. Reason: ${reason || 'No reason provided'}`,
          status: DisputeStatus.RESOLVED,
          resolvedBy: session.user.id,
          resolution: `Withdrawal declined by agent: ${reason || 'No reason provided'}`,
          resolvedAt: new Date(),
          evidence: null
        }
      });

      // Create audit log
      await tx.auditLog.create({
        data: {
          userId: session.user.id,
          action: 'WITHDRAWAL_DECLINED',
          entityType: 'WithdrawalRequest',
          entityId: withdrawal.id,
          oldValues: { status: withdrawal.status },
          newValues: {
            status: WithdrawalStatus.CANCELLED,
            agentNotes: reason || 'Declined by agent',
            processedAt: new Date(),
            agentConfirmedAt: new Date()
          },
          description: `Agent declined withdrawal: ${withdrawal.amount.toNumber()} ${withdrawal.currency}`,
          metadata: {
            withdrawalId: withdrawal.id,
            userId: withdrawal.userId,
            agentId: session.user.id,
            reason: reason,
            amount: withdrawal.amount.toNumber(),
            currency: withdrawal.currency,
            channel: withdrawal.channel
          }
        }
      });

      // Update user's wallet balance (refund the amount)
      const userWallet = await tx.wallet.findUnique({
        where: { userId: withdrawal.userId }
      });

      if (!userWallet) {
        throw new Error('User wallet not found');
      }

      const amount = new Decimal(withdrawal.amount);
      const totalWithdrawnBefore = new Decimal(userWallet.totalWithdrawn);
      const totalWithdrawnAfterRaw = totalWithdrawnBefore.minus(amount);
      const totalWithdrawnAfter = totalWithdrawnAfterRaw.lessThan(
        new Decimal(0)
      )
        ? new Decimal(0)
        : totalWithdrawnAfterRaw;

      await tx.wallet.update({
        where: { id: userWallet.id },
        data: {
          balance: {
            increment: amount
          },
          totalWithdrawn: totalWithdrawnAfter,
          lastActivity: new Date()
        }
      });

      if (!withdrawal.transactionId) {
        throw new Error('Transaction not found');
      }
      // Update the original transaction status
      await tx.transaction.update({
        where: { id: withdrawal.transactionId },
        data: {
          status: TransactionStatus.CANCELLED,
          updatedAt: new Date(),
          metadata: {
            ...(typeof withdrawal.metadata === 'object' &&
            withdrawal.metadata !== null
              ? withdrawal.metadata
              : {}),
            declineReason: reason || 'Declined by agent',
            declinedAt: new Date().toISOString(),
            declinedBy: session.user.id
          }
        }
      });

      return { success: true };
    });

    revalidatePath('/agent/withdrawals');
    return result;
  } catch (error) {
    console.error('Agent decline withdrawal error:', error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Failed to decline withdrawal'
    };
  }
}

// Decline agent transaction
export async function declineAgentTransaction(
  transactionId: string,
  reason?: string
) {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new Error('Unauthorized');
    }

    // Get agent profile for current user
    const agent = await prisma.user.findUnique({
      where: { id: session.user.id, role: UserRole.AGENT },
      include: {
        agentProfile: true
      }
    });

    if (!agent || !agent.agentProfile) {
      throw new Error('Agent profile not found');
    }

    // Get transaction
    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId },
      include: {
        agent: {
          include: {
            user: true
          }
        }
      }
    });

    if (!transaction) {
      throw new Error('Transaction not found');
    }

    if (transaction.agentId !== agent.agentProfile.id) {
      throw new Error('Unauthorized to decline this transaction');
    }

    if (transaction.status !== TransactionStatus.PENDING) {
      throw new Error('Transaction is not in pending status');
    }

    // Update transaction status
    const result = await prisma.transaction.update({
      where: { id: transactionId },
      data: {
        status: TransactionStatus.CANCELLED,
        updatedAt: new Date(),
        metadata: {
          ...(typeof transaction.metadata === 'object' &&
          transaction.metadata !== null
            ? transaction.metadata
            : {}),
          declineReason: reason || 'Declined by agent',
          declinedAt: new Date().toISOString()
        }
      }
    });

    // Record audit log
    await writeAuditLog({
      action: AuditAction.TRANSACTION_CANCELLED,
      entityType: AuditEntityType.TRANSACTION,
      entityId: transactionId,
      oldValues: {
        status: TransactionStatus.PENDING
      },
      newValues: {
        status: TransactionStatus.CANCELLED
      },
      description: `Agent transaction declined: ${transaction.description}`,
      metadata: {
        transactionId,
        agentId: agent.agentProfile.id,
        amount: transaction.amount.toNumber(),
        type: transaction.type,
        declineReason: reason
      },
      userId: session.user.id,
      severity: AuditSeverity.MEDIUM
    });

    revalidatePath('/agent/deposits');
    return { success: true, transaction: result };
  } catch (error) {
    console.error('Decline agent transaction error:', error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Failed to decline transaction'
    };
  }
}
