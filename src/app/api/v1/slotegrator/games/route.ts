import { redis } from '@/lib/redis';
import { NextResponse } from 'next/server';

import { CASINO_CATEGORY_OPTIONS } from '@/constants/icon-bar-images';
import { buildCacheKey } from '@/lib/build-cache-key';
import { prisma } from '@/lib/db';
import { buildResponsePayload } from '@/lib/utils';
import { Prisma } from '@prisma/client';

const CACHE_TTL_SECONDS = 30;

async function getCache(key: string) {
  const cached = await redis.get(key);
  if (cached === null || cached === undefined) return null;

  let rawValue: string | null = null;

  if (typeof cached === 'string') {
    rawValue = cached;
  } else if (cached instanceof Uint8Array) {
    rawValue = Buffer.from(cached).toString('utf8');
  } else if (cached instanceof Buffer) {
    rawValue = cached.toString('utf8');
  } else if (typeof cached === 'object') {
    const maybeWrapped = cached as { data?: unknown; value?: unknown };
    if (typeof maybeWrapped.data === 'string') {
      rawValue = maybeWrapped.data;
    } else if (typeof maybeWrapped.value === 'string') {
      rawValue = maybeWrapped.value;
    } else {
      return cached;
    }
  }

  if (!rawValue) return null;

  try {
    return JSON.parse(rawValue);
  } catch (error) {
    console.warn(
      '[slotegrator/games] Failed to parse cached value, evicting key',
      key,
      error
    );
    await redis.del?.(key);
    return null;
  }
}

async function setCache(key: string, data: unknown) {
  const payload = JSON.stringify(data);
  await redis.set(key, payload, { ex: CACHE_TTL_SECONDS });
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const page = Number(searchParams.get('page')) || 1;
    const limit = Number(searchParams.get('limit')) || 50;
    const search = searchParams.get('search') || '';
    const provider = searchParams.get('provider') || undefined;
    const type = searchParams.get('type') || undefined;
    const technology = searchParams.get('technology') || undefined;
    const expand = searchParams.get('expand') || '';
    const skip = (page - 1) * limit;

    const cacheKey = buildCacheKey({
      page,
      limit,
      search,
      provider,
      type,
      technology,
      expand
    });

    const cached = await getCache(cacheKey);
    if (cached) {
      return NextResponse.json(cached, {
        headers: { 'X-Data-Cache': 'HIT' }
      });
    }

    // Build Prisma filters
    const where: Prisma.GameWhereInput = {
      isMobile: true,
      isActive: true
    };

    if (search) {
      where.name = { contains: search, mode: 'insensitive' };
    }
    if (provider) {
      where.provider = { equals: provider, mode: 'insensitive' };
    }
    if (type) {
      const category = CASINO_CATEGORY_OPTIONS.find(
        (opt) => opt.value === type
      );

      if (category) {
        const orConditions: Prisma.GameWhereInput[] = [];

        if (category.type && category.type.length > 0) {
          category.type.forEach((t) => {
            if (
              [
                'isPopular',
                'isNew',
                'isHot',
                'isPromoted',
                'isExclusive'
              ].includes(t)
            ) {
              orConditions.push({ [t]: true } as Prisma.GameWhereInput);
            } else {
              orConditions.push({ type: { contains: t, mode: 'insensitive' } });
            }
          });
        }

        if (category.provider && category.provider.length > 0) {
          category.provider.forEach((p) => {
            orConditions.push({
              provider: { contains: p, mode: 'insensitive' }
            });
          });
        }

        if (orConditions.length > 0) {
          where.OR = orConditions;
        }
      } else {
        where.type = { equals: type, mode: 'insensitive' };
      }
    }
    if (technology) {
      where.technology = { equals: technology, mode: 'insensitive' };
    }

    const [items, totalCount] = await Promise.all([
      prisma.game.findMany({
        where,
        skip,
        take: limit,
        include: expand.includes('images') ? { images: true } : undefined,
        orderBy: [{ playCount: 'desc' }, { favoriteCount: 'desc' }]
      }),
      prisma.game.count({ where })
    ]);

    const meta = {
      totalCount,
      pageCount: Math.ceil(totalCount / limit),
      page,
      limit
    };
    const url = req.url;
    const payload = buildResponsePayload({ url, items, meta });

    await setCache(cacheKey, payload);

    return NextResponse.json(payload, {
      headers: { 'X-Data-Cache': 'MISS' }
    });
  } catch (error) {
    console.error('Error fetching games:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
