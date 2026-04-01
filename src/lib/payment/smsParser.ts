// src/lib/payment/smsParser.ts
import { Channel } from '@prisma/client';

export type SmsKind = 'CASH_IN' | 'CASH_OUT' | 'SEND_MONEY' | 'UNKNOWN';

export interface ParsedSms {
  amount: number | null;
  payerNumber: string | null; // je number theke taka ashe / jay (customer)
  receiverNumber: string | null; // je number e taka jacche (agent / account)
  trx: string | null;
  method: Channel | null;
  kind: SmsKind;
}

// ---------- Helpers ----------

// Normalize phone number to standard format: 017XXXXXXXX
function normalizePhoneNumber(phone: string): string | null {
  // Remove spaces, dashes, brackets
  const cleaned = phone.replace(/[\s\-\(\)]/g, '');

  let normalized = cleaned;

  // +88017... -> 88017...
  if (normalized.startsWith('+880')) {
    normalized = normalized.substring(1); // 880...
  }

  // 88017... -> 017...
  if (normalized.startsWith('880')) {
    normalized = '0' + normalized.substring(3);
  }

  // 1712345678 -> 01712345678
  if (normalized.startsWith('1') && normalized.length === 10) {
    normalized = '0' + normalized;
  }

  // Must be 11 digits and start with 01
  if (/^01[3-9]\d{8}$/.test(normalized)) {
    return normalized;
  }

  return null;
}

function detectProvider(raw: string, sender?: string | null): Channel | null {
  const text = `${raw} ${sender ?? ''}`.toLowerCase();

  if (
    text.includes('bkash') ||
    (sender && sender.toLowerCase().includes('bkash'))
  ) {
    return Channel.BKASH;
  }

  if (
    text.includes('nagad') ||
    (sender && sender.toLowerCase().includes('nagad'))
  ) {
    return Channel.NAGAD;
  }

  if (
    text.includes('rocket') ||
    text.includes('dbbl') ||
    (sender && sender.includes('16216'))
  ) {
    return Channel.ROCKET;
  }

  if (
    text.includes('upay') ||
    (sender && sender.toLowerCase().includes('upay'))
  ) {
    return Channel.UPAY;
  }

  // Future: bank sms, etc.
  if (text.includes('bank') || text.includes('banking')) {
    return Channel.BANK;
  }

  return Channel.SYSTEM;
}

function extractAmount(raw: string): number | null {
  // Tk 4,000.00 / Amount: Tk 100.00 / Tk20.00 etc.
  const amountPatterns = [
    /(?:Amount[:\s]*)(?:Tk|BDT|TK)\s*:?\s*([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]{1,2})?|[0-9]+(?:\.[0-9]{1,2})?)/i,
    /(?:Tk|BDT|TK)\s*:?\s*([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]{1,2})?|[0-9]+(?:\.[0-9]{1,2})?)/i,
    /([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]{1,2})?|[0-9]+(?:\.[0-9]{1,2})?)\s*(?:Tk|BDT|TK)/i
  ];

  for (const pattern of amountPatterns) {
    const match = raw.match(pattern);
    if (match && match[1]) {
      const normalizedAmount = match[1].replace(/,/g, '');
      const amount = Number(normalizedAmount);
      if (!Number.isNaN(amount)) return amount;
    }
  }

  return null;
}

function extractTrx(raw: string): string | null {
  const trxPatterns = [
    /(?:TrxID|TxnID|TRX|Transaction\s*ID|TransactionID)[:\s]+([A-Za-z0-9]{4,20})/i,
    /(?:ID|Ref)[:\s]+([A-Za-z0-9]{4,20})/i,
    /([A-Z]{2,4}[0-9]{6,12})/i // e.g. CKA33ICZAZ
  ];

  for (const pattern of trxPatterns) {
    const match = raw.match(pattern);
    if (match && match[1]) {
      return match[1].toUpperCase();
    }
  }

  return null;
}

