import { verifyTokenAsync } from '@/lib/utils/otp-utils';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { username, token } = await request.json();

    if (!username || !token) {
      return NextResponse.json(
        { error: 'Username and token are required' },
        { status: 400 }
      );
    }

    // Verify token
    const verification = await verifyTokenAsync(token);

    if (!verification.valid) {
      return NextResponse.json(
        { error: 'Invalid or expired reset token' },
        { status: 400 }
      );
    }

    // Verify username matches token
    if (verification.username !== username.trim()) {
      return NextResponse.json(
        { error: 'Token does not match username' },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
