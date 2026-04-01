import { prisma } from '@/lib/db';
import { type NextRequest, NextResponse } from 'next/server';

// GET single game details
export async function GET(
  req: NextRequest,
  { params }: { params: { uuid: string } }
) {
  try {
    const game = await prisma.game.findUnique({
      where: { uuid: params.uuid },
      include: {
        tags: true,
        images: true
      }
    });

    if (!game) {
      return NextResponse.json({ error: 'Game not found' }, { status: 404 });
    }

    return NextResponse.json(game);
  } catch (error) {
    console.error('[v0] Error fetching game:', error);
    return NextResponse.json(
      { error: 'Failed to fetch game' },
      { status: 500 }
    );
  }
}

// PATCH update game admin settings
export async function PATCH(
  req: NextRequest,
  { params }: { params: { uuid: string } }
) {
  try {
    const body = await req.json();

    const {
      isActive,
      isPromoted,
      isFavorite,
      isPopular,
      isNew,
      isHot,
      isExclusive,
      sortOrder,
      priority,
      customCategory,
      adminTags,
      adminNotes,
      showInLobby,
      showInMobile,
      allowedCountries,
      blockedCountries,
      availableFrom,
      availableUntil,
      minBet,
      maxBet,
      maxWin,
      seoTitle,
      seoDescription,
      marketingBanner
    } = body;

    const game = await prisma.game.update({
      where: { uuid: params.uuid },
      data: {
        ...(isActive !== undefined && { isActive }),
        ...(isPromoted !== undefined && { isPromoted }),
        ...(isFavorite !== undefined && { isFavorite }),
        ...(isPopular !== undefined && { isPopular }),
        ...(isNew !== undefined && { isNew }),
        ...(isHot !== undefined && { isHot }),
        ...(isExclusive !== undefined && { isExclusive }),
        ...(sortOrder !== undefined && { sortOrder }),
        ...(priority !== undefined && { priority }),
        ...(customCategory !== undefined && { customCategory }),
        ...(adminTags !== undefined && { adminTags }),
        ...(adminNotes !== undefined && { adminNotes }),
        ...(showInLobby !== undefined && { showInLobby }),
        ...(showInMobile !== undefined && { showInMobile }),
        ...(allowedCountries !== undefined && { allowedCountries }),
        ...(blockedCountries !== undefined && { blockedCountries }),
        ...(availableFrom !== undefined && {
          availableFrom: new Date(availableFrom)
        }),
        ...(availableUntil !== undefined && {
          availableUntil: new Date(availableUntil)
        }),
        ...(minBet !== undefined && { minBet }),
        ...(maxBet !== undefined && { maxBet }),
        ...(maxWin !== undefined && { maxWin }),
        ...(seoTitle !== undefined && { seoTitle }),
        ...(seoDescription !== undefined && { seoDescription }),
        ...(marketingBanner !== undefined && { marketingBanner })
      }
    });

    return NextResponse.json(game);
  } catch (error) {
    console.error('[v0] Error updating game:', error);
    return NextResponse.json(
      { error: 'Failed to update game' },
      { status: 500 }
    );
  }
}
