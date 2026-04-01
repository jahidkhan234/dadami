import { prisma } from '@/lib/db';
import { type NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/transactions
 * Get transaction history with filters
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const playerId = searchParams.get('playerId');
    const action = searchParams.get('action');
    const sessionId = searchParams.get('sessionId');
    const page = Number.parseInt(searchParams.get('page') || '1');
    const limit = Number.parseInt(searchParams.get('limit') || '50');

    const where: any = {};

    if (playerId) {
      const player = await prisma.user.findUnique({
        where: { id: playerId }
      });
      if (player) {
        where.userId = player.id;
      }
    }

    if (action) {
      where.action = action;
    }

    if (sessionId) {
      where.sessionId = sessionId;
    }

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        take: limit,
        skip: (page - 1) * limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              username: true
            }
          }
        }
      }),
      prisma.transaction.count({ where })
    ]);

    return NextResponse.json({
      transactions,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('[v0] Error fetching transactions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch transactions' },
      { status: 500 }
    );
  }
}
