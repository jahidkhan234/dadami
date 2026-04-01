'use server';

import {
  BonusCategory,
  BonusStatus,
  BonusSystemType,
  BonusTargetWallet,
  BonusType,
  Channel,
  Currency,
  TransactionStatus,
  TransactionType,
  TurnoverStatus
} from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { auth } from 'auth';
import { revalidatePath } from 'next/cache';
import { prisma } from '../db';
import { getBonusTransferSettings } from './bonus-admin.actions';

async function getCurrentUserId(): Promise<string> {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error('User not authenticated.');
  }
  return session.user.id as string;
}

async function getOrCreateMainWallet(userId: string) {
  let wallet = await prisma.wallet.findUnique({
    where: { userId }
  });

  if (!wallet) {
    wallet = await prisma.wallet.create({
      data: {
        userId,
        balance: new Decimal(0),
        currency: Currency.BDT
      }
    });
  }

  return wallet;
}

async function getOrCreateBonusWallet(userId: string) {
  let bonusWallet = await prisma.bonusWallet.findUnique({
    where: { userId }
  });

  if (!bonusWallet) {
    bonusWallet = await prisma.bonusWallet.create({
      data: {
        userId,
        balance: new Decimal(0)
      }
    });
  }

  return bonusWallet;
}

// Cancel any PENDING bonus turnover requirements that have passed their expiry date.
// Called on bonus page load so expired bonus wagering requirements don't block users.
// Example: User had Bonus 35,000 (expires in 72h) — if expired, only normal turnover remains.
export async function cancelExpiredBonusTurnovers(
  userId: string
): Promise<void> {
  const now = new Date();
  await prisma.turnoverRequirement.updateMany({
    where: {
      userId,
      status: TurnoverStatus.PENDING,
      isBonusTurnover: true,
      expiresAt: { lt: now }
    },
    data: {
      status: TurnoverStatus.CANCELLED,
      cancelledAt: now,
      cancelledReason: 'Bonus expired — wagering requirement voided'
    }
  });
}

// Ensure user has per-user bonuses for active GENERIC BonusConfig rules.
// This lets admin create global promos that appear for every user to claim.
export async function syncGenericConfigBonusesForUser(userId: string) {
  // Fetch all active generic configs
  const configs = await prisma.bonusConfig.findMany({
    where: {
      systemType: BonusSystemType.GENERIC,
      isActive: true
    },
    orderBy: {
      createdAt: 'asc'
    }
  });

  if (!configs.length) return;

  // Use transaction with proper locking to prevent race conditions
  await prisma.$transaction(async (tx) => {
    // Re-check existing bonuses inside transaction to prevent duplicates
    const existing = await tx.bonus.findMany({
      where: {
        userId,
        systemType: BonusSystemType.GENERIC
      },
      select: {
        id: true,
        title: true,
        systemType: true
      }
    });

    const existingKeys = new Set(
      existing.map((b) => `${b.systemType}:${b.title}`)
    );

    for (const config of configs) {
      const key = `${config.systemType}:${config.title}`;

      // Skip if already exists
      if (existingKeys.has(key)) {
        continue;
      }

      // Double-check before creating to prevent duplicates
      const duplicateCheck = await tx.bonus.findFirst({
        where: {
          userId,
          systemType: config.systemType,
          title: config.title
        }
      });

      if (!duplicateCheck) {
        await tx.bonus.create({
          data: {
            userId,
            type: BonusType.PROMOTIONAL,
            systemType: BonusSystemType.GENERIC,
            title: config.title,
            amount: config.amount,
            status: BonusStatus.APPROVED,
            targetWallet: config.targetWallet,
            requiresTurnover: config.requiresTurnover,
            turnoverMultiplier: config.turnoverMultiplier,
            expiresAt: config.expiresAt
          }
        });
      }
    }
  });
}

