import { prisma } from '@/lib/db';
import { type NextRequest, NextResponse } from 'next/server';

// POST track game interaction (view, play, favorite)
export async function POST(
  req: NextRequest,
  { params }: { params: { uuid: string } }
) {
  try {
    const body = await req.json();
    const { action } = body; // 'view', 'play', 'favorite', 'unfavorite'

    if (!action) {
      return NextResponse.json(
        { error: 'action is required' },
        { status: 400 }
      );
    }

    let updateData = {};

    switch (action) {
      case 'view':
        updateData = { viewCount: { increment: 1 } };
        break;
      case 'play':
        updateData = { playCount: { increment: 1 } };
        break;
      case 'favorite':
        updateData = { favoriteCount: { increment: 1 } };
        break;
      case 'unfavorite':
        updateData = { favoriteCount: { decrement: 1 } };
        break;
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    await prisma.game.update({
      where: { uuid: params.uuid },
      data: updateData
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[v0] Error tracking game interaction:', error);
    return NextResponse.json(
      { error: 'Failed to track interaction' },
      { status: 500 }
    );
  }
}
