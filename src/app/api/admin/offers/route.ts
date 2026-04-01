import { listOffersAdmin } from '@/lib/actions/ui.actions';
import { NextResponse } from 'next/server';

export async function GET() {
  const { items, total } = await listOffersAdmin();
  return NextResponse.json({ items, total });
}
