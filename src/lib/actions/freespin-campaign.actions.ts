'use server';

import { randomUUID } from 'crypto';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { prisma } from '@/lib/db';

const FREESPIN_REVALIDATE_PATH = '/dashboard/games/freespins';

const createFreespinCampaignSchema = z.object({
  userId: z.string().min(1, 'Player is required'),
  gameUuid: z.string().min(1, 'Game is required'),
  title: z.string().min(1, 'Title is required').max(120),
  spins: z
    .number({ invalid_type_error: 'Spins must be a number' })
    .min(1, 'Spins must be at least 1')
    .max(5000, 'Spins cannot exceed 5000'),
  validUntil: z.string().min(1, 'Valid until is required'),
  terms: z
    .string()
    .max(5000, 'Terms cannot exceed 5000 characters')
    .optional()
    .transform((value) => value?.trim() || null),
  templateKey: z
    .string()
    .optional()
    .transform((value) => value?.trim() || null)
});

type CreateFreespinCampaignInput = z.infer<typeof createFreespinCampaignSchema>;

const cancelFreespinCampaignSchema = z.object({
  id: z.string().min(1)
});

const deleteFreespinCampaignSchema = z.object({
  id: z.string().min(1)
});

export async function createFreespinCampaignAction(
  input: CreateFreespinCampaignInput
) {
  try {
    const payload = createFreespinCampaignSchema.parse(input);

    const [user, game] = await Promise.all([
      prisma.user.findUnique({
        where: { id: payload.userId },
        select: {
          id: true,
          name: true,
          username: true,
          email: true,
          currency: true
        }
      }),
      prisma.game.findUnique({
        where: { uuid: payload.gameUuid },
        select: { uuid: true, name: true }
      })
    ]);

    if (!user) {
      return {
        success: false,
        error: 'Selected player was not found'
      } as const;
    }

    if (!game) {
      return { success: false, error: 'Selected game was not found' } as const;
    }

    const validUntilDate = new Date(payload.validUntil);
    if (Number.isNaN(validUntilDate.getTime())) {
      return {
        success: false,
        error: 'Please provide a valid end date and time'
      } as const;
    }

    const now = new Date();
    if (validUntilDate <= now) {
      return {
        success: false,
        error: 'End date must be in the future'
      } as const;
    }

    const playerDisplayName =
      user.name?.trim() ||
      user.username?.trim() ||
      user.email ||
      'Unknown player';

    const freespinId = `FSC-${randomUUID().slice(0, 8).toUpperCase()}`;

    await prisma.freespinCampaign.create({
      data: {
        freespinId,
        userId: user.id,
        playerName: playerDisplayName,
        currency: user.currency ?? 'BDT',
        gameUuid: game.uuid,
        title: payload.title,
        terms: payload.terms,
        templateKey: payload.templateKey ?? null,
        quantity: payload.spins,
        quantityLeft: payload.spins,
        validFrom: now,
        validUntil: validUntilDate,
        status: 'active',
        isCanceled: false,
        totalWin: 0
      }
    });

    revalidatePath(FREESPIN_REVALIDATE_PATH);

    return { success: true } as const;
  } catch (error) {
    console.error('createFreespinCampaignAction error:', error);
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: error.errors[0]?.message ?? 'Invalid campaign data'
      } as const;
    }
    return {
      success: false,
      error: 'Unable to create freespin campaign'
    } as const;
  }
}

export async function cancelFreespinCampaignAction(input: { id: string }) {
  try {
    const { id } = cancelFreespinCampaignSchema.parse(input);

    const campaign = await prisma.freespinCampaign.findUnique({
      where: { id },
      select: { status: true, isCanceled: true }
    });

    if (!campaign) {
      return { success: false, error: 'Campaign not found' } as const;
    }

    const currentStatus = campaign.status?.toLowerCase() ?? '';
    if (!['active', 'running', 'processing'].includes(currentStatus)) {
      return {
        success: false,
        error: 'Only active campaigns can be cancelled'
      } as const;
    }

    await prisma.freespinCampaign.update({
      where: { id },
      data: {
        status: 'cancelled',
        isCanceled: true
      }
    });

    revalidatePath(FREESPIN_REVALIDATE_PATH);

    return { success: true } as const;
  } catch (error) {
    console.error('cancelFreespinCampaignAction error:', error);
    if (error instanceof z.ZodError) {
      return { success: false, error: 'Invalid campaign id' } as const;
    }
    return { success: false, error: 'Failed to cancel campaign' } as const;
  }
}

export async function deleteFreespinCampaignAction(input: { id: string }) {
  try {
    const { id } = deleteFreespinCampaignSchema.parse(input);

    await prisma.freespinCampaign.delete({
      where: { id }
    });

    revalidatePath(FREESPIN_REVALIDATE_PATH);

    return { success: true } as const;
  } catch (error) {
    console.error('deleteFreespinCampaignAction error:', error);
    if (error instanceof z.ZodError) {
      return { success: false, error: 'Invalid campaign id' } as const;
    }
    return { success: false, error: 'Failed to delete campaign' } as const;
  }
}
