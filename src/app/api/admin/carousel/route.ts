import { listCasinoCarouselItemsAdmin } from '@/lib/actions/ui.actions';
import { NextResponse } from 'next/server';

export async function GET() {
  const { items, total } = await listCasinoCarouselItemsAdmin();
  return NextResponse.json({ items, total });
}
