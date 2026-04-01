import { prisma } from '@/lib/db';
import { auth } from 'auth';
import { NextResponse, type NextRequest } from 'next/server';

type RouteContext = {
  params: Promise<{ gameUuid: string }>;
};

export async function POST(_request: NextRequest, context: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { gameUuid } = await context.params;
    if (!gameUuid) {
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

    const userId = session.user.id;
    const existing = await prisma.userFavoriteGame.findUnique({
      where: {
        userId_gameUuid: {
          userId,
          gameUuid
        }
      }
    });

    if (existing) {
      return NextResponse.json({ success: true, favorite: true });
    }

    await prisma.$transaction(async (tx) => {
      await tx.userFavoriteGame.create({
        data: {
          userId,
          gameUuid
        }
      });

      await tx.game.update({
        where: { uuid: gameUuid },
        data: {
          favoriteCount: { increment: 1 }
        }
      });
    });

    return NextResponse.json({ success: true, favorite: true });
  } catch (error) {
    console.error('[games/favorite][POST] error', error);
    return NextResponse.json(
      { success: false, error: 'Failed to add favorite' },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { gameUuid } = await context.params;
    if (!gameUuid) {
      return NextResponse.json(
        { success: false, error: 'Missing gameUuid' },
        { status: 400 }
      );
    }

    const userId = session.user.id;

    const existing = await prisma.userFavoriteGame.findUnique({
      where: {
        userId_gameUuid: {
          userId,
          gameUuid
        }
      }
    });

    if (!existing) {
      return NextResponse.json({ success: true, favorite: false });
    }

    await prisma.$transaction(async (tx) => {
      await tx.userFavoriteGame.delete({
        where: { id: existing.id }
      });

      await tx.game.update({
        where: { uuid: gameUuid },
        data: {
          favoriteCount: {
            decrement: 1
          }
        }
      });

      await tx.game.updateMany({
        where: { uuid: gameUuid, favoriteCount: { lt: 0 } },
        data: { favoriteCount: 0 }
      });
    });

    return NextResponse.json({ success: true, favorite: false });
  } catch (error) {
    console.error('[games/favorite][DELETE] error', error);
    return NextResponse.json(
      { success: false, error: 'Failed to remove favorite' },
      { status: 500 }
    );
  }
}
