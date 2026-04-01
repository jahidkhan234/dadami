'use server';

import { prisma } from '@/lib/db';
import type {
  TurnoverRequirementSummary,
  TurnoverSummary
} from '@/types/turnover';
import {
  Currency,
  Prisma,
  PrismaClient,
  TurnoverLedgerType,
  TurnoverStatus
} from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

type DbClient = Prisma.TransactionClient | PrismaClient;

const TURNOVER_MULTIPLIER =
  Number.parseFloat(process.env.TURNOVER_MULTIPLIER ?? '1') || 1;

// Sportsbook bonus requirements (configurable from system settings)
const DEFAULT_MIN_DISTINCT_EVENTS = 5; // 5 live events in multi-bet
const DEFAULT_MIN_ODDS = 1.4; // Minimum odds per event

function getClient(tx?: DbClient) {
  return tx ?? prisma;
}

function toDecimal(value: Decimal | number | string) {
  return value instanceof Decimal ? value : new Decimal(value);
}

const zero = new Decimal(0);

// Type for sports bet metadata (from turbosports)
type SportsBetMetadata = {
  eventId: string;
  stage: 1 | 2; // 1=prematch, 2=live
  odds: number;
  discipline?: string;
  event?: string;
}[];

/**
 * Extract live events from sports bet metadata
 * Only counts events with stage=2 (live matches)
 * Returns array of event objects with odds
 */
function extractLiveEvents(metadata: any): { eventId: string; odds: number }[] {
  if (!metadata || !Array.isArray(metadata)) return [];

  const liveEvents: { eventId: string; odds: number }[] = [];
  for (const item of metadata) {
    // Only count live events (stage === 2)
    if (item?.eventId && item?.stage === 2) {
      liveEvents.push({
        eventId: String(item.eventId),
        odds: parseFloat(item.odds) || 1.0
      });
    }
  }

  return liveEvents;
}

/**
 * Check if bet is a valid sports live bet that counts for turnover
 * For SPORTSBOOK bonus: needs multi-bet with 5+ live events, each min 1.40 odds
 */
function isValidSportsBonusBet(
  metadata: any,
  minEvents: number = DEFAULT_MIN_DISTINCT_EVENTS,
  minOdds: number = DEFAULT_MIN_ODDS
): {
  valid: boolean;
  reason?: string;
  liveEvents: { eventId: string; odds: number }[];
} {
  if (!metadata || !Array.isArray(metadata)) {
    return { valid: false, reason: 'No bet metadata', liveEvents: [] };
  }

  const liveEvents = extractLiveEvents(metadata);

  // Check minimum events (multi-bet requirement)
  if (liveEvents.length < minEvents) {
    return {
      valid: false,
      reason: `Need ${minEvents} live events in multi-bet, got ${liveEvents.length}`,
      liveEvents
    };
  }

  // Check minimum odds for each event
  const lowOddsEvents = liveEvents.filter((e) => e.odds < minOdds);
  if (lowOddsEvents.length > 0) {
    return {
      valid: false,
      reason: `All events must have min ${minOdds} odds. ${lowOddsEvents.length} events have lower odds`,
      liveEvents
    };
  }

  return { valid: true, liveEvents };
}

export async function ensureTurnoverRequirementForDeposit(params: {
  tx?: Prisma.TransactionClient;
  deposit: {
    id: string;
    userId: string | null;
    amount: Decimal;
    currency: Currency;
  };
}): Promise<void> {
  const { deposit, tx } = params;
  if (!deposit.userId) return;

  const client = getClient(tx);
  const multiplier =
    Number.isFinite(TURNOVER_MULTIPLIER) && TURNOVER_MULTIPLIER > 0
      ? TURNOVER_MULTIPLIER
      : 1;
  const requiredAmount = deposit.amount.mul(new Decimal(multiplier));

  await client.turnoverRequirement.upsert({
    where: { depositTransactionId: deposit.id },
    update: {},
    create: {
      userId: deposit.userId,
      depositTransactionId: deposit.id,
      requiredAmount,
      fulfilledAmount: zero,
      multiplier,
      currency: deposit.currency
    }
  });
}

/**
 * Apply turnover progress for SPORTSBOOK bonus
 * Requirements:
 * - Multi-bet (accumulator/parlay) with 5+ live events
 * - Each event must have min 1.40 odds
 * - Complete within 7 days
 */
