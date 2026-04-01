import { prisma } from '@/lib/db';
import type { Game, Prisma } from '@prisma/client';
import {
  differenceInMilliseconds,
  endOfDay,
  format,
  startOfDay,
  subDays
} from 'date-fns';

export type GameAnalyticsParams = {
  startDate?: string | null;
  endDate?: string | null;
  provider?: string | null;
  type?: string | null;
  includeInactive?: boolean;
};

export type AnalyticsOverview = {
  totalGames: number;
  activeGames: number;
  totalViews: number;
  totalPlays: number;
  totalFavorites: number;
  totalRevenue: number | null;
  averageSessionDuration: number | null;
  viewToPlayConversion: number | null;
  averagePlaysPerGame: number | null;
};

export type AnalyticsTopGame = {
  uuid: string;
  name: string;
  provider: string;
  type: string | null;
  imageUrl: string | null;
  viewCount: number;
  playCount: number;
  favoriteCount: number;
};

export type ProviderAggregate = {
  provider: string;
  gamesCount: number;
  totalViews: number;
  totalPlays: number;
  totalFavorites: number;
};

export type TypeAggregate = {
  type: string;
  gamesCount: number;
  totalViews: number;
  totalPlays: number;
};

export type TimeSeriesPoint = {
  date: string;
  value: number;
};

export type GameAnalyticsData = {
  range: { startDate: string; endDate: string };
  overview: AnalyticsOverview;
  topGames: {
    byViews: AnalyticsTopGame[];
    byPlays: AnalyticsTopGame[];
    byFavorites: AnalyticsTopGame[];
    leastPopular: AnalyticsTopGame[];
  };
  providerStats: ProviderAggregate[];
  typeStats: TypeAggregate[];
  charts: {
    playsOverTime: TimeSeriesPoint[];
    viewsOverTime: TimeSeriesPoint[];
    revenueOverTime: TimeSeriesPoint[];
    topPlays: { name: string; plays: number }[];
    topViews: { name: string; views: number }[];
  };
  engagement: {
    totalFavorites: number;
    averageFavoritesPerGame: number | null;
    mostFavorited: AnalyticsTopGame[];
  };
  performance: {
    mostPopular: AnalyticsTopGame[];
    leastPopular: AnalyticsTopGame[];
  };
  baseGames: AnalyticsTopGame[];
};

export async function getGameAnalytics(
  params: GameAnalyticsParams = {}
): Promise<GameAnalyticsData> {
  const endDate = params.endDate ? new Date(params.endDate) : new Date();
  const startDate = params.startDate
    ? new Date(params.startDate)
    : subDays(endDate, 6);

  const rangeStart = startOfDay(startDate);
  const rangeEnd = endOfDay(endDate);

  const includeInactive = params.includeInactive ?? false;

  const gameWhere: Prisma.GameWhereInput = {};
  if (!includeInactive) {
    gameWhere.isActive = true;
  }
  if (params.provider) {
    gameWhere.provider = params.provider;
  }
  if (params.type) {
    gameWhere.type = params.type;
  }

  const games = await prisma.game.findMany({
    where: gameWhere,
    select: {
      uuid: true,
      name: true,
      provider: true,
      type: true,
      imageUrl: true,
      viewCount: true,
      playCount: true,
      favoriteCount: true,
      isActive: true,
      createdAt: true
    }
  });

  const baseGames = games.map((game) => toTopGame(game));

  const totalGames = includeInactive
    ? await prisma.game.count()
    : await prisma.game.count({ where: { isActive: true } });
  const activeGames = await prisma.game.count({ where: { isActive: true } });

  const totalViews = games.reduce((sum, game) => sum + game.viewCount, 0);
  const totalPlays = games.reduce((sum, game) => sum + game.playCount, 0);
  const totalFavorites = games.reduce(
    (sum, game) => sum + game.favoriteCount,
    0
  );

  const averagePlaysPerGame = games.length ? totalPlays / games.length : null;

  const viewToPlayConversion = totalViews
    ? (totalPlays / totalViews) * 100
    : null;

  const filteredGameUuids = games.map((game) => game.uuid);

  const sessions = filteredGameUuids.length
    ? await prisma.gameSession.findMany({
        where: {
          gameUuid: { in: filteredGameUuids },
          createdAt: {
            gte: rangeStart,
            lte: rangeEnd
          }
        },
        select: {
          id: true,
          gameUuid: true,
          createdAt: true,
          completedAt: true
        }
      })
    : [];

  const playsOverTime = buildTimeSeries(sessions, (item) => item.createdAt);
  const viewsOverTime = playsOverTime;
  const revenueOverTime = playsOverTime.map((point) => ({
    date: point.date,
    value: 0
  }));

  const sessionDurations = sessions
    .filter((session) => session.completedAt)
    .map((session) =>
      Math.max(
        differenceInMilliseconds(session.completedAt!, session.createdAt),
        0
      )
    );

  const averageSessionDuration = sessionDurations.length
    ? sessionDurations.reduce((sum, duration) => sum + duration, 0) /
      sessionDurations.length /
      1000
    : null; // seconds

  const providerStats = buildProviderStats(games);
  const typeStats = buildTypeStats(games);

  const topByViews = [...baseGames]
    .sort((a, b) => b.viewCount - a.viewCount)
    .slice(0, 10);
  const topByPlays = [...baseGames]
    .sort((a, b) => b.playCount - a.playCount)
    .slice(0, 10);
  const topByFavorites = [...baseGames]
    .sort((a, b) => b.favoriteCount - a.favoriteCount)
    .slice(0, 10);
  const leastPopular = [...baseGames]
    .sort((a, b) => a.playCount - b.playCount)
    .slice(0, 10);

  const mostFavorited = [...baseGames]
    .sort((a, b) => b.favoriteCount - a.favoriteCount)
    .slice(0, 10);

  return {
    range: {
      startDate: rangeStart.toISOString(),
      endDate: rangeEnd.toISOString()
    },
    overview: {
      totalGames,
      activeGames,
      totalViews,
      totalPlays,
      totalFavorites,
      totalRevenue: null,
      averageSessionDuration,
      viewToPlayConversion,
      averagePlaysPerGame
    },
    topGames: {
      byViews: topByViews,
      byPlays: topByPlays,
      byFavorites: topByFavorites,
      leastPopular
    },
    providerStats,
    typeStats,
    charts: {
      playsOverTime,
      viewsOverTime,
      revenueOverTime,
      topPlays: topByPlays.map((game) => ({
        name: game.name,
        plays: game.playCount
      })),
      topViews: topByViews.map((game) => ({
        name: game.name,
        views: game.viewCount
      }))
    },
    engagement: {
      totalFavorites,
      averageFavoritesPerGame: games.length
        ? totalFavorites / games.length
        : null,
      mostFavorited
    },
    performance: {
      mostPopular: topByPlays,
      leastPopular
    },
    baseGames
  };
}

