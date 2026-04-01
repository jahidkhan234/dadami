import { prisma } from '@/lib/db';
import { NextResponse } from 'next/server';

/**
 * GET /api/slotegrator/jackpots
 * Returns list of jackpots for every game provider (LEGACY endpoint per docs)
 * Cached for 60 seconds
 */
export async function GET() {
  try {
    const jackpots = await prisma.jackpot.findMany({
      orderBy: [{ provider: 'asc' }, { amount: 'desc' }]
    });

    const response = jackpots.map((jackpot) => ({
      name: jackpot.name,
      amount: jackpot.amount.toString(),
      currency: jackpot.currency,
      provider: jackpot.provider
    }));

    return NextResponse.json(response, {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=30'
      }
    });
  } catch (error) {
    console.error('[v0] Error fetching jackpots:', error);
    return NextResponse.json(
      { error: 'Failed to fetch jackpots' },
      { status: 500 }
    );
  }
}
