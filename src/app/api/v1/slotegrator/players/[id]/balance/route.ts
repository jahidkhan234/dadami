import { prisma } from '@/lib/db';
import { type NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/players/[id]/balance
 * Get player balance
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const player = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        wallet: {
          select: {
            balance: true,
            currency: true
          }
        }
      }
    });

    if (!player) {
      return NextResponse.json({ error: 'Player not found' }, { status: 404 });
    }

    return NextResponse.json({
      playerId: player.id,
      username: player.username,
      balance: Number.parseFloat(player.wallet?.balance.toString() || '0'),
      currency: player.wallet?.currency || 'BDT'
    });
  } catch (error) {
    console.error('[v0] Error fetching player balance:', error);
    return NextResponse.json(
      { error: 'Failed to fetch balance' },
      { status: 500 }
    );
  }
}
