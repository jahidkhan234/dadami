import { prisma } from '@/lib/db';
import { auth } from 'auth';
import { NextResponse, type NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { gameUuid, device } = await request.json();

    if (!gameUuid || typeof gameUuid !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Missing gameUuid' },
        { status: 400 }
      );
    }

    const game = await prisma.game.findUnique({
      where: { uuid: gameUuid },
      select: { uuid: true }
    });

    if (!game) {
      return NextResponse.json(
        { success: false, error: 'Game not found' },
        { status: 404 }
      );
    }

    const now = new Date();
    const userId = session.user.id;

    await prisma.$transaction(async (tx) => {
      await tx.gamePlay.upsert({
        where: {
          userId_gameUuid: {
            userId,
            gameUuid
          }
        },
        update: {
          playCount: { increment: 1 },
          lastPlayedAt: now,
          lastDevice: typeof device === 'string' ? device : null
        },
        create: {
          userId,
          gameUuid,
          playCount: 1,
          firstPlayedAt: now,
          lastPlayedAt: now,
          lastDevice: typeof device === 'string' ? device : null
        }
      });

      await tx.game.update({
        where: { uuid: gameUuid },
        data: {
          playCount: { increment: 1 }
        }
      });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[games/play] error', error);
    return NextResponse.json(
      { success: false, error: 'Failed to log game play' },
      { status: 500 }
    );
  }
}
