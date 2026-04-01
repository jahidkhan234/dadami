'use server';

import {
  Currency,
  TransactionStatus,
  TransactionType,
  UserRole
} from '@prisma/client';
import { auth } from 'auth';
import bcrypt from 'bcryptjs';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '../db';

// Schema for user creation/update
const UserSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  username: z.string().min(3, 'Username must be at least 3 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  currency: z.nativeEnum(Currency).optional(),
  role: z.nativeEnum(UserRole).optional(),
  isActive: z.boolean().optional()
});

const UserUpdateSchema = UserSchema.partial().omit({ password: true });

// Get all users with pagination and search
export async function getUsers(params?: {
  page?: number;
  limit?: number;
  search?: string;
  role?: UserRole;
  isActive?: boolean;
}) {
  try {
    const page = params?.page || 1;
    const limit = params?.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (params?.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { username: { contains: params.search, mode: 'insensitive' } },
        { email: { contains: params.search, mode: 'insensitive' } },
        { phone: { contains: params.search, mode: 'insensitive' } }
      ];
    }

    if (params?.role) {
      where.role = params.role;
    }

    if (params?.isActive !== undefined) {
      where.isActive = params.isActive;
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where: {
          ...where,
          role: {
            in: [UserRole.USER]
          }
        },
        select: {
          id: true,
          name: true,
          username: true,
          email: true,
          phone: true,
          currency: true,
          role: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
          wallet: {
            select: {
              balance: true,
              status: true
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
      users: users.map((user) => ({
        ...user,
        wallet: user.wallet
          ? {
              balance: user.wallet.balance.toNumber(),
              status: user.wallet.status
            }
          : null
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  } catch (error) {
    console.error('Get users error:', error);
    throw new Error('Failed to fetch users');
  }
}

// Create a new user
export async function createUserAction(formData: FormData) {
  try {
    const data = {
      name: formData.get('name') as string,
      username: formData.get('username') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      password: formData.get('password') as string,
      currency: formData.get('currency') as string,
      role: formData.get('role') as UserRole,
      isActive: formData.get('isActive') === 'true'
    };

    const validatedData = UserSchema.parse(data);

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: validatedData.email },
          { username: validatedData.username }
        ]
      }
    });

    if (existingUser) {
      if (existingUser.email === validatedData.email) {
        throw new Error('User with this email already exists');
      }
      if (existingUser.username === validatedData.username) {
        throw new Error('User with this username already exists');
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(validatedData.password, 12);

    // Create user and wallet in transaction
    const result = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          name: validatedData.name,
          username: validatedData.username,
          email: validatedData.email,
          phone: validatedData.phone,
          password: hashedPassword,
          currency: validatedData.currency || Currency.BDT,
          role: validatedData.role || UserRole.USER,
          isActive: validatedData.isActive !== false
        },
        select: {
          id: true,
          name: true,
          username: true,
          email: true,
          phone: true,
          currency: true,
          role: true,
          isActive: true
        }
      });

      // Create wallet for the user
      await tx.wallet.create({
        data: {
          userId: newUser.id,
          balance: 0.0,
          currency: validatedData.currency
        }
      });

      return newUser;
    });

    revalidatePath('/dashboard/users');
    return { success: true, user: result };
  } catch (error) {
    console.error('Create user error:', error);
    if (error instanceof z.ZodError) {
      return { success: false, error: error.errors[0].message };
    }
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create user'
    };
  }
}

// Update user
export async function updateUserAction(id: string, formData: FormData) {
  try {
    const data = {
      name: formData.get('name') as string,
      username: formData.get('username') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      currency: formData.get('currency') as string,
      role: formData.get('role') as UserRole,
      isActive: formData.get('isActive') === 'true'
    };

    const validatedData = UserUpdateSchema.parse(data);

    // Check if username/email already exists for other users
    if (validatedData.email || validatedData.username) {
      const existingUser = await prisma.user.findFirst({
        where: {
          AND: [
            { id: { not: id } },
            {
              OR: [
                ...(validatedData.email
                  ? [{ email: validatedData.email }]
                  : []),
                ...(validatedData.username
                  ? [{ username: validatedData.username }]
                  : [])
              ]
            }
          ]
        }
      });

      if (existingUser) {
        if (existingUser.email === validatedData.email) {
          throw new Error('User with this email already exists');
        }
        if (existingUser.username === validatedData.username) {
          throw new Error('User with this username already exists');
        }
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: validatedData,
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        phone: true,
        currency: true,
        role: true,
        isActive: true
      }
    });

    revalidatePath('/dashboard/users');
    return { success: true, user: updatedUser };
  } catch (error) {
    console.error('Update user error:', error);
    if (error instanceof z.ZodError) {
      return { success: false, error: error.errors[0].message };
    }
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update user'
    };
  }
}

