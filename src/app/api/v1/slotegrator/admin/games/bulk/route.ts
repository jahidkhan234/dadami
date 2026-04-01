import { prisma } from '@/lib/db';
import { type NextRequest, NextResponse } from 'next/server';

// POST bulk update games
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { gameUuids, updates } = body;

    if (!gameUuids || !Array.isArray(gameUuids) || gameUuids.length === 0) {
      return NextResponse.json(
        { error: 'gameUuids array is required' },
        { status: 400 }
      );
    }

    // Bulk update games
    const result = await prisma.game.updateMany({
      where: {
        uuid: { in: gameUuids }
      },
      data: updates
    });

    return NextResponse.json({
      success: true,
      updated: result.count
    });
  } catch (error) {
    console.error('[v0] Error bulk updating games:', error);
    return NextResponse.json(
      { error: 'Failed to bulk update games' },
      { status: 500 }
    );
  }
}
