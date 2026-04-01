import { type NextRequest, NextResponse } from 'next/server';
import { verifyJWSSignature } from './signature';
import { ERROR_CODES } from './types';

export async function verifyRequest(request: NextRequest): Promise<{
  isValid: boolean;
  rawBody: string;
  error?: NextResponse;
}> {
  try {
    // Get the raw body
    const rawBody = await request.text();

    // Get the signature from headers
    const signature = request.headers.get('x-sign-jws');

    if (!signature) {
      return {
        isValid: false,
        rawBody,
        error: NextResponse.json(
          { code: ERROR_CODES.INVALID_TOKEN, message: 'Missing signature' },
          { status: 400 }
        )
      };
    }

    // Verify the signature
    const isValidSignature = await verifyJWSSignature(signature, rawBody);

    if (!isValidSignature) {
      return {
        isValid: false,
        rawBody,
        error: NextResponse.json(
          { code: ERROR_CODES.INVALID_TOKEN, message: 'Invalid signature' },
          { status: 400 }
        )
      };
    }

    return { isValid: true, rawBody };
  } catch (error) {
    console.error('[Turbosports] Request verification failed:', error);
    return {
      isValid: false,
      rawBody: '',
      error: NextResponse.json(
        { code: ERROR_CODES.SYSTEM_ERROR, message: 'Verification failed' },
        { status: 400 }
      )
    };
  }
}
