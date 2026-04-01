'use server';

import { BonusCategory, BonusStatus, BonusType } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { revalidatePath } from 'next/cache';
import { prisma } from '../db';

/**
 * Get deposit extra bonus percentage setting
 */
export async function getDepositExtraBonusPercent(): Promise<number> {
  const setting = await prisma.systemConfig.findUnique({
    where: { key: 'deposit_extra_bonus_percent' }
  });
  return setting ? parseFloat(setting.value) : 0;
}

/**
 * Update deposit extra bonus percentage (Admin only)
 */
export async function updateDepositExtraBonusPercent(percent: number) {
  if (percent < 0 || percent > 100) {
    throw new Error('Percentage must be between 0 and 100');
  }

  await prisma.systemConfig.upsert({
    where: { key: 'deposit_extra_bonus_percent' },
    update: { value: percent.toString() },
    create: { key: 'deposit_extra_bonus_percent', value: percent.toString() }
  });

  revalidatePath('/dashboard/settings/system');
  return { success: true };
}

/**
 * Apply deposit extra bonus to a user's deposit
 * This should be called after a successful deposit
 */
export async function applyDepositExtraBonus(
  userId: string,
  depositAmount: number,
  depositTransactionId: string
) {
  const bonusPercent = await getDepositExtraBonusPercent();

  if (bonusPercent <= 0) {
    return null; // No bonus configured
  }

  const bonusAmount = depositAmount * (bonusPercent / 100);

  // Add bonus to user's main wallet
  await prisma.$transaction(async (tx) => {
    // Update wallet balance
    await tx.wallet.update({
      where: { userId },
      data: {
        balance: {
          increment: bonusAmount
        }
      }
    });

    // Create bonus record
    await tx.bonus.create({
      data: {
        userId,
        type: BonusType.DEPOSIT_EXTRA,
        category: BonusCategory.GENERAL,
        title: `Deposit Bonus (${bonusPercent}%)`,
        amount: new Decimal(bonusAmount),
        percentage: new Decimal(bonusPercent),
        status: BonusStatus.CLAIMED,
        transactionId: depositTransactionId,
        claimedAt: new Date(),
        notes: `${bonusPercent}% extra on deposit of ${depositAmount}`
      }
    });
  });

  return {
    bonusAmount,
    bonusPercent
  };
}

/**
 * Get all bonus-related system settings
 */
export async function getBonusSystemSettings() {
  const settings = await prisma.systemConfig.findMany({
    where: {
      key: {
        in: [
          'deposit_extra_bonus_percent',
          'cashback_percentage',
          'cashback_min_amount',
          'sportsbook_bonus_max_amount',
          'sportsbook_bonus_percentage',
          'sportsbook_min_odds',
          'sportsbook_required_events',
          'sportsbook_required_days',
          'casino_bonus_max_amount',
          'casino_bonus_percentage',
          'casino_wagering_multiplier',
          'casino_wagering_hours',
          'casino_max_bet_amount'
        ]
      }
    }
  });

  const settingsMap: Record<string, string> = {};
  settings.forEach((s) => {
    settingsMap[s.key] = s.value;
  });

  return {
    depositExtraBonusPercent: parseFloat(
      settingsMap['deposit_extra_bonus_percent'] || '0'
    ),
    cashbackPercent: parseFloat(settingsMap['cashback_percentage'] || '5'),
    cashbackMinAmount: parseFloat(settingsMap['cashback_min_amount'] || '10'),
    sportsbookBonusMaxAmount: parseFloat(
      settingsMap['sportsbook_bonus_max_amount'] || '12000'
    ),
    sportsbookBonusPercent: parseFloat(
      settingsMap['sportsbook_bonus_percentage'] || '100'
    ),
    sportsbookMinOdds: parseFloat(settingsMap['sportsbook_min_odds'] || '1.40'),
    sportsbookRequiredEvents: parseInt(
      settingsMap['sportsbook_required_events'] || '5'
    ),
    sportsbookRequiredDays: parseInt(
      settingsMap['sportsbook_required_days'] || '7'
    ),
    casinoBonusMaxAmount: parseFloat(
      settingsMap['casino_bonus_max_amount'] || '12000'
    ),
    casinoBonusPercent: parseFloat(
      settingsMap['casino_bonus_percentage'] || '100'
    ),
    casinoWageringMultiplier: parseFloat(
      settingsMap['casino_wagering_multiplier'] || '35'
    ),
    casinoWageringHours: parseInt(settingsMap['casino_wagering_hours'] || '72'),
    casinoMaxBetAmount: parseFloat(
      settingsMap['casino_max_bet_amount'] || '416'
    )
  };
}

