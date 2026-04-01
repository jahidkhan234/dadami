import { getGameAnalytics } from '@/lib/analytics/game-analytics';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const provider = searchParams.get('provider');
    const type = searchParams.get('type');
    const includeInactive = searchParams.get('includeInactive') === 'true';

    const analytics = await getGameAnalytics({
      startDate,
      endDate,
      provider,
      type,
      includeInactive
    });

    return NextResponse.json(analytics);
  } catch (error) {
    console.error('[analytics] Failed to fetch game analytics', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}
