import { prisma } from '@/lib/db';
import { slotegratorClient } from '@/lib/slotegrator/client';
import { type NextRequest, NextResponse } from 'next/server';

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;

/**
 * POST /api/slotegrator/self-validate
 * Proxies Slotegrator self-validation; requires a recent active session
 */
export async function POST(_req: NextRequest) {
  try {
    const now = Date.now();

    // Find an active game session (opened within last 15 minutes)
    const recentSession = await prisma.gameSession.findFirst({
      where: {
        status: 'active',
        createdAt: {
          gte: new Date(now - FIFTEEN_MINUTES_MS)
        }
      },
      orderBy: { createdAt: 'desc' },
      select: {
        sessionId: true,
        userId: true,
        gameUuid: true,
        currency: true,
        createdAt: true
      }
    });

    if (!recentSession) {
      return NextResponse.json(
        {
          success: false,
          log: [
            'No recent active game session found.',
            'Launch a game (within the last 15 minutes) and keep it open, then retry.'
          ]
        },
        { status: 400 }
      );
    }

    const response = await slotegratorClient.selfValidate();
    const log = Array.isArray(response.log) ? response.log : [];
    console.log('response', response);
    return NextResponse.json({
      success: Boolean(response.success),
      log
    });
  } catch (error) {
    console.error('[self-validate] Proxy failed', error);
    return NextResponse.json(
      {
        success: false,
        log: [
          'Self-validation request failed.',
          'Check server logs for details.',
          String(error)
        ]
      },
      { status: 500 }
    );
  }
}
