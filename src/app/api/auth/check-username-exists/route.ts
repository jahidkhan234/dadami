import { getUserByUsername } from '@/lib/db';
import { encryptEmail } from '@/lib/utils/email-encrypt';
import { NextRequest, NextResponse } from 'next/server';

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

    // Check if user exists
    const user = await getUserByUsername(trimmedUsername);

    if (!user) {
      return NextResponse.json(
        { error: 'Username not found' },
        { status: 404 }
      );
    }

    // Return encrypted email
    const encryptedEmail = encryptEmail(user.email);

    return NextResponse.json({
      success: true,
      encryptedEmail,
      username: user.username
    });
  } catch (error: any) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
