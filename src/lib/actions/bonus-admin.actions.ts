'use server';

import {
  BonusStatus,
  BonusSystemType,
  BonusTargetWallet,
  BonusType,
  Currency,
  UserRole
} from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { auth } from 'auth';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '../db';

const CreateBonusSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  systemType: z.nativeEnum(BonusSystemType).default(BonusSystemType.GENERIC),
  amount: z.coerce
    .number()
    .positive('Amount must be greater than 0')
    .max(9999999999, 'Amount is too large'),
  percentage: z
    .union([
      z.coerce.number().min(0, 'Percentage must be at least 0'),
      z.literal('').transform(() => undefined),
      z.undefined()
    ])
    .optional(),
  targetWallet: z.nativeEnum(BonusTargetWallet),
  requiresTurnover: z
    .string()
    .transform((v) => v === 'true')
    .optional(),
  turnoverMultiplier: z
    .union([
      z.coerce
        .number()
        .min(0, 'Turnover multiplier must be at least 0')
        .max(999.99, 'Turnover multiplier cannot exceed 999.99'),
      z.literal('').transform(() => undefined),
      z.undefined()
    ])
    .optional(),
  expiresAt: z
    .string()
    .optional()
    .transform((value) => (value ? new Date(value) : undefined))
});

export async function createBonusAction(formData: FormData) {
  try {
    const raw = Object.fromEntries(formData.entries());

    const parsed = CreateBonusSchema.parse({
      title: raw.title,
      systemType: raw.systemType,
      amount: raw.amount,
      percentage: raw.percentage,
      targetWallet: raw.targetWallet,
      requiresTurnover: raw.requiresTurnover,
      turnoverMultiplier: raw.turnoverMultiplier,
      expiresAt: raw.expiresAt
    });

    const { title, systemType, amount, percentage, targetWallet, expiresAt } =
      parsed;

    const requiresTurnover =
      targetWallet === BonusTargetWallet.MAIN
        ? !!parsed.requiresTurnover
        : false;

    const turnoverMultiplier =
      targetWallet === BonusTargetWallet.MAIN && requiresTurnover
        ? (parsed.turnoverMultiplier ?? 0)
        : undefined;

    await prisma.bonusConfig.create({
      data: {
        systemType,
        title,
        amount: new Decimal(amount),
        percentage:
          typeof percentage === 'number' ? new Decimal(percentage) : null,
        targetWallet,
        expiresAt: expiresAt ?? null,
        requiresTurnover,
        turnoverMultiplier:
          turnoverMultiplier !== undefined
            ? new Decimal(turnoverMultiplier)
            : null,
        isActive: true
      }
    });

    revalidatePath('/dashboard/bonuses');
    revalidatePath('/menu/bonuses');

    return {
      success: true,
      message: 'Bonus created successfully'
    };
  } catch (error) {
    console.error('createBonusAction error:', error);
    if (error instanceof z.ZodError) {
      return {
        success: false,
        message: error.errors[0]?.message ?? 'Validation failed'
      };
    }
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to create bonus'
    };
  }
}

type BonusTransferSettings = {
  enabled: boolean;
  multiplier: number;
};

const BONUS_TRANSFER_ENABLED_KEY = 'bonus_transfer_turnover_enabled';
const BONUS_TRANSFER_MULTIPLIER_KEY = 'bonus_transfer_turnover_multiplier';

export async function getBonusTransferSettings(): Promise<BonusTransferSettings> {
  const [enabledConfig, multiplierConfig] = await Promise.all([
    prisma.systemConfig.findUnique({
      where: { key: BONUS_TRANSFER_ENABLED_KEY }
    }),
    prisma.systemConfig.findUnique({
      where: { key: BONUS_TRANSFER_MULTIPLIER_KEY }
    })
  ]);

  const enabled =
    enabledConfig?.value === 'true' || enabledConfig?.value === '1' || false;

  const multiplierRaw = multiplierConfig?.value ?? '0';
  const parsedMultiplier = Number.parseFloat(multiplierRaw);
  const multiplier =
    Number.isFinite(parsedMultiplier) && parsedMultiplier >= 0
      ? parsedMultiplier
      : 0;

  return {
    enabled,
    multiplier
  };
}

const BonusTransferSettingsSchema = z.object({
  enabled: z
    .string()
    .transform((v) => v === 'true')
    .optional(),
  multiplier: z
    .union([
      z.coerce.number().min(0, 'Multiplier must be at least 0'),
      z.literal('').transform(() => 0)
    ])
    .optional()
});

