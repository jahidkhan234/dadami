import { NextResponse } from 'next/server';
import { getCasinoCarouselItemsPublic } from '@/lib/actions/ui.actions';

export async function GET() {
  try {
    const items = await getCasinoCarouselItemsPublic();

    return NextResponse.json(
      { items },
      {
        headers: {
          // Cache in edge/CDN to avoid hitting DB on every refresh
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300'
        }
      }
    );
  } catch (error) {
    console.error('Failed to load casino carousel items (v1 ui):', error);
    return NextResponse.json(
      { error: 'Failed to load carousel items' },
      { status: 500 }
    );
  }
}