// Delete user
export async function deleteUserAction(id: string) {
  try {
    // Delete user and related data in transaction
    await prisma.$transaction(async (tx) => {
      // 1) Break references that would block user deletion
      // - DisputeLog has required FK-like fields (reportedBy/agentId) so we must delete rows involving this user
      await tx.disputeLog.deleteMany({
        where: {
          OR: [
            { reportedBy: id },
            { agentId: id },
            { resolvedBy: id },
            { userId: id }
          ]
        }
      });

      // - WithdrawalRequest: delete requests owned by the user (userId), and null out references where this user acted as agent/admin
      const ownedWithdrawals = await tx.withdrawalRequest.findMany({
        where: { userId: id },
        select: { id: true }
      });

      if (ownedWithdrawals.length > 0) {
        const ownedIds = ownedWithdrawals.map((w) => w.id);
        await tx.disputeLog.deleteMany({
          where: { withdrawalId: { in: ownedIds } }
        });
        await tx.withdrawalRequest.deleteMany({
          where: { id: { in: ownedIds } }
        });
      }

      await tx.withdrawalRequest.updateMany({
        where: {
          OR: [{ assignedAgentId: id }, { assignedBy: id }, { resolvedBy: id }]
        },
        data: {
          assignedAgentId: null,
          assignedAt: null,
          assignedBy: null,
          resolvedBy: null,
          agentProfileId: null
        }
      });

      // - AuditLog.userId is optional but still blocks deletion; null it out to preserve audit history
      await tx.auditLog.updateMany({
        where: { userId: id },
        data: { userId: null }
      });

      // If this user is an agent, its AgentProfile will be deleted on user delete (cascade),
      // so we must null out transaction/withdrawal references to agentProfileId beforehand.
      const agentProfile = await tx.agentProfile.findUnique({
        where: { userId: id },
        select: { id: true }
      });
      if (agentProfile) {
        await tx.transaction.updateMany({
          where: { agentId: agentProfile.id },
          data: { agentId: null }
        });
        await tx.withdrawalRequest.updateMany({
          where: { agentProfileId: agentProfile.id },
          data: { agentProfileId: null }
        });
      }

      // First delete wallet and transactions
      const wallet = await tx.wallet.findUnique({
        where: { userId: id }
      });

      if (wallet) {
        // Delete transactions first
        await tx.transaction.deleteMany({
          where: { walletId: wallet.id }
        });

        // Delete wallet
        await tx.wallet.delete({
          where: { id: wallet.id }
        });
      }

      // Transactions can also reference userId directly; null them so the user row can be removed
      await tx.transaction.updateMany({
        where: { userId: id },
        data: { userId: null, walletId: null }
      });

      // Delete accounts and sessions
      // await tx.account.deleteMany({
      //   where: { userId: id }
      // });

      // await tx.session.deleteMany({
      //   where: { userId: id }
      // });

      // Finally delete user
      await tx.user.delete({
        where: { id }
      });
    });

    revalidatePath('/dashboard/users');
    return { success: true };
  } catch (error) {
    console.error('Delete user error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete user'
    };
  }
}

// Get user by ID
export async function getUserById(id: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        phone: true,
        currency: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        wallet: {
          select: {
            balance: true,
            status: true
          }
        }
      }
    });

    if (!user) {
      throw new Error('User not found');
    }

    return {
      ...user,
      wallet: user.wallet
        ? {
            balance: user.wallet.balance.toNumber(),
            status: user.wallet.status
          }
        : null
    };
  } catch (error) {
    console.error('Get user by ID error:', error);
    throw new Error('Failed to fetch user');
  }
}

// Toggle user active status
export async function toggleUserStatus(id: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { id },
      select: { isActive: true }
    });

    if (!user) {
      throw new Error('User not found');
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: { isActive: !user.isActive },
      select: {
        id: true,
        name: true,
        username: true,
        isActive: true
      }
    });

    revalidatePath('/dashboard/users');
    return { success: true, user: updatedUser };
  } catch (error) {
    console.error('Toggle user status error:', error);
    return { success: false, error: 'Failed to toggle user status' };
  }
}

