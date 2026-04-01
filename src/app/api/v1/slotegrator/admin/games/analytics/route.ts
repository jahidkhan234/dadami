import { prisma } from '@/lib/db';
import { type NextRequest, NextResponse } from 'next/server';

// GET game analytics
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const period = searchParams.get('period') || '7d'; // 7d, 30d, 90d, all

    // Get top games by various metrics
    const [topByViews, topByPlays, topByFavorites, providerStats, typeStats] =
      await Promise.all([
        // Top 10 by views
        prisma.game.findMany({
          where: { isActive: true },
          orderBy: { viewCount: 'desc' },
          take: 10,
          select: {
            uuid: true,
            name: true,
            provider: true,
            imageUrl: true,
            viewCount: true
          }
        }),

        // Top 10 by plays
        prisma.game.findMany({
          where: { isActive: true },
          orderBy: { playCount: 'desc' },
          take: 10,
          select: {
            uuid: true,
            name: true,
            provider: true,
            imageUrl: true,
            playCount: true
          }
        }),

        // Top 10 by favorites
        prisma.game.findMany({
          where: { isActive: true },
          orderBy: { favoriteCount: 'desc' },
          take: 10,
          select: {
            uuid: true,
            name: true,
            provider: true,
            imageUrl: true,
            favoriteCount: true
          }
        }),

        // Games by provider
        prisma.game.groupBy({
          by: ['provider'],
          where: { isActive: true },
          _count: { uuid: true },
          _sum: {
            viewCount: true,
            playCount: true
          },
          orderBy: {
            _count: { uuid: 'desc' }
          }
        }),

        // Games by type
        prisma.game.groupBy({
          by: ['type'],
          where: { isActive: true },
          _count: { uuid: true },
          _sum: {
            viewCount: true,
            playCount: true
          },
          orderBy: {
            _count: { uuid: 'desc' }
          }
        })
      ]);

    return NextResponse.json({
      topByViews,
      topByPlays,
      topByFavorites,
      providerStats,
      typeStats
    });
  } catch (error) {
    console.error('[v0] Error fetching analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}
