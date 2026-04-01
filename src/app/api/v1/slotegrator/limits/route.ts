import { getSlotegratorClient } from '@/lib/slotegrator/client';
import { NextResponse } from 'next/server';

/**
 * GET /api/slotegrator/limits
 * Get merchant limits
 */
export async function GET() {
  try {
    const client = getSlotegratorClient(undefined, { allowMissing: true });
    if (!client) {
      return NextResponse.json(
        { error: 'Slotegrator is not configured' },
        { status: 500 }
      );
    }

    const limits = await client.getLimits();
    return NextResponse.json(limits);
  } catch (error) {
    console.error('[v0] Error fetching limits:', error);
    return NextResponse.json(
      { error: 'Failed to fetch limits' },
      { status: 500 }
    );
  }
}
