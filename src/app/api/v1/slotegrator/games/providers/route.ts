import { NextResponse } from 'next/server';

import { prisma } from '@/lib/db';
import { redis } from '@/lib/redis';

const CACHE_KEY = 'slotegrator:providers:v2';
const CACHE_TTL_SECONDS = 60 * 30; // 30 minutes

type ProviderPayload = {
  providers: Array<{
    name: string;
    count: number;
    logoUrl: string | null;
    sortOrder: number;
  }>;
};

const isValidPayload = (value: unknown): value is ProviderPayload => {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const payload = value as ProviderPayload;
  if (!Array.isArray(payload.providers)) {
    return false;
  }

  return payload.providers.every((provider) => {
    return (
      provider &&
      typeof provider === 'object' &&
      typeof provider.name === 'string' &&
      typeof provider.count === 'number' &&
      typeof provider.sortOrder === 'number' &&
      ('logoUrl' in provider
        ? provider.logoUrl === null || typeof provider.logoUrl === 'string'
        : true)
    );
  });
};

const normalizeKey = (value: string | null | undefined) =>
  (value ?? '').trim().toLowerCase();

const buildPayload = async (): Promise<ProviderPayload> => {
  const [counts, meta] = await Promise.all([
    prisma.game.groupBy({
      by: ['provider'],
      where: {
        provider: {
          not: ''
        }
      },
      _count: {
        provider: true
      }
    }),
    prisma.gameProvider.findMany({
      select: {
        name: true,
        logoUrl: true,
        sortOrder: true
      }
    })
  ]);

  const metaMap = new Map(
    meta.map((provider) => [
      normalizeKey(provider.name),
      {
        logoUrl: provider.logoUrl ?? null,
        sortOrder: provider.sortOrder ?? Number.MAX_SAFE_INTEGER
      }
    ])
  );

  const providers = counts
    .map((provider) => {
      const key = normalizeKey(provider.provider);
      const metaEntry = metaMap.get(key);
      const count =
        typeof provider._count?.provider === 'number'
          ? provider._count.provider
          : 0;
      return {
        name: provider.provider?.trim() || 'Unknown',
        count,
        logoUrl: metaEntry?.logoUrl ?? null,
        sortOrder: metaEntry?.sortOrder ?? Number.MAX_SAFE_INTEGER
      };
    })
    .sort((a, b) => {
      if (a.sortOrder !== b.sortOrder) {
        return a.sortOrder - b.sortOrder;
      }
      if (b.count !== a.count) {
        return b.count - a.count;
      }
      return a.name.localeCompare(b.name);
    });

  return { providers };
};

export async function GET() {
  try {
    const cachedRaw = await redis.get(CACHE_KEY);

    if (cachedRaw) {
      try {
        const parsed =
          typeof cachedRaw === 'string' ? JSON.parse(cachedRaw) : cachedRaw;
        if (isValidPayload(parsed)) {
          return NextResponse.json(parsed, {
            headers: {
              'X-Data-Cache': 'HIT',
              'Cache-Control': 'public, max-age=300, stale-while-revalidate=900'
            }
          });
        }
      } catch (error) {
        console.warn(
          '[providers] Invalid cache payload detected; resetting key.',
          error
        );
      }

      await redis.del(CACHE_KEY);
    }

    const payload = await buildPayload();

    await redis.set(CACHE_KEY, JSON.stringify(payload), {
      ex: CACHE_TTL_SECONDS
    });

    return NextResponse.json(payload, {
      headers: {
        'X-Data-Cache': 'MISS',
        'Cache-Control': 'public, max-age=300, stale-while-revalidate=900'
      }
    });
  } catch (error) {
    console.error('[providers] Error fetching provider list:', error);
    // Return empty providers instead of error when something fails
    return NextResponse.json(
      { providers: [] },
      {
        status: 200,
        headers: {
          'X-Data-Cache': 'ERROR',
          'Cache-Control': 'no-cache'
        }
      }
    );
  }
}
