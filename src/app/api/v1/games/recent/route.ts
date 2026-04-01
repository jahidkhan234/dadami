import { getRecentGameItems } from '@/lib/game-tracking';
import { auth } from 'auth';
import { NextResponse, type NextRequest } from 'next/server';

const DEFAULT_LIMIT = 5;
const MAX_LIMIT = 12;

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { games: [], error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const limitParam = searchParams.get('limit');
    const parsed = limitParam ? Number.parseInt(limitParam, 10) : NaN;
    const limit = Number.isFinite(parsed)
      ? Math.min(Math.max(parsed, 1), MAX_LIMIT)
      : DEFAULT_LIMIT;

    const games = await getRecentGameItems(session.user.id, limit);

    return NextResponse.json({ games });
  } catch (error) {
    console.error('[games/recent] failed to fetch recents', error);
    return NextResponse.json(
      { games: [], error: 'Failed to fetch recent games' },
      { status: 500 }
    );
  }
}
