import EmailTemplate from '@/components/EmailTemplate';
import { getUserByUsername } from '@/lib/db';
import { sendMail } from '@/lib/utils/mailer';
import { generateOTP, storeOTP } from '@/lib/utils/otp-utils';
import { NextRequest, NextResponse } from 'next/server';
import React from 'react';

export async function POST(request: NextRequest) {
  try {
    const { username } = await request.json();

    if (!username) {
      return NextResponse.json(
        { error: 'Username is required' },
        { status: 400 }
      );
    }

    const trimmedUsername = username.trim();

    // Get user email from database
    const user = await getUserByUsername(trimmedUsername);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const normalizedEmail = user.email.trim().toLowerCase();

    // Generate and store OTP
    const otp = generateOTP();
    const stored = await storeOTP(trimmedUsername, normalizedEmail, otp);

    if (!stored) {
      return NextResponse.json(
        { error: 'Failed to store OTP for user' },
        { status: 500 }
      );
    }

    // Send email via Resend
    const emailSent = await sendMail({
      to: normalizedEmail,
      subject: 'Your Bet Heaven verification code',
      react: React.createElement(EmailTemplate, {
        firstName: trimmedUsername,
        headline: 'Verify your email',
        body: 'Use the one-time code below to confirm your email with Bet Heaven. The code expires in a few minutes.',
        highlight: otp,
        // Link opens the app/page where users can paste the code
        ctaUrl: `https://betheaven.com/auth/otp?code=${otp}&username=${encodeURIComponent(
          trimmedUsername
        )}`,
        footerNote: 'If you did not request this, you can ignore this email.'
      }),
      text: `Hi ${trimmedUsername},\n\nYour Bet Heaven verification code is: ${otp}\nIt expires in a few minutes. If you did not request this, please ignore this email.`
    });

    if (!emailSent) {
      throw new Error('Failed to send OTP');
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