// my profile
export async function getMyProfile() {
  const session = await auth();
  if (!session?.user) {
    throw new Error('Unauthorized');
  }
  const userId = session.user.id;
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        agentProfile: {
          select: {
            isActive: true,
            kycStatus: true,
            depositBps: true,
            withdrawalBps: true,
            agentWallet: {
              select: {
                principalBalance: true,
                currency: true,
                status: true
              }
            }
          }
        },
        referrals: {
          orderBy: { createdAt: 'desc' }
        },
        auditLogs: {
          orderBy: { createdAt: 'desc' }
        }
      }
    });
    if (!user) {
      return {
        success: false,
        error: 'User not found'
      };
    }

    const serializedUser = {
      ...user,
      agentProfile: user.agentProfile
        ? {
            ...user.agentProfile,
            agentWallet: user.agentProfile.agentWallet
              ? {
                  ...user.agentProfile.agentWallet,
                  principalBalance:
                    user.agentProfile.agentWallet.principalBalance.toNumber()
                }
              : null
          }
        : null,
      referrals: user.referrals?.map((referral) => ({
        ...referral,
        rewardAmount: referral.rewardAmount
          ? referral.rewardAmount.toNumber()
          : null
      }))
    };

    return {
      success: true,
      user: serializedUser
    };
  } catch (error) {
    console.error('Get my profile error:', error);
    return {
      success: false,
      error: 'Failed to fetch my profile'
    };
  }
}

// Change my password (verify current, set new)
export async function changeMyPassword(formData: FormData) {
  try {
    const session = await auth();
    if (!session?.user?.id) return { success: false, error: 'Unauthorized' };
    const id = session.user.id;

    const currentPassword = formData.get('currentPassword') as string;
    const newPassword = formData.get('newPassword') as string;

    if (!currentPassword || !newPassword) {
      return { success: false, error: 'Missing required fields' };
    }

    const user = await prisma.user.findUnique({
      where: { id },
      select: { password: true }
    });
    if (!user) return { success: false, error: 'User not found' };

    const ok = await bcrypt.compare(currentPassword, user.password);
    if (!ok) return { success: false, error: 'Current password is incorrect' };

    const hashed = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({ where: { id }, data: { password: hashed } });

    return { success: true };
  } catch (e) {
    console.error('changeMyPassword error:', e);
    return { success: false, error: 'Failed to change password' };
  }
}

// Change user password (admin function - no current password required)
export async function changeUserPassword(userId: string, newPassword: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) return { success: false, error: 'Unauthorized' };

    // Check if user has admin role
    const admin = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true }
    });

    if (!admin || (admin.role !== 'ADMIN' && admin.role !== 'SUPER_ADMIN')) {
      return {
        success: false,
        error: 'Unauthorized - Admin or Super Admin access required'
      };
    }

    // Check if target user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true }
    });

    if (!user) {
      return { success: false, error: 'User not found' };
    }

    // Hash new password and update
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword }
    });

    revalidatePath('/dashboard/users');
    return { success: true };
  } catch (e) {
    console.error('changeUserPassword error:', e);
    return { success: false, error: 'Failed to change password' };
  }
}

// Update user balance (admin function - no transaction history)
export async function updateUserBalance(
  userId: string,
  newBalance: number,
  reason: string
) {
  try {
    const session = await auth();
    if (!session?.user?.id) return { success: false, error: 'Unauthorized' };

    // Check if user has admin role
    const admin = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true, name: true }
    });

    if (
      !admin ||
      (admin.role !== UserRole.ADMIN && admin.role !== UserRole.SUPER_ADMIN)
    ) {
      return { success: false, error: 'Unauthorized to update balance' };
    }
    // Check if target user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        wallet: { select: { id: true, balance: true } }
      }
    });

    if (!user) {
      return { success: false, error: 'User not found' };
    }

    if (!user.wallet) {
      return { success: false, error: 'User wallet not found' };
    }

    const oldBalance = user.wallet.balance.toNumber();
    const balanceChange = newBalance - oldBalance;

    // Update wallet balance
    await prisma.wallet.update({
      where: { id: user.wallet.id },
      data: {
        balance: newBalance,
        lastActivity: new Date()
      }
    });

    // Create audit log for balance change
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'BALANCE_UPDATE_WITH_NO_TRANSACTION',
        entityType: 'USER_WALLET',
        entityId: user.wallet.id,
        oldValues: {
          balance: oldBalance,
          targetUserId: userId,
          targetUserName: user.name
        },
        newValues: {
          balance: newBalance,
          balanceChange,
          reason,
          adminName: admin.name,
          type: 'BALANCE_MANAGEMENT',
          source: 'ADMIN_PANEL'
        }
      }
    });

    revalidatePath('/dashboard/users');
    return {
      success: true,
      oldBalance,
      newBalance,
      balanceChange
    };
  } catch (e) {
    console.error('updateUserBalance error:', e);
    return { success: false, error: 'Failed to update balance' };
  }
}

