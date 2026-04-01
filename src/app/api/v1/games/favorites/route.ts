import { prisma } from '@/lib/db';
import { auth } from 'auth';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const favorites = await prisma.userFavoriteGame.findMany({
      where: { userId: session.user.id },
      select: { gameUuid: true }
    });

    return NextResponse.json({
      success: true,
      ids: favorites.map((favorite) => favorite.gameUuid)
    });
  } catch (error) {
    console.error('[games/favorites][GET] error', error);
    return NextResponse.json(
      { success: false, error: 'Failed to load favorites' },
      { status: 500 }
    );
  }
}
