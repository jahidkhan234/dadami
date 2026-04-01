import { prisma } from '@/lib/db';
import { slotegratorClient } from '@/lib/slotegrator/client';
import { type NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/slotegrator/freespins/[id]
 * Get freespin campaign details
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Get from database
    const campaign = await prisma.freespinCampaign.findUnique({
      where: { freespinId: id }
    });

    if (!campaign) {
      return NextResponse.json(
        { error: 'Campaign not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(campaign);
  } catch (error) {
    console.error('[v0] Error fetching freespin:', error);
    return NextResponse.json(
      { error: 'Failed to fetch freespin campaign' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/slotegrator/freespins/[id]
 * Cancel freespin campaign
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Cancel via API
    await slotegratorClient.cancelFreespin(id);

    // Update in database
    await prisma.freespinCampaign.update({
      where: { freespinId: id },
      data: {
        status: 'canceled',
        isCanceled: true
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[v0] Error canceling freespin:', error);
    return NextResponse.json(
      { error: 'Failed to cancel freespin campaign' },
      { status: 500 }
    );
  }
}
