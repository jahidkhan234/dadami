import { prisma } from '@/lib/db'; // adjust if your prisma export is default
import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q')?.trim();

    if (!q) {
      return NextResponse.json({ games: [] });
    }

    const games = await prisma.game.findMany({
      where: {
        isMobile: true,
        isActive: true,
        OR: [
          {
            name: {
              contains: q,
              mode: 'insensitive'
            }
          },
          {
            provider: {
              contains: q,
              mode: 'insensitive'
            }
          },
          {
            type: {
              contains: q,
              mode: 'insensitive'
            }
          }
        ]
      },
      select: {
        uuid: true,
        name: true,
        imageUrl: true,
        provider: true,
        type: true
      },
      orderBy: [
        {
          priority: 'desc'
        },
        {
          sortOrder: 'desc'
        }
      ],
      take: 30
    });

    return NextResponse.json({ games });
  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json(
      { games: [], error: 'SEARCH_FAILED' },
      { status: 500 }
    );
  }
}
