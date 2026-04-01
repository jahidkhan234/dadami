import { prisma } from '@/lib/db';
import { searchParamsCache } from '@/lib/searchparams';
import type { Prisma } from '@prisma/client';

import { SessionHistoryTable } from './history-table';
import type { SessionHistoryRow, SessionTransaction } from './session-types';

const ACTIVE_STATUS_VALUES = ['active', 'running'];

const STATUS_MAPPING: Record<string, string[]> = {
  active: ['active', 'running'],
  completed: ['completed'],
  timeout: ['expired', 'timeout'],
  terminated: ['terminated'],
  archived: ['archived']
};

export async function SessionHistoryListing() {
  const pageParam = searchParamsCache.get('page') ?? 1;
  const perPageParam = searchParamsCache.get('perPage') ?? 10;
  const statusFilter = (searchParamsCache.get('sessionStatus') ??
    []) as string[];
  const gameFilter = searchParamsCache.get('sessionGame') ?? '';
  const playerQuery = searchParamsCache.get('sessionPlayer') ?? '';
  const dateFrom = searchParamsCache.get('sessionDateFrom');
  const dateTo = searchParamsCache.get('sessionDateTo');
  const sortState = searchParamsCache.get('sort');

  const page = Math.max(1, Number(pageParam) || 1);
  const perPage = Math.max(1, Number(perPageParam) || 10);
  const skip = (page - 1) * perPage;

  const where: Prisma.GameSessionWhereInput = {};

  if (statusFilter.length) {
    const statuses = statusFilter.flatMap(
      (status) => STATUS_MAPPING[status] ?? []
    );
    if (statuses.length) {
      where.status = { in: statuses };
    }
  } else {
    where.status = { notIn: ACTIVE_STATUS_VALUES };
  }

  if (gameFilter) {
    where.gameUuid = gameFilter;
  }

  const searchTerm = playerQuery.trim();
  if (searchTerm) {
    where.user = {
      OR: [
        { name: { contains: searchTerm, mode: 'insensitive' } },
        { email: { contains: searchTerm, mode: 'insensitive' } },
        { username: { contains: searchTerm, mode: 'insensitive' } }
      ]
    };
  }

  if (dateFrom || dateTo) {
    const dateFilter: Prisma.DateTimeFilter = {};
    if (dateFrom) {
      const value = new Date(Number(dateFrom));
      if (!Number.isNaN(value.getTime())) {
        dateFilter.gte = value;
      }
    }
    if (dateTo) {
      const value = new Date(Number(dateTo));
      if (!Number.isNaN(value.getTime())) {
        dateFilter.lte = value;
      }
    }
    if (Object.keys(dateFilter).length) {
      where.createdAt = dateFilter;
    }
  }

  const buildOrderBy = (): Prisma.GameSessionOrderByWithRelationInput => {
    if (!Array.isArray(sortState) || sortState.length === 0) {
      return { createdAt: 'desc' };
    }

    const { id, desc } = sortState[0] ?? {};
    const direction = desc ? 'desc' : 'asc';

    switch (id) {
      case 'player':
        return {
          user: { name: direction }
        } as Prisma.GameSessionOrderByWithRelationInput;
      case 'game':
        return {
          gameUuid: direction
        } as Prisma.GameSessionOrderByWithRelationInput;
      case 'startedAt':
        return { createdAt: direction };
      case 'endedAt':
        return {
          completedAt: direction
        } as Prisma.GameSessionOrderByWithRelationInput;
      case 'status':
        return {
          status: direction
        } as Prisma.GameSessionOrderByWithRelationInput;
      default:
        return { createdAt: 'desc' };
    }
  };

  const orderBy = buildOrderBy();

  const [sessionsRaw, totalItems] = await Promise.all([
    prisma.gameSession.findMany({
      where,
      orderBy,
      skip,
      take: perPage,
      select: {
        id: true,
        sessionId: true,
        status: true,
        currency: true,
        createdAt: true,
        expiresAt: true,
        completedAt: true,
        userId: true,
        gameUuid: true,
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            email: true
          }
        }
      }
    }),
    prisma.gameSession.count({ where })
  ]);

  const gameUuids = Array.from(
    new Set(sessionsRaw.map((session) => session.gameUuid))
  );

  const games = gameUuids.length
    ? await prisma.game.findMany({
        where: { uuid: { in: gameUuids } },
        select: {
          uuid: true,
          name: true,
          provider: true
        }
      })
    : [];

  const gameMap = new Map(games.map((game) => [game.uuid, game]));

  const sessionIds = sessionsRaw.map((session) => session.id);

  const [transactionCounts, transactions] = await Promise.all([
    sessionIds.length
      ? prisma.transaction.groupBy({
          by: ['gameSessionId'],
          _count: { _all: true },
          where: { gameSessionId: { in: sessionIds } }
        })
      : Promise.resolve([]),
    sessionIds.length
      ? prisma.transaction.findMany({
          where: { gameSessionId: { in: sessionIds } },
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            type: true,
            status: true,
            amount: true,
            createdAt: true,
            description: true,
            gameSessionId: true
          }
        })
      : Promise.resolve([])
  ]);

  const transactionMap = new Map<string, SessionTransaction[]>();
  const countMap = new Map<string, number>(
    transactionCounts.map((group) => [group.gameSessionId, group._count._all])
  );

  for (const transaction of transactions) {
    const list = transactionMap.get(transaction.gameSessionId) ?? [];
    if (list.length < 10) {
      list.push({
        id: transaction.id,
        type: transaction.type,
        status: transaction.status,
        amount: transaction.amount ? Number(transaction.amount) : null,
        createdAt: transaction.createdAt,
        description: transaction.description
      });
      transactionMap.set(transaction.gameSessionId, list);
    }
  }

  const histories: SessionHistoryRow[] = sessionsRaw.map((session) => {
    const transactions = transactionMap.get(session.id) ?? [];
    const totalTransactions = countMap.get(session.id) ?? transactions.length;
    const durationMs = session.completedAt
      ? session.completedAt.getTime() - session.createdAt.getTime()
      : null;

    const game = gameMap.get(session.gameUuid) ?? {
      uuid: session.gameUuid,
      name: 'Unknown game',
      provider: null
    };

    return {
      id: session.id,
      sessionId: session.sessionId,
      status: session.status,
      currency: session.currency,
      createdAt: session.createdAt,
      expiresAt: session.expiresAt,
      completedAt: session.completedAt,
      lastActivityAt: session.completedAt ?? session.expiresAt,
      user: session.user,
      game,
      transactions,
      totalTransactions,
      durationMs
    };
  });

  return (
    <SessionHistoryTable
      sessions={histories}
      totalItems={totalItems}
      pageSize={perPage}
    />
  );
}
