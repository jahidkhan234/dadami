import { prisma } from '@/lib/db';
import { slotegratorClient } from '@/lib/slotegrator/client';
import { type NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/slotegrator/games/init-demo
 * Initialize a demo game session (no player required)
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { gameUuid, device = 'desktop', returnUrl, language } = body;

    // Validate required fields
    if (!gameUuid) {
      return NextResponse.json(
        { error: 'Missing required field: gameUuid' },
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

    if (!game.isActive) {
      return NextResponse.json(
        { error: 'Game is not active' },
        { status: 400 }
      );
    }

    // Call Slotegrator API to initialize demo game
    const initParams: any = {
      game_uuid: gameUuid,
      device
    };

    if (returnUrl) {
      initParams.return_url = returnUrl;
    }

    if (language) {
      initParams.language = language;
    }

    const response = await slotegratorClient.initDemoGame(initParams);

    return NextResponse.json({
      url: response.url
    });
  } catch (error) {
    console.error('[v0] Error initializing demo game:', error);
    return NextResponse.json(
      { error: 'Failed to initialize demo game' },
      { status: 500 }
    );
  }
}
