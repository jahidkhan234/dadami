import { prisma } from '@/lib/db';
import { verifyRequest } from '@/lib/turbosports/middleware';
import {
  ERROR_CODES,
  type UserBalanceRequest,
  type UserBalanceResponse
} from '@/lib/turbosports/types';
import { type NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    // Verify signature
    const { isValid, rawBody, error } = await verifyRequest(request);
    if (!isValid || error) {
      return error;
    }

    // Parse request body
    const body: UserBalanceRequest = JSON.parse(rawBody);
    const { currency, token } = body;

    console.log('[Turbosports] User balance request:----->>>>>>', { body });
    // Get user wallet
    const wallet = await prisma.wallet.findUnique({
      where: { userId: token },
      select: {
        balance: true,
        currency: true,
        status: true
      }
    });

    if (!wallet) {
      return NextResponse.json(
        { code: ERROR_CODES.USER_BLOCKED, message: 'Invalid token' },
        { status: 400 }
      );
    }

    if (wallet.status !== 'ACTIVE') {
      return NextResponse.json(
        { code: ERROR_CODES.USER_BLOCKED, message: 'Wallet is not active' },
        { status: 400 }
      );
    }

    // Return balance
    const response: UserBalanceResponse = {
      userId: token,
      currency: wallet.currency,
      amount: Number.parseFloat(wallet.balance.toString())
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('[Turbosports] User balance error:', error);
    return NextResponse.json(
      { code: ERROR_CODES.SYSTEM_ERROR, message: 'Internal server error' },
      { status: 400 }
    );
  }
}