// Get user details with transactions
export async function getUserDetailsWithTransactions(
  userId: string,
  options?: {
    page?: number;
    limit?: number;
  }
) {
  try {
    const page = options?.page && options.page > 0 ? options.page : 1;
    const limit = options?.limit && options.limit > 0 ? options.limit : 10;
    const skip = (page - 1) * limit;

    // Get user with wallet and recent transactions
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        wallet: true
      }
    });

    if (!user) {
      return { success: false, error: 'User not found' };
    }

    const wallet = user.wallet;

    // Transactions are sometimes linked via walletId but can have nullable userId,
    // so we query both ways for completeness.
    const txWhere = wallet?.id
      ? { OR: [{ userId }, { walletId: wallet.id }] }
      : { userId };

    // Get paginated user transactions
    const transactions = await prisma.transaction.findMany({
      where: txWhere,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      include: {
        wallet: {
          select: {
            user: {
              select: {
                name: true,
                username: true
              }
            }
          }
        }
      }
    });

    const totalTransactionsCount = await prisma.transaction.count({
      where: txWhere
    });

    // Get transaction statistics
    const stats = await prisma.transaction.aggregate({
      where: { ...txWhere, status: TransactionStatus.SUCCESS },
      _sum: { amount: true },
      _count: { id: true }
    });

    // Get transaction breakdown by type
    const typeBreakdown = await prisma.transaction.groupBy({
      by: ['type'],
      where: { ...txWhere, status: TransactionStatus.SUCCESS },
      _sum: { amount: true },
      _count: { id: true }
    });

    // Get transaction breakdown by status
    const statusBreakdown = await prisma.transaction.groupBy({
      by: ['status'],
      where: txWhere,
      _sum: { amount: true },
      _count: { id: true }
    });

    // Only plain objects can be passed to Client Components from Server Components. Decimal objects are not supported.
    // So we must always convert `.toNumber()`.

    // Approved-only totals (SUCCESS)
    const depositedAgg = await prisma.transaction.aggregate({
      where: {
        userId: userId,
        type: TransactionType.DEPOSIT,
        status: {
          in: [TransactionStatus.SUCCESS]
        }
        // status: TransactionStatus.SUCCESS
      },
      _sum: { amount: true }
    });
    const withdrawnAgg = await prisma.transaction.aggregate({
      where: {
        userId: userId,
        type: TransactionType.WITHDRAWAL,
        status: TransactionStatus.SUCCESS
      },
      _sum: { amount: true }
    });

    const totalDeposited = depositedAgg._sum.amount?.toNumber() || 0;
    const totalWithdrawn = withdrawnAgg._sum.amount?.toNumber() || 0;

    return {
      success: true,
      user: {
        ...user,
        wallet: user.wallet
          ? {
              ...user.wallet,
              balance: user.wallet.balance.toNumber(),
              totalDeposited: totalDeposited || 0,
              totalWithdrawn: totalWithdrawn || 0
            }
          : null
      },
      // Normalize transactions so they are safe for client components,
      // similar to getUserTransactionHistory.
      transactions: transactions.map((transaction) => ({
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
        createdAt: transaction.createdAt,
        updatedAt: transaction.updatedAt
      })),
      stats: {
        totalAmount: stats._sum.amount?.toNumber() || 0,
        totalTransactions: stats._count.id || 0
      },
      transactionsMeta: {
        page,
        limit,
        total: totalTransactionsCount,
        totalPages: Math.ceil(totalTransactionsCount / limit) || 1
      },
      typeBreakdown: typeBreakdown.map((item) => ({
        type: item.type,
        count: item._count.id,
        totalAmount: item._sum.amount?.toNumber() || 0
      })),
      statusBreakdown: statusBreakdown.map((item) => ({
        status: item.status,
        count: item._count.id,
        totalAmount: item._sum.amount?.toNumber() || 0
      }))
    };
  } catch (error) {
    console.error('Get user details error:', error);
    return { success: false, error: 'Failed to fetch user details' };
  }
}

