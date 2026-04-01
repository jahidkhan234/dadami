'use server';

import { TurnoverStatus } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { prisma } from '../db';

export type TurnoverAdminRow = {
  id: string;
  userId: string;
  userName: string | null;
  username: string | null;
  requiredAmount: number;
  fulfilledAmount: number;
  remainingAmount: number;
  multiplier: number;
  currency: string;
  status: TurnoverStatus;
  createdAt: string;
  completedAt: string | null;
  cancelledAt: string | null;
  cancelledReason: string | null;
  // Distinct events tracking
  distinctEventsCount: number;
  minDistinctEvents: number;
  eventsRemaining: number;
  deposit: {
    id: string;
    amount: number;
    channel: string | null;
    createdAt: string;
    description: string | null;
  };
};

export async function getTurnoverAdminList(options?: {
  status?: TurnoverStatus | 'ALL';
  userId?: string;
}): Promise<TurnoverAdminRow[]> {
  const where: any = {};

  if (options?.status && options.status !== 'ALL') {
    where.status = options.status;
  }

  if (options?.userId) {
    where.userId = options.userId;
  }

  const requirements = await prisma.turnoverRequirement.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          username: true
        }
      },
      depositTransaction: {
        select: {
          id: true,
          amount: true,
          channel: true,
          createdAt: true,
          description: true
        }
      }
    }
  });

  return requirements.map((req) => {
    const requiredAmount = req.requiredAmount.toNumber();
    const fulfilledAmount = req.fulfilledAmount.toNumber();
    const distinctEventsCount = req.distinctEventsCount ?? 0;
    const minDistinctEvents = req.minDistinctEvents ?? 4;
    const eventsRemaining = Math.max(
      0,
      minDistinctEvents - distinctEventsCount
    );

    return {
      id: req.id,
      userId: req.user.id,
      userName: req.user.name,
      username: req.user.username,
      requiredAmount,
      fulfilledAmount,
      remainingAmount: Math.max(requiredAmount - fulfilledAmount, 0),
      multiplier: req.multiplier,
      currency: req.currency,
      status: req.status,
      createdAt: req.createdAt.toISOString(),
      completedAt: req.completedAt ? req.completedAt.toISOString() : null,
      cancelledAt: req.cancelledAt ? req.cancelledAt.toISOString() : null,
      cancelledReason: req.cancelledReason,
      // Distinct events tracking
      distinctEventsCount,
      minDistinctEvents,
      eventsRemaining,
      deposit: {
        id: req.depositTransaction.id,
        amount: req.depositTransaction.amount.toNumber(),
        channel: req.depositTransaction.channel ?? null,
        createdAt: req.depositTransaction.createdAt.toISOString(),
        description: req.depositTransaction.description ?? null
      }
    };
  });
}

const UpdateTurnoverSchema = z.object({
  id: z.string().min(1, 'Turnover ID is required'),
  requiredAmount: z
    .union([
      z.coerce.number().min(0, 'Required amount must be at least 0'),
      z.literal('').transform(() => undefined)
    ])
    .optional(),
  multiplier: z
    .union([
      z.coerce.number().min(0, 'Multiplier must be at least 0'),
      z.literal('').transform(() => undefined)
    ])
    .optional(),
  status: z.nativeEnum(TurnoverStatus).optional()
});

export async function updateTurnoverRequirementAction(formData: FormData) {
  try {
    const raw = Object.fromEntries(formData.entries());

    const parsed = UpdateTurnoverSchema.parse({
      id: raw.id,
      requiredAmount: raw.requiredAmount,
      multiplier: raw.multiplier,
      status: raw.status
    });

    const data: {
      requiredAmount?: Decimal;
      multiplier?: number;
      status?: TurnoverStatus;
    } = {};

    if (typeof parsed.requiredAmount === 'number') {
      data.requiredAmount = new Decimal(parsed.requiredAmount);
    }

    if (typeof parsed.multiplier === 'number') {
      data.multiplier = parsed.multiplier;
    }

    if (parsed.status) {
      data.status = parsed.status;
      if (parsed.status === TurnoverStatus.COMPLETED) {
        (data as any).completedAt = new Date();
      }
      if (parsed.status === TurnoverStatus.CANCELLED) {
        (data as any).cancelledAt = new Date();
      }
    }

    await prisma.turnoverRequirement.update({
      where: { id: parsed.id },
      data
    });

    revalidatePath('/dashboard/turnover');

    return {
      success: true as const,
      message: 'Turnover updated successfully'
    };
  } catch (error) {
    console.error('updateTurnoverRequirementAction error:', error);
    if (error instanceof z.ZodError) {
      return {
        success: false as const,
        message: error.errors[0]?.message ?? 'Validation failed'
      };
    }
    return {
      success: false as const,
      message:
        error instanceof Error ? error.message : 'Failed to update turnover'
    };
  }
}

const SimpleIdSchema = z.object({
  id: z.string().min(1, 'Turnover ID is required')
});

const CancelTurnoverSchema = SimpleIdSchema.extend({
  reason: z
    .union([z.string().min(1, 'Reason is required'), z.literal('')])
    .optional()
});

