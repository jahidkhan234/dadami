'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { prisma } from '@/lib/db';

const GAME_SESSIONS_REVALIDATE_PATH = '/dashboard/games/sessions';

const sessionIdentifierSchema = z.object({
  id: z.string().min(1)
});

export async function terminateGameSessionAction(input: { id: string }) {
  try {
    const { id } = sessionIdentifierSchema.parse(input);

    const session = await prisma.gameSession.findUnique({
      where: { id },
      select: {
        status: true,
        completedAt: true
      }
    });

    if (!session) {
      return { success: false, error: 'Session not found' } as const;
    }

    if (session.status?.toLowerCase() !== 'active') {
      return {
        success: false,
        error: 'Only active sessions can be terminated'
      } as const;
    }

    await prisma.gameSession.update({
      where: { id },
      data: {
        status: 'terminated',
        completedAt: new Date()
      }
    });

    revalidatePath(GAME_SESSIONS_REVALIDATE_PATH);
    return { success: true } as const;
  } catch (error) {
    console.error('terminateGameSessionAction error:', error);
    if (error instanceof z.ZodError) {
      return { success: false, error: 'Invalid session identifier' } as const;
    }
    return { success: false, error: 'Failed to terminate session' } as const;
  }
}

export async function archiveGameSessionAction(input: { id: string }) {
  try {
    const { id } = sessionIdentifierSchema.parse(input);

    const session = await prisma.gameSession.findUnique({
      where: { id },
      select: {
        status: true
      }
    });

    if (!session) {
      return { success: false, error: 'Session not found' } as const;
    }

    if (session.status?.toLowerCase() === 'active') {
      return {
        success: false,
        error: 'Active sessions must be terminated before archiving'
      } as const;
    }

    await prisma.gameSession.update({
      where: { id },
      data: {
        status: 'archived'
      }
    });

    revalidatePath(GAME_SESSIONS_REVALIDATE_PATH);
    return { success: true } as const;
  } catch (error) {
    console.error('archiveGameSessionAction error:', error);
    if (error instanceof z.ZodError) {
      return { success: false, error: 'Invalid session identifier' } as const;
    }
    return { success: false, error: 'Failed to archive session' } as const;
  }
}