export async function applySportsbookBonusTurnover(params: {
  tx?: Prisma.TransactionClient;
  userId: string;
  wagerAmount: Decimal | number;
  transactionId: string;
  sourceReference?: string | null;
  metadata?: any; // Sports bet metadata from turbosports
}): Promise<{ success: boolean; message: string }> {
  const { tx, userId, transactionId, sourceReference, metadata } = params;
  const wagerAmount = toDecimal(params.wagerAmount);

  if (!userId || wagerAmount.lte(0)) {
    return { success: false, message: 'Invalid user or amount' };
  }

  const client = getClient(tx);

  // Find active SPORTSBOOK bonus turnover requirement
  const requirement = await client.turnoverRequirement.findFirst({
    where: {
      userId,
      status: TurnoverStatus.PENDING,
      isBonusTurnover: true,
      bonusCategory: 'SPORTSBOOK',
      expiresAt: { gte: new Date() }
    },
    orderBy: { createdAt: 'asc' }
  });

  if (!requirement) {
    return { success: false, message: 'No active sportsbook bonus turnover' };
  }

  // Get settings from requirement or use defaults
  const minEvents =
    requirement.minDistinctEvents ?? DEFAULT_MIN_DISTINCT_EVENTS;
  const minOdds = requirement.minOdds?.toNumber() ?? DEFAULT_MIN_ODDS;

  // Validate bet meets sportsbook bonus requirements
  const validation = isValidSportsBonusBet(metadata, minEvents, minOdds);

  if (!validation.valid) {
    console.log('[Turnover] Sportsbook bet rejected:', validation.reason);
    return { success: false, message: validation.reason || 'Invalid bet' };
  }

  // This is a valid multi-bet with 5+ live events, each with 1.40+ odds
  // Mark the requirement as fulfilled (one valid multi-bet completes it)
  const required = toDecimal(requirement.requiredAmount);
  const fulfilled = toDecimal(requirement.fulfilledAmount);
  const applied = wagerAmount;

  // Get unique event IDs from this multi-bet
  const newEventIds = validation.liveEvents.map((e) => e.eventId);
  const currentEventIds: string[] = Array.isArray(requirement.distinctEventIds)
    ? (requirement.distinctEventIds as string[])
    : [];
  const mergedEventIds = [...new Set([...currentEventIds, ...newEventIds])];

  // Check if requirement is fulfilled
  // For sportsbook: single valid multi-bet completes it
  const isComplete = validation.liveEvents.length >= minEvents;

  await client.turnoverRequirement.update({
    where: { id: requirement.id },
    data: {
      fulfilledAmount: { increment: applied },
      distinctEventIds: mergedEventIds,
      distinctEventsCount: mergedEventIds.length,
      multiBetDelivered: true,
      ...(isComplete
        ? { status: TurnoverStatus.COMPLETED, completedAt: new Date() }
        : {})
    }
  });

  // Create ledger entry for tracking
  await client.turnoverLedger.create({
    data: {
      requirementId: requirement.id,
      transactionId,
      sourceTransactionId: sourceReference ?? transactionId,
      amount: applied,
      entryType: TurnoverLedgerType.WAGER,
      eventsInBet: validation.liveEvents.length,
      odds: new Decimal(
        validation.liveEvents.reduce((sum, e) => sum * e.odds, 1)
      ) // Combined odds
    }
  });

  return {
    success: true,
    message: isComplete
      ? 'Sportsbook bonus turnover completed!'
      : `Valid multi-bet placed with ${validation.liveEvents.length} live events`
  };
}

/**
 * Apply turnover progress for CASINO bonus
 * Requirements:
 * - 35x wagering of bonus amount
 * - Max bet 416 BDT per wager
 * - Complete within 72 hours
 */