function toTopGame(
  game: Pick<
    Game,
    | 'uuid'
    | 'name'
    | 'provider'
    | 'type'
    | 'imageUrl'
    | 'viewCount'
    | 'playCount'
    | 'favoriteCount'
  >
): AnalyticsTopGame {
  return {
    uuid: game.uuid,
    name: game.name,
    provider: game.provider,
    type: game.type,
    imageUrl: game.imageUrl,
    viewCount: game.viewCount,
    playCount: game.playCount,
    favoriteCount: game.favoriteCount
  };
}

function buildProviderStats(
  games: Pick<Game, 'provider' | 'viewCount' | 'playCount' | 'favoriteCount'>[]
): ProviderAggregate[] {
  const map = new Map<string, ProviderAggregate>();

  for (const game of games) {
    const aggregate = map.get(game.provider) ?? {
      provider: game.provider,
      gamesCount: 0,
      totalViews: 0,
      totalPlays: 0,
      totalFavorites: 0
    };

    aggregate.gamesCount += 1;
    aggregate.totalViews += game.viewCount;
    aggregate.totalPlays += game.playCount;
    aggregate.totalFavorites += game.favoriteCount;
    map.set(game.provider, aggregate);
  }

  return Array.from(map.values()).sort((a, b) => b.totalPlays - a.totalPlays);
}

function buildTypeStats(
  games: Pick<Game, 'type' | 'viewCount' | 'playCount'>[]
): TypeAggregate[] {
  const map = new Map<string, TypeAggregate>();

  for (const game of games) {
    const type = game.type ?? 'Unknown';

    const aggregate = map.get(type) ?? {
      type,
      gamesCount: 0,
      totalViews: 0,
      totalPlays: 0
    };

    aggregate.gamesCount += 1;
    aggregate.totalViews += game.viewCount;
    aggregate.totalPlays += game.playCount;
    map.set(type, aggregate);
  }

  return Array.from(map.values()).sort((a, b) => b.gamesCount - a.gamesCount);
}

function buildTimeSeries<T extends { createdAt: Date }>(
  items: T[],
  accessor: (item: T) => Date
): TimeSeriesPoint[] {
  const map = new Map<string, number>();

  for (const item of items) {
    const date = accessor(item);
    const key = format(date, 'yyyy-MM-dd');
    map.set(key, (map.get(key) ?? 0) + 1);
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => (a > b ? 1 : -1))
    .map(([date, value]) => ({ date, value }));
}