// Ensure first-deposit bonus exists based on the user's first successful deposit
// using current transaction history (works with the new /payment flow).
// This is a fallback function - first deposit bonus should be created immediately after deposit
export async function ensureFirstDepositBonusForUser(userId: string) {
  // Check if user already has first deposit bonus
  const existingBonus = await prisma.bonus.findFirst({
    where: {
      userId,
      systemType: BonusSystemType.FIRST_DEPOSIT
    }
  });

  if (existingBonus) {
    return;
  }

  // Find earliest successful deposit for this user
  const firstDeposit = await prisma.transaction.findFirst({
    where: {
      userId,
      type: TransactionType.DEPOSIT,
      status: TransactionStatus.SUCCESS
    },
    orderBy: {
      createdAt: 'asc'
    }
  });

  if (!firstDeposit) {
    return;
  }

  // Verify this is actually the first deposit by counting
  const depositCount = await prisma.transaction.count({
    where: {
      userId,
      type: TransactionType.DEPOSIT,
      status: TransactionStatus.SUCCESS,
      createdAt: {
        lte: firstDeposit.createdAt
      }
    }
  });

  // Only create if this is truly the first deposit
  if (depositCount === 1) {
    await maybeCreateFirstDepositBonusForDeposit({
      userId,
      amount: firstDeposit.amount,
      currency: firstDeposit.currency,
      depositTransactionId: firstDeposit.id
    });
  }
}

// Calculate yesterday's net loss for a user (bets - wins - refunds/rollbacks)
// and create a DAILY_LOSS bonus based on active BonusConfig rule.
// Only calculates once per day at midnight (12:00 AM) for the previous calendar day.
// Example: If it's 12:00 AM on 3rd December, calculate 2nd December's total loss.
// IMPORTANT: Loss is calculated only on deposit-based transactions, not on bonus money.
export async function calculateAndAwardDailyLossBonus(userId: string) {
  const now = new Date();

  // Get the start of today (00:00:00 of current day)
  // Example: If now is 3rd Dec 12:00 AM, todayStart = 3rd Dec 00:00:00
  const todayStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    0,
    0,
    0,
    0
  );

  // Calculate previous calendar day's date range: 00:00:00 to 23:59:59.999
  // Example: If today is 3rd Dec, yesterdayStart = 2nd Dec 00:00:00, yesterdayEnd = 2nd Dec 23:59:59.999
  const yesterdayStart = new Date(todayStart.getTime() - 24 * 60 * 60 * 1000);
  const yesterdayEnd = new Date(todayStart.getTime() - 1); // 23:59:59.999 of yesterday

  // Check if a bonus already exists for the previous day
  // We check bonuses created today (after midnight) that are for the previous day's loss
  // OR bonuses created yesterday (but this shouldn't happen as we only create after midnight)
  const existing = await prisma.bonus.findFirst({
    where: {
      userId,
      systemType: BonusSystemType.DAILY_LOSS,
      createdAt: {
        gte: todayStart // Only check bonuses created today (after midnight)
      }
    }
  });

  // If bonus already exists for today (meaning we already calculated yesterday's loss), don't calculate again
  if (existing) {
    return;
  }

  // CRITICAL: Check if user has any deposits BEFORE yesterday
  // New users (who haven't deposited before yesterday) should NOT get daily loss bonus
  const depositsBeforeYesterday = await prisma.transaction.findFirst({
    where: {
      userId,
      type: TransactionType.DEPOSIT,
      status: TransactionStatus.SUCCESS,
      createdAt: {
        lt: yesterdayStart // Deposits before yesterday
      }
    }
  });

  // If user has no deposits before yesterday, they are a new user - don't calculate bonus
  if (!depositsBeforeYesterday) {
    return;
  }

  // Get total deposits made on or before yesterday (for loss calculation base)
  const totalDeposits = await prisma.transaction.aggregate({
    where: {
      userId,
      type: TransactionType.DEPOSIT,
      status: TransactionStatus.SUCCESS,
      createdAt: {
        lte: yesterdayEnd // Deposits up to end of yesterday
      }
    },
    _sum: {
      amount: true
    }
  });

  const totalDepositAmount = totalDeposits._sum.amount || new Decimal(0);

  // If no deposits, don't calculate bonus
  if (totalDepositAmount.lte(0)) {
    return;
  }

  // Aggregate bet-related transactions for yesterday (previous calendar day)
  // Only include BET, WIN, REFUND, ROLLBACK transactions
  // Note: We exclude BONUS type transactions (they're not in the type list)
  // Loss calculation will be capped at total deposits to ensure we only calculate on deposit money
  const bets = await prisma.transaction.findMany({
    where: {
      userId,
      createdAt: {
        gte: yesterdayStart,
        lte: yesterdayEnd
      },
      type: {
        in: [
          TransactionType.BET,
          TransactionType.WIN,
          TransactionType.REFUND,
          TransactionType.ROLLBACK
        ]
      },
      status: TransactionStatus.SUCCESS,
      // Exclude transactions where description explicitly mentions bonus
      // This helps filter out bets made from bonus money
      NOT: {
        description: {
          contains: 'bonus',
          mode: 'insensitive'
        }
      }
    }
  });

  if (!bets.length) return;

  // Calculate net loss from deposit-based transactions only
  let netLoss = new Decimal(0);
  for (const trx of bets) {
    const amt = trx.amount as Decimal;
    if (trx.type === TransactionType.BET) {
      netLoss = netLoss.add(amt);
    } else if (
      trx.type === TransactionType.WIN ||
      trx.type === TransactionType.REFUND ||
      trx.type === TransactionType.ROLLBACK
    ) {
      netLoss = netLoss.sub(amt);
    }
  }

  // Only award if real loss (netLoss > 0)
  // AND loss should not exceed total deposits (can't lose more than deposited)
  if (netLoss.lte(0) || netLoss.gt(totalDepositAmount)) {
    return;
  }

  // Find active DAILY_LOSS config
  const config = await prisma.bonusConfig.findFirst({
    where: {
      systemType: BonusSystemType.DAILY_LOSS,
      isActive: true
    },
    orderBy: { createdAt: 'desc' }
  });

  if (!config) return;

  // Calculate bonus: percentage of netLoss, capped by config.amount
  let bonusAmount = config.amount;
  if (config.percentage) {
    const percentageAmount = netLoss
      .mul(config.percentage)
      .div(new Decimal(100));
    bonusAmount = percentageAmount.gt(config.amount)
      ? config.amount
      : percentageAmount;
  }

  await prisma.bonus.create({
    data: {
      userId,
      type: BonusType.PROMOTIONAL,
      systemType: BonusSystemType.DAILY_LOSS,
      title: config.title,
      amount: bonusAmount,
      currency: Currency.BDT,
      status: BonusStatus.APPROVED,
      targetWallet: config.targetWallet,
      requiresTurnover: config.requiresTurnover,
      turnoverMultiplier: config.turnoverMultiplier,
      expiresAt: config.expiresAt
    }
  });
}

