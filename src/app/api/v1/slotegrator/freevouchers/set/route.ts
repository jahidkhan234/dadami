import { prisma } from '@/lib/db';
import { SlotegratorClient } from '@/lib/slotegrator/client';
import { type NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/slotegrator/freevouchers/set
 * Set a freevoucher campaign for player per API docs
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      player_id,
      title,
      currency,
      initial_balance,
      max_winnings,
      valid_until,
      voucher_id,
      table_ids,
      short_terms,
      terms_and_conds
    } = body;

    // Validate required fields
    if (
      !player_id ||
      !title ||
      !currency ||
      !initial_balance ||
      !max_winnings ||
      !valid_until ||
      !voucher_id ||
      !table_ids ||
      !Array.isArray(table_ids)
    ) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate title length (1-40 chars per docs)
    if (title.length < 1 || title.length > 40) {
      return NextResponse.json(
        { error: 'Title must be 1-40 characters' },
        { status: 400 }
      );
    }

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: player_id }
    });

    if (!user) {
      return NextResponse.json({ error: 'Player not found' }, { status: 404 });
    }

    // Check if voucher already exists
    const existing = await prisma.freevoucherCampaign.findUnique({
      where: { voucherId: voucher_id }
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Voucher ID already exists' },
        { status: 400 }
      );
    }

    // Create freevoucher campaign
    const campaign = await prisma.freevoucherCampaign.create({
      data: {
        voucherId: voucher_id,
        userId: player_id,
        title,
        currency: currency as any,
        initialBalance: initial_balance,
        maxWinnings: max_winnings,
        playable: initial_balance,
        winnings: 0,
        tableIds: table_ids,
        shortTerms: short_terms,
        termsUrl: terms_and_conds,
        validUntil: new Date(valid_until * 1000),
        state: 'Active'
      }
    });

    // Send to Slotegrator
    const client = new SlotegratorClient();
    await client.setFreevoucher({
      player_id,
      title,
      currency,
      initial_balance,
      max_winnings,
      valid_until,
      voucher_id,
      table_ids,
      short_terms,
      terms_and_conds
    });

    return NextResponse.json({ success: true, campaign });
  } catch (error) {
    console.error('[v0] Error setting freevoucher:', error);
    return NextResponse.json(
      { error: 'Failed to set freevoucher' },
      { status: 500 }
    );
  }
}