export async function applyCasinoBonusTurnover(params: {
  tx?: Prisma.TransactionClient;
  userId: string;
  wagerAmount: Decimal | number;
  transactionId: string;
  sourceReference?: string | null;
}): Promise<{ success: boolean; message: string }> {
  const { tx, userId, transactionId, sourceReference } = params;
  const wagerAmount = toDecimal(params.wagerAmount);

  if (!userId || wagerAmount.lte(0)) {
    return { success: false, message: 'Invalid user or amount' };
  }

  const client = getClient(tx);

  // Find active CASINO bonus turnover requirement
  const requirement = await client.turnoverRequirement.findFirst({
    where: {
      userId,
      status: TurnoverStatus.PENDING,
      isBonusTurnover: true,
      bonusCategory: 'CASINO',
      expiresAt: { gte: new Date() }
    },
    orderBy: { createdAt: 'asc' }
  });

  if (!requirement) {
    return { success: false, message: 'No active casino bonus turnover' };
  }

  // Apply wager to turnover
  const required = toDecimal(requirement.requiredAmount);
  const fulfilled = toDecimal(requirement.fulfilledAmount);
  const need = required.sub(fulfilled);

  if (need.lte(0)) {
    return { success: false, message: 'Turnover already completed' };
  }

  const applied = Decimal.min(wagerAmount, need);
  const isComplete = fulfilled.add(applied).gte(required);

  await client.turnoverRequirement.update({
    where: { id: requirement.id },
    data: {
      fulfilledAmount: { increment: applied },
      ...(isComplete
        ? { status: TurnoverStatus.COMPLETED, completedAt: new Date() }
        : {})
    }
  });

  // Create ledger entry
  await client.turnoverLedger.create({
    data: {
      requirementId: requirement.id,
      transactionId,
      sourceTransactionId: sourceReference ?? transactionId,
      amount: applied,
      entryType: TurnoverLedgerType.WAGER
    }
  });

  const remainingAmount = need.sub(applied);
  return {
    success: true,
    message: isComplete
      ? 'Casino bonus turnover completed!'
      : `Turnover progress: ${remainingAmount.toFixed(2)} BDT remaining`
  };
}

/**
 * Main turnover progress function - routes to appropriate handler based on bet type
 */
export async function applyTurnoverProgress(params: {
  tx?: Prisma.TransactionClient;
  userId: string;
  wagerAmount: Decimal | number;
  transactionId: string;
  sourceReference?: string | null;
  metadata?: any; // Sports bet metadata from turbosports
  isCasinoBet?: boolean; // True if this is a casino game bet
}): Promise<void> {
  const { tx, userId, transactionId, sourceReference, metadata, isCasinoBet } =
    params;
  let remaining = toDecimal(params.wagerAmount);

  if (!userId || remaining.lte(0)) return;

  const client = getClient(tx);

  // Check for active bonus turnover requirements
  const bonusRequirement = await client.turnoverRequirement.findFirst({
    where: {
      userId,
      status: TurnoverStatus.PENDING,
      isBonusTurnover: true,
      expiresAt: { gte: new Date() }
    }
  });

  // If user has active bonus turnover, route to appropriate handler
  if (bonusRequirement) {
    if (bonusRequirement.bonusCategory === 'SPORTSBOOK' && !isCasinoBet) {
      // Sportsbook bonus - only sports bets count
      await applySportsbookBonusTurnover({
        tx,
        userId,
        wagerAmount: remaining,
        transactionId,
        sourceReference,
        metadata
      });
      return;
    } else if (bonusRequirement.bonusCategory === 'CASINO' && isCasinoBet) {
      // Casino bonus - only casino bets count
      await applyCasinoBonusTurnover({
        tx,
        userId,
        wagerAmount: remaining,
        transactionId,
        sourceReference
      });
      return;
    }
    // If bet type doesn't match bonus category, skip (don't count towards turnover)
    if (bonusRequirement.bonusCategory) {
      console.log(
        `[Turnover] Skipping - bet type doesn't match bonus category (${bonusRequirement.bonusCategory})`
      );
      return;
    }
  }

  // Regular deposit turnover (not bonus related)
  // Only sports live bets count for regular turnover
  if (isCasinoBet) {
    console.log(
      '[Turnover] Skipping casino bet - only live sports bets count for deposit turnover'
    );
    return;
  }

  // Check if this is a valid live sports bet
  if (!metadata || !Array.isArray(metadata)) {
    console.log('[Turnover] Skipping - no metadata for sports bet');
    return;
  }

  const liveEvents = extractLiveEvents(metadata);
  if (liveEvents.length === 0) {
    console.log('[Turnover] Skipping - no live events in bet');
    return;
  }

  // Apply to regular deposit turnover requirements
  const pendingRequirements = await client.turnoverRequirement.findMany({
    where: {
      userId,
      status: TurnoverStatus.PENDING,
      isBonusTurnover: false
    },
    orderBy: { createdAt: 'asc' }
  });

  for (const requirement of pendingRequirements) {
    if (remaining.lte(0)) break;

    const required = toDecimal(requirement.requiredAmount);
    const fulfilled = toDecimal(requirement.fulfilledAmount);
    const need = required.sub(fulfilled);
    if (need.lte(0)) continue;

    const applied = Decimal.min(remaining, need);
    const newEventIds = liveEvents.map((e) => e.eventId);

    const currentEventIds: string[] = Array.isArray(
      requirement.distinctEventIds
    )
      ? (requirement.distinctEventIds as string[])
      : [];
    const mergedEventIds = [...new Set([...currentEventIds, ...newEventIds])];
    const newDistinctCount = mergedEventIds.length;

    const amountComplete = fulfilled.add(applied).gte(required);
    const minEvents =
      requirement.minDistinctEvents ?? DEFAULT_MIN_DISTINCT_EVENTS;
    const eventsComplete = newDistinctCount >= minEvents;
    const isComplete = amountComplete && eventsComplete;

    await client.turnoverRequirement.update({
      where: { id: requirement.id },
      data: {
        fulfilledAmount: { increment: applied },
        distinctEventIds: mergedEventIds,
        distinctEventsCount: newDistinctCount,
        ...(isComplete
          ? { status: TurnoverStatus.COMPLETED, completedAt: new Date() }
          : {})
      }
    });

    // Create ledger entry
    await client.turnoverLedger.create({
      data: {
        requirementId: requirement.id,
        transactionId,
        sourceTransactionId: sourceReference ?? transactionId,
        amount: applied,
        entryType: TurnoverLedgerType.WAGER,
        eventsInBet: liveEvents.length
      }
    });

    remaining = remaining.sub(applied);
  }
}

