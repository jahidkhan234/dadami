/* eslint-disable @typescript-eslint/no-explicit-any */
import { prisma } from '@/lib/db';
import { slotegratorClient } from '@/lib/slotegrator/client';
import { Currency } from '@prisma/client';
import crypto from 'crypto';
import { type NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/slotegrator/games/init
 * Initialize a game session
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      gameUuid,
      playerId,
      currency,
      device = 'desktop',
      returnUrl,
      language,
      lobbyData
    } = body;

    // Validate required fields
    if (!gameUuid || !playerId || !currency) {
      return NextResponse.json(
        { error: 'Missing required fields: gameUuid, playerId, currency' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: playerId }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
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

    // Generate unique session ID
    const sessionId = crypto.randomUUID();
    const currencyEnum = currency as Currency;

    // Create game session in database
    await prisma.gameSession.create({
      data: {
        sessionId,
        userId: user.id,
        gameUuid,
        currency: currencyEnum,
        status: 'active',
        expiresAt: new Date(Date.now() + 15 * 60 * 1000) // 15 minutes
      }
    });

    // Call Slotegrator API to initialize game
    const initParams: any = {
      game_uuid: gameUuid,
      player_id: playerId,
      player_name: user.username,
      currency: currencyEnum,
      session_id: sessionId,
      device
    };

    if (returnUrl) {
      initParams.return_url = returnUrl;
    }

    if (language) {
      initParams.language = language;
    }

    if (user.email) {
      initParams.email = user.email;
    }

    if (lobbyData) {
      initParams.lobby_data = lobbyData;
    }

    const response = await slotegratorClient.initGame(initParams);
    console.log('response-->', response);
    return NextResponse.json({
      url: response.url,
      sessionId
    });
  } catch (error) {
    console.error('Error initializing game:', error);
    return NextResponse.json(
      { error: 'Failed to initialize game' },
      { status: 500 }
    );
  }
}