export async function updateBonusTransferSettings(formData: FormData) {
  try {
    const raw = Object.fromEntries(formData.entries());
    const parsed = BonusTransferSettingsSchema.parse({
      enabled: raw.enabled,
      multiplier: raw.multiplier
    });

    const enabled = parsed.enabled ?? false;
    const multiplier = parsed.multiplier ?? 0;

    await prisma.$transaction(async (tx) => {
      await tx.systemConfig.upsert({
        where: { key: BONUS_TRANSFER_ENABLED_KEY },
        update: { value: enabled ? 'true' : 'false' },
        create: {
          key: BONUS_TRANSFER_ENABLED_KEY,
          value: enabled ? 'true' : 'false'
        }
      });

      await tx.systemConfig.upsert({
        where: { key: BONUS_TRANSFER_MULTIPLIER_KEY },
        update: { value: multiplier.toString() },
        create: {
          key: BONUS_TRANSFER_MULTIPLIER_KEY,
          value: multiplier.toString()
        }
      });
    });

    revalidatePath('/dashboard/bonuses');

    return {
      success: true,
      message: 'Bonus transfer settings updated'
    };
  } catch (error) {
    console.error('updateBonusTransferSettings error:', error);
    if (error instanceof z.ZodError) {
      return {
        success: false,
        message: error.errors[0]?.message ?? 'Validation failed'
      };
    }
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : 'Failed to update bonus transfer settings'
    };
  }
}

export async function getBonusConfigs(params?: {
  search?: string;
  systemType?: string;
  targetWallet?: string;
  requiresTurnover?: string;
  isActive?: string;
}) {
  const where: any = {};

  // Build dynamic filters
  if (params?.search) {
    where.title = { contains: params.search, mode: 'insensitive' };
  }

  if (params?.systemType) {
    where.systemType = params.systemType;
  }

  if (params?.targetWallet) {
    where.targetWallet = params.targetWallet;
  }

  if (params?.requiresTurnover !== undefined) {
    where.requiresTurnover = params.requiresTurnover === 'true';
  }

  if (params?.isActive !== undefined) {
    where.isActive = params.isActive === 'true';
  }

  const configs = await prisma.bonusConfig.findMany({
    where,
    orderBy: { createdAt: 'desc' }
  });

  return configs.map((config) => ({
    id: config.id,
    title: config.title,
    systemType: config.systemType,
    targetWallet: config.targetWallet,
    amount: config.amount.toNumber(),
    percentage: config.percentage ? config.percentage.toNumber() : null,
    requiresTurnover: config.requiresTurnover,
    turnoverMultiplier: config.turnoverMultiplier
      ? config.turnoverMultiplier.toNumber()
      : null,
    expiresAt: config.expiresAt ? config.expiresAt.toISOString() : null,
    isActive: config.isActive,
    createdAt: config.createdAt.toISOString(),
    updatedAt: config.updatedAt.toISOString()
  }));
}

// Admin bonus management functions (similar to transaction management)
export async function getBonuses(params?: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  systemType?: string;
  type?: string | string[];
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
    const limit = Math.min(params?.limit || 20, 100);
    const skip = (page - 1) * limit;

    const where: any = {};

    // Build dynamic filters
    if (params?.search) {
      where.OR = [
        { title: { contains: params.search, mode: 'insensitive' } },
        { id: { contains: params.search, mode: 'insensitive' } },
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

    if (params?.status) {
      where.status = params.status;
    }

    if (params?.systemType) {
      where.systemType = params.systemType;
    }

    // Handle type filter - can be string or array
    if (params?.type) {
      if (Array.isArray(params.type)) {
        // If it's an array, only use it if it has values
        if (params.type.length > 0) {
          where.type = { in: params.type };
        }
      } else if (typeof params.type === 'string' && params.type.trim() !== '') {
        where.type = params.type;
      }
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

    const [bonuses, total, stats] = await Promise.all([
      prisma.bonus.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              username: true,
              email: true
            }
          },
          transaction: {
            select: {
              id: true,
              trxId: true,
              amount: true
            }
          }
        },
        skip,
        take: limit,
        orderBy
      }),
      prisma.bonus.count({ where }),
      prisma.bonus.aggregate({
        where,
        _sum: { amount: true },
        _avg: { amount: true },
        _count: { id: true }
      })
    ]);

    // Get status breakdown
    const statusBreakdown = await prisma.bonus.groupBy({
      by: ['status'],
      where: { ...where },
      _count: { status: true },
      _sum: { amount: true }
    });

    return {
      bonuses: bonuses.map((bonus) => ({
        ...bonus,
        amount: bonus.amount.toNumber(),
        percentage: bonus.percentage?.toNumber() ?? null,
        turnoverMultiplier: bonus.turnoverMultiplier?.toNumber() ?? null,
        createdAt: bonus.createdAt.toISOString(),
        updatedAt: bonus.updatedAt.toISOString(),
        expiresAt: bonus.expiresAt?.toISOString() ?? null,
        claimedAt: bonus.claimedAt?.toISOString() ?? null,
        cancelledAt: bonus.cancelledAt?.toISOString() ?? null,
        approvedAt: bonus.approvedAt?.toISOString() ?? null,
        transaction: bonus.transaction
          ? {
              ...bonus.transaction,
              amount: bonus.transaction.amount.toNumber()
            }
          : null
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      stats: {
        totalAmount: stats._sum.amount?.toNumber() || 0,
        averageAmount: stats._avg.amount?.toNumber() || 0,
        totalCount: stats._count.id || 0
      },
      statusBreakdown: statusBreakdown.map((item) => ({
        status: item.status,
        count: item._count.status,
        amount: item._sum.amount?.toNumber() || 0
      }))
    };
  } catch (error) {
    console.error('Get bonuses error:', error);
    throw new Error('Failed to fetch bonuses');
  }
}

// Get bonus by ID with full details
export async function getBonusById(id: string) {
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

    const bonus = await prisma.bonus.findUnique({
      where: { id },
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
        transaction: {
          select: {
            id: true,
            trxId: true,
            amount: true,
            type: true,
            status: true
          }
        }
      }
    });

    if (!bonus) {
      return { success: false, error: 'Bonus not found' };
    }

    return {
      success: true,
      bonus: {
        ...bonus,
        amount: bonus.amount.toNumber(),
        percentage: bonus.percentage?.toNumber() ?? null,
        turnoverMultiplier: bonus.turnoverMultiplier?.toNumber() ?? null,
        createdAt: bonus.createdAt.toISOString(),
        updatedAt: bonus.updatedAt.toISOString(),
        expiresAt: bonus.expiresAt?.toISOString() ?? null,
        claimedAt: bonus.claimedAt?.toISOString() ?? null,
        cancelledAt: bonus.cancelledAt?.toISOString() ?? null,
        approvedAt: bonus.approvedAt?.toISOString() ?? null,
        transaction: bonus.transaction
          ? {
              ...bonus.transaction,
              amount: bonus.transaction.amount.toNumber()
            }
          : null
      }
    };
  } catch (error) {
    console.error('Get bonus by ID error:', error);
    return { success: false, error: 'Failed to fetch bonus' };
  }
}