// Deactivate or activate my account
export async function setMyAccountActive(active: boolean) {
  try {
    const session = await auth();
    if (!session?.user?.id) return { success: false, error: 'Unauthorized' };
    const id = session.user.id;
    await prisma.user.update({ where: { id }, data: { isActive: active } });
    return { success: true };
  } catch (e) {
    console.error('setMyAccountActive error:', e);
    return { success: false, error: 'Failed to update account status' };
  }
}

// Delete my own account
export async function deleteMyAccount() {
  try {
    const session = await auth();
    if (!session?.user?.id) return { success: false, error: 'Unauthorized' };
    const id = session.user.id;

    await prisma.$transaction(async (tx) => {
      await tx.disputeLog.deleteMany({
        where: {
          OR: [
            { reportedBy: id },
            { agentId: id },
            { resolvedBy: id },
            { userId: id }
          ]
        }
      });

      const ownedWithdrawals = await tx.withdrawalRequest.findMany({
        where: { userId: id },
        select: { id: true }
      });
      if (ownedWithdrawals.length > 0) {
        const ownedIds = ownedWithdrawals.map((w) => w.id);
        await tx.disputeLog.deleteMany({
          where: { withdrawalId: { in: ownedIds } }
        });
        await tx.withdrawalRequest.deleteMany({
          where: { id: { in: ownedIds } }
        });
      }

      await tx.withdrawalRequest.updateMany({
        where: {
          OR: [{ assignedAgentId: id }, { assignedBy: id }, { resolvedBy: id }]
        },
        data: {
          assignedAgentId: null,
          assignedAt: null,
          assignedBy: null,
          resolvedBy: null,
          agentProfileId: null
        }
      });

      await tx.auditLog.updateMany({
        where: { userId: id },
        data: { userId: null }
      });

      const agentProfile = await tx.agentProfile.findUnique({
        where: { userId: id },
        select: { id: true }
      });
      if (agentProfile) {
        await tx.transaction.updateMany({
          where: { agentId: agentProfile.id },
          data: { agentId: null }
        });
        await tx.withdrawalRequest.updateMany({
          where: { agentProfileId: agentProfile.id },
          data: { agentProfileId: null }
        });
      }

      const wallet = await tx.wallet.findUnique({ where: { userId: id } });
      if (wallet) {
        await tx.transaction.deleteMany({ where: { walletId: wallet.id } });
        await tx.wallet.delete({ where: { id: wallet.id } });
      }
      await tx.transaction.updateMany({
        where: { userId: id },
        data: { userId: null, walletId: null }
      });
      await tx.user.delete({ where: { id } });
    });

    return { success: true };
  } catch (e) {
    console.error('deleteMyAccount error:', e);
    return { success: false, error: 'Failed to delete account' };
  }
}

// Update my profile (name, email, phone, profileImage)
export async function updateMyProfile(formData: FormData) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'Unauthorized' };
    }

    const id = session.user.id;

    const data = {
      name: (formData.get('name') as string) || undefined,
      email: (formData.get('email') as string) || undefined,
      phone: (formData.get('phone') as string) || undefined,
      profileImage: (formData.get('profileImage') as string) || undefined
    } as const;

    // Basic validation using zod, but only for provided fields
    const PartialSchema = z
      .object({
        name: z.string().min(2).optional(),
        email: z.string().email().optional(),
        phone: z.string().optional(),
        profileImage: z.string().url().optional()
      })
      .partial();

    const validated = PartialSchema.parse(data);

    // If trying to update unique fields, ensure not taken by others
    if (validated.email) {
      const existingByEmail = await prisma.user.findFirst({
        where: { email: validated.email, id: { not: id } },
        select: { id: true }
      });
      if (existingByEmail) {
        return { success: false, error: 'Email already in use' };
      }
    }

    const updated = await prisma.user.update({
      where: { id },
      data: validated,
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        phone: true,
        profileImage: true,
        role: true,
        isActive: true
      }
    });

    revalidatePath('/dashboard/settings/profile');
    return { success: true, user: updated };
  } catch (error) {
    console.error('Update my profile error:', error);
    if (error instanceof z.ZodError) {
      return { success: false, error: error.errors[0].message };
    }
    return { success: false, error: 'Failed to update profile' };
  }
}
