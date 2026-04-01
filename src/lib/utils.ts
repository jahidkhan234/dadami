import { TransactionType } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
// import slugify from 'slugify';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function toSlug(input: string) {
  return input
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function formatBytes(
  bytes: number,
  opts: {
    decimals?: number;
    sizeType?: 'accurate' | 'normal';
  } = {}
) {
  const { decimals = 0, sizeType = 'normal' } = opts;

  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const accurateSizes = ['Bytes', 'KiB', 'MiB', 'GiB', 'TiB'];
  if (bytes === 0) return '0 Byte';
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(decimals)} ${
    sizeType === 'accurate'
      ? (accurateSizes[i] ?? 'Bytest')
      : (sizes[i] ?? 'Bytes')
  }`;
}

export async function saltAndHashPassword(password: string) {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
}

export function generateTransactionId(type: TransactionType): string {
  // Map each transaction type to a prefix
  const prefixMap: Record<TransactionType, string> = {
    DEPOSIT: 'DP',
    WITHDRAWAL: 'WD',
    BET: 'BT',
    WIN: 'WN',
    REFUND: 'RF',
    ROLLBACK: 'RB',
    TIP: 'TP',
    FREESPIN: 'FS',
    JACKPOT: 'JP',
    ADJUSTMENT: 'AD',
    BONUS: 'BN',
    AGENT_TOP_UP: 'AT',
    AGENT_COMMISSION: 'AC',
    AGENT_PAYOUT: 'AP',
    AGENT_FUND_TRANSFER: 'AF'
  };

  const prefix = prefixMap[type] || 'TX';
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  let randomPart = '';
  for (let i = 0; i < 10; i++) {
    randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return `${prefix}-${randomPart}`;
}

export function formatCurrency(amount: number): string {
  return `৳${amount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

export function generateReferralCode(): string {
  const prefix = 'BH';
  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 7; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `${prefix}${result}`;
} // e.g. BH25ABCdXy

export function buildResponsePayload<T>({
  url,
  items,
  meta
}: {
  url: string;
  items: T[];
  meta: unknown;
}) {
  return {
    _links: { self: url },
    _meta: meta,
    items
  };
}

const PAYMENT_URL_REGEX = /https?:\/\/[^\s"'<>]+/i;

const isAllowedProtocol = (protocol: string) =>
  protocol === 'http:' || protocol === 'https:';

const normalizeUrl = (value: string): string | null => {
  if (!value) return null;

  try {
    const url = new URL(value);
    return isAllowedProtocol(url.protocol) ? url.toString() : null;
  } catch {
    return null;
  }
};

export const toSafePaymentUrl = (candidate: unknown): string | null => {
  if (typeof candidate !== 'string') {
    return null;
  }

  const trimmed = candidate.trim();
  const directUrl = normalizeUrl(trimmed);
  if (directUrl) {
    return directUrl;
  }

  const matchedUrl = trimmed.match(PAYMENT_URL_REGEX)?.[0];
  if (!matchedUrl) {
    return null;
  }

  return normalizeUrl(matchedUrl);
};
