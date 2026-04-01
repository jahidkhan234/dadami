import { slotegratorClient } from '@/lib/slotegrator/client';
import { type NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/slotegrator/freespins/bets
 * Get available freespin bets for a game
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const gameUuid = searchParams.get('gameUuid');
    const currency = searchParams.get('currency');

    if (!gameUuid || !currency) {
      return NextResponse.json(
        { error: 'Missing required fields: gameUuid, currency' },
        { status: 400 }
      );
    }

    const bets = await slotegratorClient.getFreespinBets({
      game_uuid: gameUuid,
      currency
    });

    return NextResponse.json(bets);
  } catch (error) {
    console.error('[v0] Error fetching freespin bets:', error);
    return NextResponse.json(
      { error: 'Failed to fetch freespin bets' },
      { status: 500 }
    );
  }
}