// Create first deposit bonus for a user based on their selectedSignupBonus:
// - SPORTSBOOK: 100% up to 12,000 BDT, min 1.40 odds, 5 live events multi bet, 7 days
// - CASINO: 100% up to 12,000 BDT, 35x wagering, 72 hours, max bet 416 BDT
// - NONE: No bonus
export async function maybeCreateFirstDepositBonusForDeposit(params: {
  userId: string;
  amount: Decimal;
  currency: Currency;
  depositTransactionId?: string;
}) {
  const { userId, amount, currency, depositTransactionId } = params;

  // Import settings getter
  const { getBonusSystemSettings } = await import('./bonus-settings.actions');
  const settings = await getBonusSystemSettings();

  // Use transaction to prevent race conditions
  await prisma.$transaction(async (tx) => {
    // Already has any first-deposit bonus? Then skip
    const existingFirstDepositBonus = await tx.bonus.findFirst({
      where: {
        userId,
        systemType: BonusSystemType.FIRST_DEPOSIT
      }
    });

    if (existingFirstDepositBonus) {
      return;
    }

    // CRITICAL: Verify this is actually the FIRST successful deposit
    const depositCount = await tx.transaction.count({
      where: {
        userId,
        type: TransactionType.DEPOSIT,
        status: TransactionStatus.SUCCESS
      }
    });

    // Only create bonus if this is the FIRST deposit
    if (depositCount !== 1) {
      return;
    }

    // Get user's signup bonus preference
    const user = await tx.user.findUnique({
      where: { id: userId },
      select: { selectedSignupBonus: true }
    });

    const signupBonusType = user?.selectedSignupBonus || 'NONE';

    // If user rejected bonus, skip
    if (signupBonusType === 'NONE') {
      return;
    }

    // Calculate bonus based on user's selection
    let bonusAmount: Decimal;
    let bonusTitle: string;
    let bonusCategory: BonusCategory;
    let wageringDeadline: Date;
    let turnoverMultiplier: Decimal;
    let maxBetAmount: Decimal | null = null;
    let minOdds: Decimal | null = null;
    let requiredEvents: number | null = null;

    if (signupBonusType === 'SPORTSBOOK') {
      // Sportsbook Bonus: 100% up to 12,000 BDT
      const percentage = new Decimal(settings.sportsbookBonusPercent);
      const maxAmount = new Decimal(settings.sportsbookBonusMaxAmount);

      const percentageAmount = amount.mul(percentage).div(new Decimal(100));
      bonusAmount = percentageAmount.gt(maxAmount)
        ? maxAmount
        : percentageAmount;

      bonusTitle = `🏆 Sportsbook Welcome Bonus (${settings.sportsbookBonusPercent}%)`;
      bonusCategory = BonusCategory.SPORTSBOOK;

      // 7 days to complete wagering
      wageringDeadline = new Date();
      wageringDeadline.setDate(
        wageringDeadline.getDate() + settings.sportsbookRequiredDays
      );

      // Sportsbook uses event-based wagering, not multiplier
      // But we set turnover to bonus amount for tracking
      turnoverMultiplier = new Decimal(1);
      minOdds = new Decimal(settings.sportsbookMinOdds);
      requiredEvents = settings.sportsbookRequiredEvents;
    } else if (signupBonusType === 'CASINO') {
      // Casino Bonus: 100% up to 12,000 BDT
      const percentage = new Decimal(settings.casinoBonusPercent);
      const maxAmount = new Decimal(settings.casinoBonusMaxAmount);

      const percentageAmount = amount.mul(percentage).div(new Decimal(100));
      bonusAmount = percentageAmount.gt(maxAmount)
        ? maxAmount
        : percentageAmount;

      bonusTitle = `🎰 Casino Welcome Bonus (${settings.casinoBonusPercent}%)`;
      bonusCategory = BonusCategory.CASINO;

      // 72 hours to complete wagering
      wageringDeadline = new Date();
      wageringDeadline.setHours(
        wageringDeadline.getHours() + settings.casinoWageringHours
      );

      // 35x wagering requirement
      turnoverMultiplier = new Decimal(settings.casinoWageringMultiplier);
      maxBetAmount = new Decimal(settings.casinoMaxBetAmount);
    } else {
      return; // Unknown type, skip
    }

    // Double-check one more time before creating (prevent race condition)
    const finalCheck = await tx.bonus.findFirst({
      where: {
        userId,
        systemType: BonusSystemType.FIRST_DEPOSIT
      }
    });

    if (!finalCheck) {
      // Create the bonus
      const bonus = await tx.bonus.create({
        data: {
          userId,
          type: BonusType.FIRST_DEPOSIT,
          systemType: BonusSystemType.FIRST_DEPOSIT,
          category: bonusCategory,
          title: bonusTitle,
          amount: bonusAmount,
          percentage:
            signupBonusType === 'SPORTSBOOK'
              ? new Decimal(settings.sportsbookBonusPercent)
              : new Decimal(settings.casinoBonusPercent),
          currency,
          status: BonusStatus.APPROVED,
          targetWallet: BonusTargetWallet.BONUS,
          requiresTurnover: true,
          turnoverMultiplier,
          wageringDeadline,
          maxBetAmount,
          minOdds,
          requiredEvents,
          transactionId: depositTransactionId,
          notes:
            signupBonusType === 'SPORTSBOOK'
              ? `Requirement: ${settings.sportsbookRequiredEvents} live events multi bet with min ${settings.sportsbookMinOdds} odds within ${settings.sportsbookRequiredDays} days`
              : `Requirement: ${settings.casinoWageringMultiplier}x wagering within ${settings.casinoWageringHours} hours, max bet ${settings.casinoMaxBetAmount} BDT`
        }
      });

      // Create bonus wallet if not exists and add bonus amount
      let bonusWallet = await tx.bonusWallet.findUnique({
        where: { userId }
      });

      if (!bonusWallet) {
        bonusWallet = await tx.bonusWallet.create({
          data: {
            userId,
            balance: bonusAmount,
            totalEarned: bonusAmount
          }
        });
      } else {
        await tx.bonusWallet.update({
          where: { userId },
          data: {
            balance: { increment: bonusAmount },
            totalEarned: { increment: bonusAmount }
          }
        });
      }

      // Create turnover requirement for tracking
      await tx.turnoverRequirement.create({
        data: {
          userId,
          depositTransactionId: depositTransactionId || bonus.id, // Use bonus ID if no deposit
          requiredAmount:
            signupBonusType === 'CASINO'
              ? bonusAmount.mul(turnoverMultiplier)
              : bonusAmount, // For sportsbook, turnover = bonus amount
          fulfilledAmount: new Decimal(0),
          multiplier:
            signupBonusType === 'CASINO' ? turnoverMultiplier.toNumber() : 1,
          currency,
          status: TurnoverStatus.PENDING,
          isBonusTurnover: true,
          // New fields for bonus tracking
          bonusCategory: signupBonusType, // 'SPORTSBOOK' or 'CASINO'
          expiresAt: wageringDeadline,
          // Sportsbook specific
          minDistinctEvents:
            signupBonusType === 'SPORTSBOOK' ? requiredEvents : 0,
          minOdds: signupBonusType === 'SPORTSBOOK' ? minOdds : null
        }
      });
    }
  });
}

