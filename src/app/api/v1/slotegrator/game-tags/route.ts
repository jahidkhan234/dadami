import { prisma } from '@/lib/db';
import { type NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/slotegrator/game-tags
 * Retrieve game tags collection per API docs
 * Supports expand=category parameter
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const expand = searchParams.get('expand')?.split(',') || [];
    const page = Number.parseInt(searchParams.get('page') || '1');
    const limit = Number.parseInt(searchParams.get('limit') || '20');

    // Get unique tags from all games
    const tags = await prisma.gameTag.findMany({
      distinct: ['code'],
      select: {
        code: true,
        label: true,
        category: true
      },
      take: limit,
      skip: (page - 1) * limit
    });

    const total = await prisma.gameTag.groupBy({
      by: ['code']
    });

    const items = tags.map((tag) => {
      const item: any = {
        code: tag.code,
        label: tag.label
      };

      if (expand.includes('category') && tag.category) {
        item.category = {
          code: tag.category.toLowerCase().replace(/\s+/g, '_'),
          label: tag.category
        };
      }

      return item;
    });

    return NextResponse.json({
      items,
      _links: {
        self: { href: req.url },
        next:
          page < Math.ceil(total.length / limit)
            ? { href: `${req.url.split('?')[0]}?page=${page + 1}` }
            : { href: req.url },
        last: {
          href: `${req.url.split('?')[0]}?page=${Math.ceil(total.length / limit)}`
        }
      },
      _meta: {
        totalCount: total.length,
        pageCount: Math.ceil(total.length / limit),
        currentPage: page,
        perPage: limit
      }
    });
  } catch (error) {
    console.error('[v0] Error fetching game tags:', error);
    return NextResponse.json(
      { error: 'Failed to fetch game tags' },
      { status: 500 }
    );
  }
}
