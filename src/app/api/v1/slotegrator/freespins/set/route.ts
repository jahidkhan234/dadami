import { prisma } from '@/lib/db';
import { slotegratorClient } from '@/lib/slotegrator/client';
import { type NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/slotegrator/freespins/set
 * Create a freespin campaign
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      playerId,
      gameUuid,
      currency,
      quantity,
      validFrom,
      validUntil,
      freespinId,
      betId,
      totalBetId,
      denomination
    } = body;

    // Validate required fields
    if (
      !playerId ||
      !gameUuid ||
      !currency ||
      !quantity ||
      !validFrom ||
      !validUntil ||
      !freespinId
    ) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: playerId }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Call Slotegrator API
    const params: any = {
      player_id: playerId,
      player_name: user.username,
      currency,
      quantity,
      valid_from: validFrom,
      valid_until: validUntil,
      freespin_id: freespinId,
      game_uuid: gameUuid
    };

    if (betId !== undefined) params.bet_id = betId;
    if (totalBetId !== undefined) params.total_bet_id = totalBetId;
    if (denomination !== undefined) params.denomination = denomination;

    await slotegratorClient.setFreespin(params);

    const currencyEnum = currency as any;

    // Store in database
    await prisma.freespinCampaign.create({
      data: {
        freespinId,
        userId: user.id,
        playerName: user.username,
        currency: currencyEnum,
        gameUuid,
        quantity,
        quantityLeft: quantity,
        betId,
        totalBetId,
        denomination,
        validFrom: new Date(validFrom * 1000),
        validUntil: new Date(validUntil * 1000),
        status: 'active'
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[v0] Error setting freespin:', error);
    return NextResponse.json(
      { error: 'Failed to set freespin campaign' },
      { status: 500 }
    );
  }
}
