import { prisma } from '@/lib/db';
import { redis } from '@/lib/redis';
import { NextResponse } from 'next/server';

const CACHE_KEY = 'slotegrator:types';
const CACHE_TTL_SECONDS = 3600;

export async function GET() {
  try {
    const cached = await redis.get(CACHE_KEY);
    if (cached) {
      // Fix: handle the case where cached value is already an object (not a JSON string)
      let parsed;
      if (typeof cached === 'string') {
        try {
          parsed = JSON.parse(cached);
        } catch (parseErr) {
          // If parsing fails, just return a server error instead of propagating it
          console.error('Cache parse error:', parseErr);
          await redis.del(CACHE_KEY);
          return NextResponse.json(
            { error: 'Invalid cache data. Cache cleared.' },
            { status: 500 }
          );
        }
      } else {
        parsed = cached;
      }

      // Only return if parsed is a valid object
      if (parsed && typeof parsed === 'object') {
        return NextResponse.json(parsed, {
          headers: { 'X-Data-Cache': 'HIT' }
        });
      } else {
        // In case cached value is somehow not a valid JSON object
        await redis.del(CACHE_KEY);
      }
    }

    const data = await prisma.game.groupBy({
      by: ['type'],
      _count: { type: true },
      orderBy: { _count: { type: 'desc' } }
    });

    const types = data.map((t) => ({
      name: t.type ?? 'Unknown',
      count: t._count.type
    }));

    await redis.set(CACHE_KEY, JSON.stringify({ types }), {
      ex: CACHE_TTL_SECONDS
    });

    return NextResponse.json(
      { types },
      {
        headers: { 'X-Data-Cache': 'MISS' }
      }
    );
  } catch (error) {
    console.error('Error fetching types:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
