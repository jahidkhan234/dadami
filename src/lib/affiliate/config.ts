import { getCachedSetting } from '@/lib/settings-cache';

export type AffiliateConfig = {
  withdrawWeekday: number; // 0=Sun..6=Sat
  minWithdrawAmount: number;
  minDepositsPerWeek: number; // Minimum deposits from referred users required to withdraw
};

const DEFAULTS: AffiliateConfig = {
  // Tuesday (2) - only Tuesday withdrawals
  withdrawWeekday: 2,
  minWithdrawAmount: 0,
  minDepositsPerWeek: 5 // Minimum 5 user deposits per week to be eligible for withdrawal
};

function parseIntSafe(v: unknown): number | null {
  const n = typeof v === 'string' ? Number.parseInt(v, 10) : NaN;
  return Number.isFinite(n) ? n : null;
}

export async function getAffiliateConfig(): Promise<AffiliateConfig> {
  const [weekdayRaw, minRaw, minDepositsRaw] = await Promise.all([
    getCachedSetting('affiliateWithdrawWeekday'),
    getCachedSetting('affiliateMinWithdrawAmount'),
    getCachedSetting('affiliateMinDepositsPerWeek')
  ]);

  const weekdayParsed = parseIntSafe(weekdayRaw);
  const minParsed = parseIntSafe(minRaw);
  const minDepositsParsed = parseIntSafe(minDepositsRaw);

  return {
    withdrawWeekday:
      weekdayParsed !== null && weekdayParsed >= 0 && weekdayParsed <= 6
        ? weekdayParsed
        : DEFAULTS.withdrawWeekday,
    minWithdrawAmount: minParsed !== null && minParsed >= 0 ? minParsed : 0,
    minDepositsPerWeek:
      minDepositsParsed !== null && minDepositsParsed >= 0
        ? minDepositsParsed
        : DEFAULTS.minDepositsPerWeek
  };
}