// Update bonus status (approve/reject/cancel)
export async function updateBonusStatus(formData: FormData) {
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

    const bonusId = formData.get('bonusId') as string;
    const status = formData.get('status') as string;
    const notes = formData.get('notes') as string | null;

    if (!bonusId || !status) {
      throw new Error('Missing required fields');
    }

    const existingBonus = await prisma.bonus.findUnique({
      where: { id: bonusId }
    });

    if (!existingBonus) {
      throw new Error('Bonus not found');
    }

    const updateData: any = {
      status: status as any
    };

    if (status === 'APPROVED') {
      updateData.approvedAt = new Date();
      updateData.approvedBy = session.user.id;
    } else if (status === 'REJECTED' || status === 'CANCELLED') {
      updateData.cancelledAt = new Date();
    }

    if (notes) {
      updateData.notes = notes;
    }

    const updatedBonus = await prisma.bonus.update({
      where: { id: bonusId },
      data: updateData,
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
    });

    revalidatePath('/dashboard/bonuses');
    revalidatePath(`/dashboard/bonuses/${bonusId}`);

    return {
      success: true,
      bonus: {
        ...updatedBonus,
        amount: updatedBonus.amount.toNumber()
      }
    };
  } catch (error) {
    console.error('Update bonus status error:', error);
    if (error instanceof z.ZodError) {
      return { success: false, error: error.errors[0].message };
    }
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Failed to update bonus status'
    };
  }
}

// Create manual bonus for a user
export async function createManualBonus(formData: FormData) {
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

    const userId = formData.get('userId') as string;
    const title = formData.get('title') as string;
    const amount = parseFloat(formData.get('amount') as string);
    const targetWallet = formData.get('targetWallet') as string;
    const expiresAt = formData.get('expiresAt')
      ? new Date(formData.get('expiresAt') as string)
      : null;
    const notes = formData.get('notes') as string | null;

    if (!userId || !title || !amount || !targetWallet) {
      throw new Error('Missing required fields');
    }

    // Verify user exists
    const targetUser = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!targetUser) {
      throw new Error('User not found');
    }

    const bonus = await prisma.bonus.create({
      data: {
        userId,
        type: BonusType.MANUAL,
        systemType: BonusSystemType.GENERIC,
        title,
        amount: new Decimal(amount),
        currency: targetUser.currency || Currency.BDT,
        status: BonusStatus.APPROVED,
        targetWallet: targetWallet as BonusTargetWallet,
        expiresAt,
        notes,
        approvedBy: session.user.id,
        approvedAt: new Date()
      },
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
    });

    revalidatePath('/dashboard/bonuses');

    return {
      success: true,
      bonus: {
        ...bonus,
        amount: bonus.amount.toNumber()
      }
    };
  } catch (error) {
    console.error('Create manual bonus error:', error);
    if (error instanceof z.ZodError) {
      return { success: false, error: error.errors[0].message };
    }
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create bonus'
    };
  }
}