export async function claimBonus(bonusId: string) {
  const userId = await getCurrentUserId();
  const now = new Date();

  // Atomically mark bonus as CLAIMED in one DB round-trip.
  // The WHERE clause (status=APPROVED + not expired) ensures only ONE concurrent
  // request can succeed — this eliminates the double-claim race condition.
  const locked = await prisma.bonus.updateMany({
    where: {
      id: bonusId,
      userId,
      status: BonusStatus.APPROVED,
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }]
    },
    data: {
      status: BonusStatus.CLAIMED,
      claimedAt: now
    }
  });

  if (locked.count === 0) {
    // Give a precise error: find out why it failed
    const existing = await prisma.bonus.findFirst({
      where: { id: bonusId, userId }
    });
    if (!existing) throw new Error('Bonus not found');
    if (existing.expiresAt && existing.expiresAt <= now)
      throw new Error('Bonus has expired');
    throw new Error('Bonus is not claimable or already claimed');
  }

  // Fetch the now-claimed bonus for wallet operations
  const bonus = await prisma.bonus.findUnique({ where: { id: bonusId } });
  if (!bonus) throw new Error('Bonus not found after claim');

  const amount = bonus.amount as Decimal;

  if (bonus.targetWallet === BonusTargetWallet.MAIN) {
    await prisma.$transaction(async (tx) => {
      const wallet = await getOrCreateMainWallet(userId);

      const transaction = await tx.transaction.create({
        data: {
          userId,
          walletId: wallet.id,
          amount,
          netAmount: amount,
          currency: bonus.currency,
          channel: Channel.SYSTEM,
          type: TransactionType.BONUS,
          status: TransactionStatus.SUCCESS,
          description: `Bonus claimed: ${bonus.title ?? bonus.type}`,
          metadata: {
            bonus
          }
        }
      });

      await tx.wallet.update({
        where: { id: wallet.id },
        data: {
          balance: {
            increment: amount
          }
        }
      });

      // Apply turnover immediately only when money hits main wallet directly
      if (bonus.requiresTurnover && bonus.turnoverMultiplier) {
        const multiplier = Number(bonus.turnoverMultiplier.toNumber());
        const effectiveMultiplier =
          Number.isFinite(multiplier) && multiplier > 0 ? multiplier : 1;

        const requiredAmount = amount.mul(new Decimal(effectiveMultiplier));

        await tx.turnoverRequirement.create({
          data: {
            userId,
            depositTransactionId: transaction.id,
            requiredAmount,
            isBonusTurnover: true,
            fulfilledAmount: new Decimal(0),
            multiplier: effectiveMultiplier,
            currency: bonus.currency,
            status: TurnoverStatus.PENDING
          }
        });
      }

      // Update the transaction ID on the bonus (status already set atomically above)
      await tx.bonus.update({
        where: { id: bonus.id },
        data: { transactionId: transaction.id }
      });
    });
  } else if (bonus.targetWallet === BonusTargetWallet.BONUS) {
    await prisma.$transaction(async (tx) => {
      const bonusWallet = await getOrCreateBonusWallet(userId);
      await tx.bonusWallet.update({
        where: { id: bonusWallet.id },
        data: {
          balance: {
            increment: amount
          },
          totalEarned: {
            increment: amount
          },
          lastRewardAt: new Date()
        }
      });
      // Bonus status already set atomically above; no second update needed
    });
  }

  // Revalidate bonus page & wallet views so UI updates immediately
  revalidatePath('/menu/bonuses');
  revalidatePath('/');

  return {
    success: true,
    message: 'Bonus claimed successfully'
  };
}

