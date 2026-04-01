import { createUser } from '@/lib/actions/auth.action';
import { generateReferralCode } from '@/lib/utils';
import { Prisma, SignupBonusType } from '@prisma/client';
import { type NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      username,
      email,
      phone,
      password,
      currency,
      promoCode,
      referralCode,
      signupBonus
    } = body;

    // Validate required fields
    if (!name || !username || !email || !phone || !password || !currency) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Validate password strength
    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long' },
        { status: 400 }
      );
    }

    // Validate username format (alphanumeric and underscores only)
    const usernameRegex = /^[a-zA-Z0-9_]+$/;
    if (!usernameRegex.test(username)) {
      return NextResponse.json(
        {
          error: 'Username can only contain letters, numbers, and underscores'
        },
        { status: 400 }
      );
    }

    // Validate phone number (basic validation)
    const phoneRegex = /^[+]?[1-9][\d]{0,15}$/;
    if (!phoneRegex.test(phone.replace(/[\s\-$$$$]/g, ''))) {
      return NextResponse.json(
        { error: 'Invalid phone number format' },
        { status: 400 }
      );
    }

    // Promo code - no validation, just send to backend (like referral code)
    // Backend will handle validation if needed, but won't block registration
    const promoCodeToSend = promoCode?.trim() || null;

    // Validate signup bonus type
    const validBonusTypes: SignupBonusType[] = ['NONE', 'SPORTSBOOK', 'CASINO'];
    const selectedBonus = validBonusTypes.includes(signupBonus)
      ? signupBonus
      : 'NONE';

    // Create user
    const user = await createUser({
      name: name.trim(),
      username: username.trim().toLowerCase(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      myReferralCode: generateReferralCode(),
      password,
      currency: currency.trim().toUpperCase(),
      promoCode: promoCodeToSend || '',
      referralCode: referralCode || null,
      signupBonus: selectedBonus
    });

    return NextResponse.json(
      {
        message: 'User created successfully',
        userId: user
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Signup error:', error);

    // Handle Prisma specific errors
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        const target = error.meta?.target as string[];
        if (target?.includes('email')) {
          return NextResponse.json(
            { error: 'Email already exists' },
            { status: 409 }
          );
        }
        if (target?.includes('username')) {
          return NextResponse.json(
            { error: 'Username already exists' },
            { status: 409 }
          );
        }
        return NextResponse.json(
          { error: 'User already exists' },
          { status: 409 }
        );
      }
    }

    // Handle custom errors
    if (error.message.includes('already exists')) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
