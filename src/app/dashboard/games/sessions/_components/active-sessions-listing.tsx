import { prisma } from '@/lib/db';
import { ActiveSessionsTable } from './active-sessions-table';
import type { ActiveSessionRow, SessionTransaction } from './session-types';

const ACTIVE_STATUSES = ['active', 'running'];

export async function ActiveSessionsListing() {
  const sessionsRaw = await prisma.gameSession.findMany({
    where: {
      status: { in: ACTIVE_STATUSES }
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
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
  });

  const gameUuids = Array.from(
    new Set(
      sessionsRaw
        .map((session) => session.gameUuid)
        .filter((uuid): uuid is string => Boolean(uuid))
    )
  );

  const sessionIds = sessionsRaw.map((session) => session.id);

  const [transactionGroups, recentTransactions, games] = await Promise.all([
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
      : Promise.resolve([]),
    gameUuids.length
      ? prisma.game.findMany({
          where: { uuid: { in: gameUuids } },
          select: { uuid: true, name: true, provider: true }
        })
      : Promise.resolve([])
  ]);

  const gameMap = new Map(games.map((game) => [game.uuid, game]));

  const groupedTransactions = new Map<string, SessionTransaction[]>();
  const latestActivity = new Map<string, Date>();

  for (const transaction of recentTransactions) {
    if (!transaction.gameSessionId) continue;
    const list = groupedTransactions.get(transaction.gameSessionId) ?? [];
    if (list.length < 10) {
      list.push({
        id: transaction.id,
        type: transaction.type,
        status: transaction.status,
        amount: transaction.amount ? Number(transaction.amount) : null,
        createdAt: transaction.createdAt,
        description: transaction.description
      });
      groupedTransactions.set(transaction.gameSessionId, list);
    }
    if (!latestActivity.has(transaction.gameSessionId)) {
      latestActivity.set(transaction.gameSessionId, transaction.createdAt);
    }
  }

  const transactionCountMap = new Map(
    transactionGroups
      .filter((group) => Boolean(group.gameSessionId))
      .map((group) => [group.gameSessionId as string, group._count._all])
  );

  const now = new Date();

  const sessions: ActiveSessionRow[] = sessionsRaw.map((session) => {
    const gameKey = session.gameUuid ?? '';
    const game = gameMap.get(gameKey) ?? {
      uuid: gameKey,
      name: 'Unknown game',
      provider: null
    };
    const lastActivity =
      latestActivity.get(session.id) ??
      session.completedAt ??
      session.createdAt;
    const transactions = groupedTransactions.get(session.id) ?? [];
    const totalTransactions =
      transactionCountMap.get(session.id) ?? transactions.length;
    const durationMs = now.getTime() - session.createdAt.getTime();
    const durationMinutes = durationMs / (1000 * 60);

    return {
      id: session.id,
      sessionId: session.sessionId,
      status: session.status,
      currency: session.currency,
      createdAt: session.createdAt,
      expiresAt: session.expiresAt,
      completedAt: session.completedAt,
      lastActivityAt: lastActivity,
      user: session.user,
      game,
      transactions,
      totalTransactions,
      durationMs,
      isLongRunning: durationMinutes > 120
    };
  });

  return (
    <ActiveSessionsTable
      sessions={sessions}
      refreshedAt={new Date().toISOString()}
    />
  );
}
