import { prisma } from '@/lib/db';
import { SlotegratorClient } from '@/lib/slotegrator/client';
import { type NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/slotegrator/freevouchers/cancel
 * Cancel freevoucher campaign for player per API docs
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { voucher_id, reason } = body;

    if (!voucher_id || !reason) {
      return NextResponse.json(
        { error: 'voucher_id and reason are required' },
        { status: 400 }
      );
    }

    // Validate reason
    if (!['Canceled', 'Forfeited'].includes(reason)) {
      return NextResponse.json(
        { error: "Invalid reason. Must be 'Canceled' or 'Forfeited'" },
        { status: 400 }
      );
    }

    const campaign = await prisma.freevoucherCampaign.findUnique({
      where: { voucherId: voucher_id }
    });

    if (!campaign) {
      return NextResponse.json({ error: 'Voucher not found' }, { status: 404 });
    }

    // Update campaign state
    await prisma.freevoucherCampaign.update({
      where: { voucherId: voucher_id },
      data: {
        state: reason === 'Canceled' ? 'Canceled' : 'Forfeited'
      }
    });

    // Send to Slotegrator
    const client = new SlotegratorClient();
    await client.cancelFreevoucher({
      voucher_id,
      reason
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[v0] Error canceling freevoucher:', error);
    return NextResponse.json(
      { error: 'Failed to cancel freevoucher' },
      { status: 500 }
    );
  }
}