export async function transferBonusToMainWallet(formData: FormData) {
  const userId = await getCurrentUserId();

  const [wallet, bonusWallet, transferSettings] = await Promise.all([
    getOrCreateMainWallet(userId),
    getOrCreateBonusWallet(userId),
    getBonusTransferSettings()
  ]);

  if (bonusWallet.balance.lte(0)) {
    throw new Error('No bonus balance available to transfer');
  }

  // Condition: main wallet must be <= 50 BDT
  const mainBalance = wallet.balance;
  if (mainBalance.gt(new Decimal(50))) {
    throw new Error(
      'You can transfer bonus only when your main wallet balance is 50 BDT or less'
    );
  }

  const requestedAmountRaw = formData.get('amount') as string | null;
  let amountToTransfer = bonusWallet.balance;

  if (requestedAmountRaw) {
    const parsed = Number.parseFloat(requestedAmountRaw);
    if (!Number.isNaN(parsed) && parsed > 0) {
      const requested = new Decimal(parsed);
      if (requested.gt(bonusWallet.balance)) {
        throw new Error('Requested amount exceeds bonus wallet balance');
      }
      amountToTransfer = requested;
    }
  }

  await prisma.$transaction(async (tx) => {
    const updatedBonusWallet = await tx.bonusWallet.update({
      where: { id: bonusWallet.id },
      data: {
        balance: {
          decrement: amountToTransfer
        },
        totalTransferred: {
          increment: amountToTransfer
        },
        lastTransferAt: new Date()
      }
    });

    if (updatedBonusWallet.balance.lt(0)) {
      throw new Error('Bonus wallet balance cannot be negative');
    }

    const transaction = await tx.transaction.create({
      data: {
        userId,
        walletId: wallet.id,
        amount: amountToTransfer,
        netAmount: amountToTransfer,
        channel: Channel.SYSTEM,
        currency: wallet.currency,
        type: TransactionType.BONUS,
        status: TransactionStatus.SUCCESS,
        description: 'Transfer from Bonus Wallet to Main Wallet'
      }
    });

    await tx.wallet.update({
      where: { id: wallet.id },
      data: {
        balance: {
          increment: amountToTransfer
        }
      }
    });

    // Apply turnover only here (for Bonus → Main transfers),
    // based on global admin configuration.
    if (transferSettings.enabled && transferSettings.multiplier > 0) {
      const multiplier = transferSettings.multiplier;
      const requiredAmount = amountToTransfer.mul(new Decimal(multiplier));

      await tx.turnoverRequirement.create({
        data: {
          userId,
          depositTransactionId: transaction.id,
          requiredAmount,
          fulfilledAmount: new Decimal(0),
          multiplier,
          currency: wallet.currency,
          status: TurnoverStatus.PENDING,
          isBonusTurnover: true
        }
      });
    }
  });

  // Revalidate bonus page & wallet views so UI updates immediately
  revalidatePath('/menu/bonuses');
  revalidatePath('/');

  return {
    success: true,
    message: 'Bonus transferred to main wallet successfully'
  };
}

