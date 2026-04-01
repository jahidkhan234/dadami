import { prisma } from '@/lib/db';
import { type NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/slotegrator/freevouchers/get
 * Retrieve status and data for the free voucher per API docs
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const voucherId = searchParams.get('voucher_id');

    if (!voucherId) {
      return NextResponse.json(
        { error: 'voucher_id is required' },
        { status: 400 }
      );
    }

    const campaign = await prisma.freevoucherCampaign.findUnique({
      where: { voucherId }
    });

    if (!campaign) {
      return NextResponse.json({ error: 'Voucher not found' }, { status: 404 });
    }

    return NextResponse.json({
      player_id: campaign.userId,
      voucher_id: campaign.voucherId,
      currency: campaign.currency,
      valid_from: Math.floor(campaign.validFrom.getTime() / 1000),
      valid_until: Math.floor(campaign.validUntil.getTime() / 1000),
      title: campaign.title,
      state: campaign.state,
      playable: Number(campaign.playable),
      winnings: Number(campaign.winnings)
    });
  } catch (error) {
    console.error('[v0] Error getting freevoucher:', error);
    return NextResponse.json(
      { error: 'Failed to get freevoucher' },
      { status: 500 }
    );
  }
}
