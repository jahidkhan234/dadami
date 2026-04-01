'use server';

import { prisma } from '@/lib/db';
import {
  Channel,
  Currency,
  Prisma,
  TransactionStatus,
  TransactionType
} from '@prisma/client';
import { auth } from 'auth';

export type BetHistoryItem = {
  id: string;
  type: TransactionType;
  status: TransactionStatus;
  amount: number;
  currency: Currency;
  channel: Channel | null;
  description: string | null;
  metadata: Prisma.JsonValue | null;
  gameUuid: string | null;
  roundId: string | null;
  createdAt: string;
};

const BET_TRANSACTION_TYPES: TransactionType[] = [
  TransactionType.BET,
  TransactionType.WIN,
  TransactionType.REFUND,
  TransactionType.ROLLBACK
];

type BetHistoryFilters = {
  kind?: 'ALL' | 'BET' | 'RESULT' | 'REFUND';
  provider?: Channel | 'CASINO' | 'SPORTS';
  limit?: number;
};

export async function getUserBetHistory(filters?: BetHistoryFilters) {
  const session = await auth();

  if (!session?.user?.id) {
    return { success: false as const, error: 'Unauthorized', bets: [] };
  }

  const limit = Math.min(filters?.limit ?? 40, 100);

  // Filter by last 7 days
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const where: Prisma.TransactionWhereInput = {
    userId: session.user.id,
    type: { in: BET_TRANSACTION_TYPES },
    createdAt: {
      gte: sevenDaysAgo
    },
    NOT: {
      OR: [
        { AND: [{ type: TransactionType.WIN }, { amount: 0 }] },
        { AND: [{ type: TransactionType.REFUND }, { amount: 0 }] },
        { AND: [{ type: TransactionType.ROLLBACK }, { amount: 0 }] }
      ]
    }
  };

  if (filters?.kind && filters.kind !== 'ALL') {
    switch (filters.kind) {
      case 'BET':
        where.type = TransactionType.BET;
        break;
      case 'RESULT':
        where.type = TransactionType.WIN;
        break;
      case 'REFUND':
        where.type = { in: [TransactionType.REFUND, TransactionType.ROLLBACK] };
        break;
      default:
        break;
    }
  }

  if (
    filters?.provider &&
    filters.provider !== 'CASINO' &&
    filters.provider !== 'SPORTS'
  ) {
    where.channel = filters.provider;
  }

  const bets = await prisma.transaction.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: limit
  });

  const mapped: BetHistoryItem[] = bets.map((bet) => ({
    id: bet.id,
    type: bet.type,
    status: bet.status,
    amount: bet.amount.toNumber(),
    currency: bet.currency,
    channel: bet.channel ?? null,
    description: bet.description,
    metadata: bet.metadata,
    gameUuid: bet.gameUuid,
    roundId: bet.roundId,
    createdAt: bet.createdAt.toISOString()
  }));

  return {
    success: true as const,
    bets: mapped
  };
}