// Update signup bonus preference (only allowed before first deposit)
export async function updateSignupBonusPreference(formData: FormData) {
  const userId = await getCurrentUserId();

  // Check if user has made any deposits
  const hasDeposit = await prisma.transaction.findFirst({
    where: {
      userId,
      type: TransactionType.DEPOSIT,
      status: TransactionStatus.SUCCESS
    }
  });

  if (hasDeposit) {
    throw new Error('Cannot change bonus preference after making a deposit');
  }

  const signupBonus = formData.get('signupBonus') as string;
  const promoCode = formData.get('promoCode') as string | null;

  // Validate signup bonus type
  const validTypes = ['NONE', 'SPORTSBOOK', 'CASINO'];
  if (!validTypes.includes(signupBonus)) {
    throw new Error('Invalid bonus type');
  }

  // Update user's signup bonus preference
  await prisma.user.update({
    where: { id: userId },
    data: {
      selectedSignupBonus: signupBonus as any
    }
  });

  // Handle promo code if provided
  if (promoCode?.trim()) {
    const code = promoCode.trim().toUpperCase();
    const marketer = await prisma.affiliateMarketer.findFirst({
      where: { promoCode: code, status: 'ACTIVE' },
      select: { id: true, userId: true }
    });

    if (marketer && marketer.userId !== userId) {
      // Check if already linked
      const existingRef = await prisma.affiliateReferral.findUnique({
        where: { referredUserId: userId }
      });

      if (!existingRef) {
        await prisma.affiliateReferral.create({
          data: {
            marketerId: marketer.id,
            referredUserId: userId,
            promoCode: code
          }
        });
      }
    }
  }

  revalidatePath('/menu/bonuses');
  return { success: true };
}