export async function revertTurnoverProgress(params: {
  tx?: Prisma.TransactionClient;
  betTransactionId: string;
}): Promise<void> {
  const { tx, betTransactionId } = params;
  const client = getClient(tx);

  const ledgerEntries = await client.turnoverLedger.findMany({
    where: {
      transactionId: betTransactionId,
      entryType: TurnoverLedgerType.WAGER
    },
    include: {
      requirement: true
    }
  });

  if (!ledgerEntries.length) return;

  // Group entries by requirement
  const requirementUpdates = new Map<
    string,
    {
      requirement: (typeof ledgerEntries)[0]['requirement'];
      totalDecrement: Decimal;
      eventIdsToRemove: Set<string>;
    }
  >();

  for (const entry of ledgerEntries) {
    const existing = requirementUpdates.get(entry.requirementId);
    if (existing) {
      existing.totalDecrement = existing.totalDecrement.add(
        toDecimal(entry.amount)
      );
      if (entry.eventId) {
        existing.eventIdsToRemove.add(entry.eventId);
      }
    } else {
      requirementUpdates.set(entry.requirementId, {
        requirement: entry.requirement,
        totalDecrement: toDecimal(entry.amount),
        eventIdsToRemove: new Set(entry.eventId ? [entry.eventId] : [])
      });
    }
  }

  for (const [requirementId, data] of requirementUpdates) {
    const { requirement, totalDecrement, eventIdsToRemove } = data;

    // Calculate new fulfilled amount
    const currentFulfilled = toDecimal(requirement.fulfilledAmount);
    const newFulfilled = currentFulfilled.sub(totalDecrement);
    const normalizedFulfilled = newFulfilled.lt(0) ? zero : newFulfilled;

    // Recalculate distinct events by getting all remaining WAGER entries
    // (excluding the ones being reverted) for this requirement
    const remainingEntries = await client.turnoverLedger.findMany({
      where: {
        requirementId,
        entryType: TurnoverLedgerType.WAGER,
        transactionId: { not: betTransactionId },
        eventId: { not: null }
      },
      select: { eventId: true }
    });

    // Get unique event IDs from remaining entries
    const remainingEventIds = [
      ...new Set(
        remainingEntries
          .map((e) => e.eventId)
          .filter((id): id is string => id !== null)
      )
    ];
    const newDistinctCount = remainingEventIds.length;

    // Check if still complete (both amount and events requirements)
    const amountComplete = normalizedFulfilled.gte(
      toDecimal(requirement.requiredAmount)
    );
    const eventsComplete =
      newDistinctCount >=
      (requirement.minDistinctEvents || DEFAULT_MIN_DISTINCT_EVENTS);
    const isStillComplete = amountComplete && eventsComplete;

    await client.turnoverRequirement.update({
      where: { id: requirementId },
      data: {
        fulfilledAmount: normalizedFulfilled,
        distinctEventIds: remainingEventIds,
        distinctEventsCount: newDistinctCount,
        status: isStillComplete
          ? TurnoverStatus.COMPLETED
          : TurnoverStatus.PENDING,
        completedAt: isStillComplete
          ? (requirement.completedAt ?? new Date())
          : null
      }
    });

    // Create adjustment ledger entry
    await client.turnoverLedger.create({
      data: {
        requirementId,
        transactionId: betTransactionId,
        sourceTransactionId:
          ledgerEntries.find((e) => e.requirementId === requirementId)
            ?.sourceTransactionId ?? betTransactionId,
        amount: totalDecrement.mul(-1),
        entryType: TurnoverLedgerType.ADJUSTMENT
      }
    });
  }
}

