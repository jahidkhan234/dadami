import { prisma } from '@/lib/db';
import { type NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/sync/games/history
 * Get sync history
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = Number.parseInt(searchParams.get('limit') || '10');

    const history = await prisma.gameSyncLog.findMany({
      take: limit,
      orderBy: { startedAt: 'desc' }
    });

    return NextResponse.json({ history });
  } catch (error) {
    console.error('[v0] Error fetching sync history:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sync history' },
      { status: 500 }
    );
  }
}
