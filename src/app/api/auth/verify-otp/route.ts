import { markOtpVerified, verifyOTP } from '@/lib/utils/otp-utils';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { username, otp } = await request.json();

    if (!username || !otp) {
      return NextResponse.json(
        { error: 'Username and OTP are required' },
        { status: 400 }
      );
    }

    const trimmedUsername = username.trim();

    // Verify OTP first
    const isValid = await verifyOTP(trimmedUsername, otp);

    if (!isValid) {
      return NextResponse.json({ error: 'Invalid OTP' }, { status: 400 });
    }

    // Mark OTP verified for this username (one-time, time-limited)
    await markOtpVerified(trimmedUsername);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
