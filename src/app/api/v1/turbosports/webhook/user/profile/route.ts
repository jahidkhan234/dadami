import { prisma } from '@/lib/db';
import { verifyRequest } from '@/lib/turbosports/middleware';
import {
  ERROR_CODES,
  type UserProfileRequest,
  type UserProfileResponse
} from '@/lib/turbosports/types';
import { type NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    // Verify signature
    const { isValid, rawBody, error } = await verifyRequest(request);
    if (!isValid || error) {
      console.error('[Turbosports] User profile error:', error);
      return error;
    }

    console.log('[Turbosports] User profile request:', { isValid, rawBody });
    // Parse request body
    const body: UserProfileRequest = JSON.parse(rawBody);
    const { token } = body;

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { id: token },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        currency: true,
        isActive: true
      }
    });

    if (!user) {
      return NextResponse.json(
        { code: ERROR_CODES.USER_BLOCKED, message: 'User not found' },
        { status: 400 }
      );
    }

    if (!user.isActive) {
      return NextResponse.json(
        { code: ERROR_CODES.USER_BLOCKED, message: 'User is blocked' },
        { status: 400 }
      );
    }

    // Return user profile
    const response: UserProfileResponse = {
      userId: user.id,
      currency: user.currency || 'BDT',
      name: user.name,
      email: user.email,
      phone: user.phone || undefined
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('[Turbosports] User profile error:', error);
    return NextResponse.json(
      { code: ERROR_CODES.SYSTEM_ERROR, message: 'Internal server error' },
      { status: 400 }
    );
  }
}