export async function getTurnoverSummaryByUserId(
  userId: string
): Promise<TurnoverSummary> {
  const requirements = await prisma.turnoverRequirement.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: {
      depositTransaction: {
        select: {
          id: true,
          amount: true,
          channel: true,
          description: true,
          createdAt: true
        }
      }
    }
  });

  let totalRequired = zero;
  let totalFulfilled = zero;
  let pendingCount = 0;
  let completedCount = 0;

  const sortedRequirements = requirements.sort((a, b) => {
    if (a.status === b.status) {
      return b.createdAt.getTime() - a.createdAt.getTime();
    }

    if (a.status === TurnoverStatus.PENDING) return -1;
    if (b.status === TurnoverStatus.PENDING) return 1;
    if (a.status === TurnoverStatus.COMPLETED) return -1;
    if (b.status === TurnoverStatus.COMPLETED) return 1;

    return 0;
  });

  const mappedRequirements = sortedRequirements.map((req) => {
    const required = toDecimal(req.requiredAmount);
    const fulfilled = toDecimal(req.fulfilledAmount);
    // Only PENDING requirements block withdrawals — CANCELLED ones are ignored
    if (req.status === TurnoverStatus.PENDING) {
      totalRequired = totalRequired.add(required);
      totalFulfilled = totalFulfilled.add(fulfilled);
      pendingCount += 1;
    } else if (req.status === TurnoverStatus.COMPLETED) {
      completedCount += 1;
    }

    const remaining = required.sub(fulfilled);
    const distinctEventsCount = req.distinctEventsCount ?? 0;
    const minDistinctEvents =
      req.minDistinctEvents ?? DEFAULT_MIN_DISTINCT_EVENTS;
    const eventsRemaining = Math.max(
      0,
      minDistinctEvents - distinctEventsCount
    );

    return {
      id: req.id,
      status: req.status,
      isBonusTurnover: req.isBonusTurnover ?? false,
      requiredAmount: Number(required.toFixed(2)),
      fulfilledAmount: Number(fulfilled.toFixed(2)),
      remainingAmount: Number((remaining.lt(0) ? zero : remaining).toFixed(2)),
      multiplier: req.multiplier,
      currency: req.currency,
      createdAt: req.createdAt.toISOString(),
      completedAt: req.completedAt ? req.completedAt.toISOString() : null,
      // Distinct events tracking
      distinctEventsCount,
      minDistinctEvents,
      eventsRemaining,
      deposit: {
        id: req.depositTransaction?.id ?? '',
        amount: Number(
          req.depositTransaction?.amount?.toFixed(2) ?? required.toFixed(2)
        ),
        channel: req.depositTransaction?.channel ?? null,
        createdAt: req.depositTransaction?.createdAt.toISOString() ?? '',
        description: req.depositTransaction?.description ?? null
      }
    };
  });

  const nextRequirement =
    mappedRequirements.find((req) => req.status === TurnoverStatus.PENDING) ??
    null;

  const remainingAmount = totalRequired.sub(totalFulfilled);

  // Calculate total distinct events for pending requirements
  const totalDistinctEvents = nextRequirement?.distinctEventsCount ?? 0;
  const minDistinctEventsRequired =
    nextRequirement?.minDistinctEvents ?? DEFAULT_MIN_DISTINCT_EVENTS;

  return {
    totalRequired: Number(totalRequired.toFixed(2)),
    fulfilledAmount: Number(totalFulfilled.toFixed(2)),
    remainingAmount: Number(
      (remainingAmount.lt(0) ? zero : remainingAmount).toFixed(2)
    ),
    completedCount,
    pendingCount,
    // Distinct events summary
    totalDistinctEvents,
    minDistinctEventsRequired,
    requirements: mappedRequirements,
    nextRequirement
  };
}

export async function getPendingTurnoverInfo(userId: string): Promise<{
  remainingAmount: number;
  nextRequirement: TurnoverRequirementSummary | null;
}> {
  const summary = await getTurnoverSummaryByUserId(userId);
  return {
    remainingAmount: summary.remainingAmount,
    nextRequirement: summary.nextRequirement
  };
}