/**
 * Update all bonus system settings
 */
export async function updateBonusSystemSettings(settings: {
  depositExtraBonusPercent?: number;
  cashbackPercent?: number;
  cashbackMinAmount?: number;
  sportsbookBonusMaxAmount?: number;
  sportsbookBonusPercent?: number;
  sportsbookMinOdds?: number;
  sportsbookRequiredEvents?: number;
  sportsbookRequiredDays?: number;
  casinoBonusMaxAmount?: number;
  casinoBonusPercent?: number;
  casinoWageringMultiplier?: number;
  casinoWageringHours?: number;
  casinoMaxBetAmount?: number;
}) {
  const updates: { key: string; value: string }[] = [];

  if (settings.depositExtraBonusPercent !== undefined) {
    updates.push({
      key: 'deposit_extra_bonus_percent',
      value: settings.depositExtraBonusPercent.toString()
    });
  }
  if (settings.cashbackPercent !== undefined) {
    updates.push({
      key: 'cashback_percentage',
      value: settings.cashbackPercent.toString()
    });
  }
  if (settings.cashbackMinAmount !== undefined) {
    updates.push({
      key: 'cashback_min_amount',
      value: settings.cashbackMinAmount.toString()
    });
  }
  if (settings.sportsbookBonusMaxAmount !== undefined) {
    updates.push({
      key: 'sportsbook_bonus_max_amount',
      value: settings.sportsbookBonusMaxAmount.toString()
    });
  }
  if (settings.sportsbookBonusPercent !== undefined) {
    updates.push({
      key: 'sportsbook_bonus_percentage',
      value: settings.sportsbookBonusPercent.toString()
    });
  }
  if (settings.sportsbookMinOdds !== undefined) {
    updates.push({
      key: 'sportsbook_min_odds',
      value: settings.sportsbookMinOdds.toString()
    });
  }
  if (settings.sportsbookRequiredEvents !== undefined) {
    updates.push({
      key: 'sportsbook_required_events',
      value: settings.sportsbookRequiredEvents.toString()
    });
  }
  if (settings.sportsbookRequiredDays !== undefined) {
    updates.push({
      key: 'sportsbook_required_days',
      value: settings.sportsbookRequiredDays.toString()
    });
  }
  if (settings.casinoBonusMaxAmount !== undefined) {
    updates.push({
      key: 'casino_bonus_max_amount',
      value: settings.casinoBonusMaxAmount.toString()
    });
  }
  if (settings.casinoBonusPercent !== undefined) {
    updates.push({
      key: 'casino_bonus_percentage',
      value: settings.casinoBonusPercent.toString()
    });
  }
  if (settings.casinoWageringMultiplier !== undefined) {
    updates.push({
      key: 'casino_wagering_multiplier',
      value: settings.casinoWageringMultiplier.toString()
    });
  }
  if (settings.casinoWageringHours !== undefined) {
    updates.push({
      key: 'casino_wagering_hours',
      value: settings.casinoWageringHours.toString()
    });
  }
  if (settings.casinoMaxBetAmount !== undefined) {
    updates.push({
      key: 'casino_max_bet_amount',
      value: settings.casinoMaxBetAmount.toString()
    });
  }

  for (const update of updates) {
    await prisma.systemConfig.upsert({
      where: { key: update.key },
      update: { value: update.value },
      create: { key: update.key, value: update.value }
    });
  }

  revalidatePath('/dashboard/settings/system');
  revalidatePath('/dashboard/bonuses');

  return { success: true };
}