function extractPayerNumber(raw: string, smsSender?: string): string | null {
  // Generic patterns + some provider specific labels
  const payerPatterns = [
    /(?:from|sent\s+from|paid\s+from|sender|customer)[:\s]+([\+]?880?1[3-9][0-9]{8,9})/i,
    /(01[3-9][0-9]{8,9})\s+(?:from|sent)/i,
    /Customer[:\s]+([\+]?880?1[3-9][0-9]{8,9})/i
  ];

  for (const pattern of payerPatterns) {
    const match = raw.match(pattern);
    if (match && match[1]) {
      const normalized = normalizePhoneNumber(match[1]);
      if (normalized) return normalized;
    }
  }

  // Fallback: whole SMS e jekono 11 digit 01… number
  const anyPhoneMatch = raw.match(/(01[3-9][0-9]{8})/);
  if (anyPhoneMatch && anyPhoneMatch[1]) {
    const normalized = normalizePhoneNumber(anyPhoneMatch[1]);
    if (normalized) return normalized;
  }

  // Last fallback: sms sender
  if (smsSender) {
    const normalizedSender = normalizePhoneNumber(smsSender);
    if (normalizedSender) return normalizedSender;
  }

  return null;
}

function extractReceiverNumber(raw: string): string | null {
  const receiverPatterns = [
    /(?:to|received\s+at|sent\s+to|A\/C|AC|Account)[:\s]+([\+]?880?1[3-9][0-9]{8,9})/i,
    /(01[3-9][0-9]{8,9})\s+(?:to|account)/i
  ];

  for (const pattern of receiverPatterns) {
    const match = raw.match(pattern);
    if (match && match[1]) {
      const normalized = normalizePhoneNumber(match[1]);
      if (normalized) return normalized;
    }
  }

  return null;
}

function detectKind(raw: string): SmsKind {
  const text = raw.toLowerCase();

  if (
    text.includes('money received') ||
    text.includes('you have received') ||
    (text.includes('tk') && text.includes('received'))
  ) {
    return 'CASH_IN';
  }

  if (
    text.includes('cash out') ||
    text.includes('cash-out') ||
    text.includes('cash-out')
  ) {
    return 'CASH_OUT';
  }

  if (text.includes('send money') || text.includes('sent money')) {
    return 'SEND_MONEY';
  }

  return 'UNKNOWN';
}

function hasPaymentKeywords(raw: string): boolean {
  const text = raw.toLowerCase();
  return (
    text.includes('cash out') ||
    text.includes('cash-out') ||
    text.includes('cashout') ||
    text.includes('money received') ||
    text.includes('you have received') ||
    text.includes('received from') ||
    text.includes('send money') ||
    text.includes('paid from') ||
    text.includes('cash-in') ||
    text.includes('cash in')
  );
}

// ---------- Exported functions ----------

// Main parser – this one tumi already use korcho, just upgraded
export function parseSms(raw: string, smsSender?: string): ParsedSms {
  const amount = extractAmount(raw);
  const trx = extractTrx(raw);
  const payerNumber = extractPayerNumber(raw, smsSender);
  const receiverNumber = extractReceiverNumber(raw);
  const method = detectProvider(raw, smsSender);
  const kind = detectKind(raw);

  return {
    amount,
    payerNumber,
    receiverNumber,
    trx,
    method,
    kind
  };
}

// Intelligent validator – only this decides DB te save hobe kina
export function isValidPaymentSms(raw: string, parsed: ParsedSms): boolean {
  // 1) Must look like a payment SMS
  if (!hasPaymentKeywords(raw)) return false;

  // 2) Must have provider (bKash / Nagad / Rocket / Upay / Bank)
  if (!parsed.method || parsed.method === Channel.SYSTEM) return false;

  // 3) Must have valid positive amount
  if (!parsed.amount || parsed.amount <= 0) return false;

  // 4) At least ekta strong identifier: payer / receiver / trx
  if (!parsed.payerNumber && !parsed.receiverNumber && !parsed.trx)
    return false;

  return true;
}
