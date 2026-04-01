'use server';

import { getWalletBalance } from '@/lib/actions/wallet-actions';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const balance = await getWalletBalance();

    return NextResponse.json(
      { balance },
      {
        status: 200,
        headers: {
          'cache-control': 'no-store'
        }
      }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unable to load wallet balance';

    const status = /auth|credential/i.test(message) ? 401 : 500;

    return NextResponse.json(
      { error: message },
      {
        status,
        headers: {
          'cache-control': 'no-store'
        }
      }
    );
  }
}
