import {
  handleBalance,
  handleBet,
  handleRefund,
  handleRollback,
  handleWin
} from '@/lib/slotegrator/callback-handlers';
import {
  extractHeaders,
  validateSlotegratorRequest
} from '@/lib/slotegrator/sign';
import type { CallbackRequest } from '@/lib/slotegrator/types';
import { type NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const startedAt = Date.now();
  let action: CallbackRequest['action'] | undefined;
  try {
    // 1. Parse Form Data
    const formData = await req.formData();
    const params: Record<string, any> = {};
    formData.forEach((value, key) => {
      params[key] = value.toString();
    });
    // console.log('[Slotegrator] callback request-->', formData);

    // 2. Validate Signature (using the corrected sign.ts)
    const headers = extractHeaders(req);
    const isValid = validateSlotegratorRequest(headers, params);

    if (!isValid) {
      return NextResponse.json(
        {
          error_code: 'INTERNAL_ERROR',
          error_description: 'Invalid signature'
        },
        { status: 200 }
      );
    }

    action = params.action as CallbackRequest['action'];

    // 3. Special Parsing for Rollback Array
    if (action === 'rollback') {
      const rollbackTxs = [];
      let i = 0;
      while (params[`rollback_transactions[${i}][action]`]) {
        rollbackTxs.push({
          action: params[`rollback_transactions[${i}][action]`],
          amount: params[`rollback_transactions[${i}][amount]`],
          transaction_id: params[`rollback_transactions[${i}][transaction_id]`],
          type: params[`rollback_transactions[${i}][type]`]
        });
        i++;
      }
      params.rollback_transactions = rollbackTxs;
    }

    // 4. Route to Handlers
    let response;
    const requestData = params as CallbackRequest;

    switch (action) {
      case 'balance':
        response = await handleBalance(requestData);
        break;
      case 'bet':
        response = await handleBet(requestData);
        break;
      case 'win':
        response = await handleWin(requestData);
        break;
      case 'refund':
        response = await handleRefund(requestData);
        break;
      case 'rollback':
        response = await handleRollback(requestData);
        break;
      default:
        return NextResponse.json(
          { error_code: 'INTERNAL_ERROR', error_description: 'Unknown action' },
          { status: 200 }
        );
    }
    console.log('[Slotegrator] callback response-->', {
      action,
      response,
      ms: Date.now() - startedAt
    });
    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error('[Slotegrator] Server Error:', {
      action,
      ms: Date.now() - startedAt,
      error
    });
    return NextResponse.json(
      {
        error_code: 'INTERNAL_ERROR',
        error_description: 'Internal server error'
      },
      { status: 200 }
    );
  }
}
