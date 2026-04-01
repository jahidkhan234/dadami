// lib/slotegrator/sign.ts

import crypto from 'crypto';
import type { SlotegratorHeaders } from './types';

/**
 * CRITICAL FIX: Manually build the query string to match PHP's http_build_query
 */
function buildSortedQueryString(params: Record<string, unknown>): string {
  const sortedKeys = Object.keys(params).sort();
  let queryString = '';

  sortedKeys.forEach((key) => {
    if (key === 'X-Sign') return;

    const value = params[key] == null ? '' : String(params[key]);

    // Encode key and value
    const encodedKey = encodeURIComponent(key);
    const encodedValue = encodeURIComponent(value);

    queryString += `${encodedKey}=${encodedValue}&`;
  });

  // Remove trailing '&'
  return queryString.slice(0, -1);
}

// --- Outgoing Request Signature ---
export function generateSlotegratorHeaders(
  params: Record<string, any> = {}
): SlotegratorHeaders {
  const merchantId = process.env.SLOTEGRATOR_MERCHANT_ID;
  const merchantKey = process.env.SLOTEGRATOR_MERCHANT_KEY;

  if (!merchantId || !merchantKey) {
    throw new Error('Missing Slotegrator credentials in environment variables');
  }

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const nonce = crypto.randomBytes(16).toString('hex');

  const headers: SlotegratorHeaders = {
    'X-Merchant-Id': merchantId,
    'X-Timestamp': timestamp,
    'X-Nonce': nonce,
    'X-Sign': ''
  };

  const mergedParams: Record<string, unknown> = { ...params, ...headers };

  const queryString = buildSortedQueryString(mergedParams);

  const signature = crypto
    .createHmac('sha1', merchantKey)
    .update(queryString)
    .digest('hex');

  return {
    ...headers,
    'X-Sign': signature
  };
}

// --- Incoming Request Validation ---
export function validateSlotegratorRequest(
  headers: Record<string, string | undefined>,
  body: Record<string, any>
): boolean {
  const merchantKey = process.env.SLOTEGRATOR_MERCHANT_KEY;
  if (!merchantKey) return false;

  const merchantId = headers['x-merchant-id'];
  const timestamp = headers['x-timestamp'];
  const nonce = headers['x-nonce'];
  const receivedSign = headers['x-sign'];

  if (!merchantId || !timestamp || !nonce || !receivedSign) return false;

  // Validate timestamp (30 second window)
  const now = Math.floor(Date.now() / 1000);
  const requestTime = Number.parseInt(timestamp);
  if (Math.abs(now - requestTime) > 30) {
    console.error(
      `[SIG VALIDATION] Request timestamp expired: ${Math.abs(now - requestTime)}s difference`
    );
    return false;
  }

  // Rebuild signature
  const mergedParams: Record<string, unknown> = {
    ...body,
    'X-Merchant-Id': merchantId,
    'X-Timestamp': timestamp,
    'X-Nonce': nonce
  };

  const queryString = buildSortedQueryString(mergedParams);

  const expectedSign = crypto
    .createHmac('sha1', merchantKey)
    .update(queryString)
    .digest('hex');

  const isValid = receivedSign === expectedSign;

  if (!isValid) {
    console.error(
      `[SIG VALIDATION] Invalid signature. Expected: ${expectedSign}, Received: ${receivedSign}`
    );
  }

  return isValid;
}

export function extractHeaders(
  request: Request
): Record<string, string | undefined> {
  return {
    'x-merchant-id': request.headers.get('x-merchant-id') || undefined,
    'x-timestamp': request.headers.get('x-timestamp') || undefined,
    'x-nonce': request.headers.get('x-nonce') || undefined,
    'x-sign': request.headers.get('x-sign') || undefined
  };
}