export async function completeTurnoverRequirementAction(formData: FormData) {
  try {
    const raw = Object.fromEntries(formData.entries());
    const { id } = SimpleIdSchema.parse({ id: raw.id });

    await prisma.turnoverRequirement.update({
      where: { id },
      data: {
        status: TurnoverStatus.COMPLETED,
        completedAt: new Date()
      }
    });

    revalidatePath('/dashboard/turnover');

    return {
      success: true as const,
      message: 'Turnover marked as completed'
    };
  } catch (error) {
    console.error('completeTurnoverRequirementAction error:', error);
    if (error instanceof z.ZodError) {
      return {
        success: false as const,
        message: error.errors[0]?.message ?? 'Validation failed'
      };
    }
    return {
      success: false as const,
      message:
        error instanceof Error ? error.message : 'Failed to complete turnover'
    };
  }
}

export async function cancelTurnoverRequirementAction(formData: FormData) {
  try {
    const raw = Object.fromEntries(formData.entries());
    const parsed = CancelTurnoverSchema.parse({
      id: raw.id,
      reason: raw.reason
    });

    await prisma.turnoverRequirement.update({
      where: { id: parsed.id },
      data: {
        status: TurnoverStatus.CANCELLED,
        cancelledAt: new Date(),
        cancelledReason: parsed.reason || null
      }
    });

    revalidatePath('/dashboard/turnover');

    return {
      success: true as const,
      message: 'Turnover cancelled'
    };
  } catch (error) {
    console.error('cancelTurnoverRequirementAction error:', error);
    if (error instanceof z.ZodError) {
      return {
        success: false as const,
        message: error.errors[0]?.message ?? 'Validation failed'
      };
    }
    return {
      success: false as const,
      message:
        error instanceof Error ? error.message : 'Failed to cancel turnover'
    };
  }
}

// Get all users with their turnovers
export type UserWithTurnovers = {
  userId: string;
  userName: string | null;
  username: string | null;
  email: string | null;
  phone: string | null;
  pendingTurnovers: TurnoverAdminRow[];
  completedTurnovers: TurnoverAdminRow[];
  cancelledTurnovers: TurnoverAdminRow[];
  totalPendingAmount: number;
  totalCompletedAmount: number;
  totalPendingCount: number;
  totalCompletedCount: number;
  totalCancelledCount: number;
};

export async function getAllUsersWithTurnovers(): Promise<UserWithTurnovers[]> {
  // Get all users who have turnover requirements
  const usersWithTurnovers = await prisma.user.findMany({
    where: {
      turnoverRequirements: {
        some: {}
      }
    },
    select: {
      id: true,
      name: true,
      username: true,
      email: true,
      phone: true,
      turnoverRequirements: {
        include: {
          depositTransaction: {
            select: {
              id: true,
              amount: true,
              channel: true,
              createdAt: true,
              description: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      }
    },
    orderBy: {
      name: 'asc'
    }
  });

  // Convert to UserWithTurnovers format
  const result: UserWithTurnovers[] = usersWithTurnovers.map((user) => {
    const turnovers: TurnoverAdminRow[] = user.turnoverRequirements.map(
      (req) => {
        const requiredAmount = req.requiredAmount.toNumber();
        const fulfilledAmount = req.fulfilledAmount.toNumber();

        return {
          id: req.id,
          userId: user.id,
          userName: user.name,
          username: user.username,
          requiredAmount,
          fulfilledAmount,
          remainingAmount: Math.max(requiredAmount - fulfilledAmount, 0),
          multiplier: req.multiplier,
          currency: req.currency,
          status: req.status,
          createdAt: req.createdAt.toISOString(),
          completedAt: req.completedAt ? req.completedAt.toISOString() : null,
          cancelledAt: req.cancelledAt ? req.cancelledAt.toISOString() : null,
          cancelledReason: req.cancelledReason,
          deposit: {
            id: req.depositTransaction.id,
            amount: req.depositTransaction.amount.toNumber(),
            channel: req.depositTransaction.channel ?? null,
            createdAt: req.depositTransaction.createdAt.toISOString(),
            description: req.depositTransaction.description ?? null
          }
        };
      }
    );

    const pendingTurnovers = turnovers.filter(
      (t) => t.status === TurnoverStatus.PENDING
    );
    const completedTurnovers = turnovers.filter(
      (t) => t.status === TurnoverStatus.COMPLETED
    );
    const cancelledTurnovers = turnovers.filter(
      (t) => t.status === TurnoverStatus.CANCELLED
    );

    const totalPendingAmount = pendingTurnovers.reduce(
      (sum, t) => sum + t.remainingAmount,
      0
    );
    const totalCompletedAmount = completedTurnovers.reduce(
      (sum, t) => sum + t.requiredAmount,
      0
    );

    return {
      userId: user.id,
      userName: user.name,
      username: user.username,
      email: user.email,
      phone: user.phone,
      pendingTurnovers,
      completedTurnovers,
      cancelledTurnovers,
      totalPendingAmount,
      totalCompletedAmount,
      totalPendingCount: pendingTurnovers.length,
      totalCompletedCount: completedTurnovers.length,
      totalCancelledCount: cancelledTurnovers.length
    };
  });

  return result;
}

export async function getUserTurnovers(
  userId: string
): Promise<UserWithTurnovers | null> {
  const usersWithTurnovers = await getAllUsersWithTurnovers();
  return usersWithTurnovers.find((u) => u.userId === userId) ?? null;
}
