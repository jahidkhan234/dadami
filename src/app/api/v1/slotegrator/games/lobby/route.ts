import { prisma } from '@/lib/db';
import { slotegratorClient } from '@/lib/slotegrator/client';
import { type NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/slotegrator/games/lobby
 * Get lobby tables for a game
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const gameUuid = searchParams.get('gameUuid');
    const currency = searchParams.get('currency');
    const technology = searchParams.get('technology');

    // Validate required fields
    if (!gameUuid || !currency) {
      return NextResponse.json(
        { error: 'Missing required fields: gameUuid, currency' },
        { status: 400 }
      );
    }

    // Get game from database
    const game = await prisma.game.findUnique({
      where: { uuid: gameUuid }
    });

    if (!game) {
      return NextResponse.json({ error: 'Game not found' }, { status: 404 });
    }

    if (!game.hasLobby) {
      return NextResponse.json(
        { error: 'Game does not have lobby' },
        { status: 400 }
      );
    }

    // Call Slotegrator API to get lobby
    const params: any = {
      game_uuid: gameUuid,
      currency
    };

    if (technology) {
      params.technology = technology;
    }

    const response = await slotegratorClient.getGameLobby(params);

    return NextResponse.json(response);
  } catch (error) {
    console.error('[v0] Error fetching lobby:', error);
    return NextResponse.json(
      { error: 'Failed to fetch lobby' },
      { status: 500 }
    );
  }
}
