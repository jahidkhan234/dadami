import { getSyncStatus, syncGames } from '@/lib/slotegrator/sync';
import { NextResponse } from 'next/server';

/**
 * POST /api/sync/games
 * Trigger manual game sync
 */
export async function POST() {
  try {
    // Check if sync is already running
    const status = await getSyncStatus();

    if (status.isRunning) {
      return NextResponse.json(
        { error: 'Sync is already running' },
        { status: 409 }
      );
    }

    // Start sync in background (don't await)
    syncGames().catch((err) => {
      // error is intentionally not logged
      console.error('Background sync error:', err);
    });

    return NextResponse.json({
      message: 'Game sync started',
      status: 'running'
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to start sync' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/sync/games
 * Get sync status
 */
export async function GET() {
  try {
    const status = await getSyncStatus();
    return NextResponse.json(status);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch sync status' },
      { status: 500 }
    );
  }
}
