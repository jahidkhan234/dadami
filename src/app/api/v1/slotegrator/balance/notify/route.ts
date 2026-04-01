import {
  extractHeaders,
  validateSlotegratorRequest
} from '@/lib/slotegrator/sign';
import { type NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/slotegrator/balance/notify
 * Notify game providers about balance changes (LEGACY endpoint per docs)
 */
export async function POST(req: NextRequest) {
  try {
    // Validate signature
    const headers = extractHeaders(req);

    const body = await req.formData();
    const params: Record<string, string> = {};
    body.forEach((value, key) => {
      params[key] = value.toString();
    });

    const isValid = validateSlotegratorRequest(headers, params);
    if (!isValid) {
      return NextResponse.json(
        {
          name: 'Unauthorized',
          message: 'Invalid signature',
          code: 0,
          status: 401
        },
        { status: 401 }
      );
    }

    const balance = params.balance;
    const sessionId = params.session_id;

    if (!balance || !sessionId) {
      return NextResponse.json(
        {
          name: 'Bad Request',
          message: 'Missing required parameters',
          code: 0,
          status: 400
        },
        { status: 400 }
      );
    }

    // In production, this would notify the game provider
    // For now, just return success
    console.log(
      `[v0] Balance notification: session=${sessionId}, balance=${balance}`
    );

    return NextResponse.json({}, { status: 200 });
  } catch (error) {
    console.error('[v0] Error in balance notify:', error);
    return NextResponse.json(
      {
        name: 'Internal Server Error',
        message: 'Session related to casino_session_uuid was not found',
        code: 0,
        status: 500
      },
      { status: 500 }
    );
  }
}
