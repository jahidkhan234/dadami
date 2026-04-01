import { Prisma } from '@prisma/client';
import { z } from 'zod';

import { prisma } from '../db';
import { SlotegratorClient, slotegratorClient } from './client';
import type { SlotegratorGame } from './types';

export type SyncLogEntry = {
  timestamp: string;
  level: 'info' | 'success' | 'error';
  message: string;
  meta?: Record<string, unknown>;
};

export type SyncGameSummary = {
  uuid: string;
  name: string;
  provider?: string | null;
};

export type SyncGameFailure = SyncGameSummary & {
  error: string;
};

export type SyncOptions = {
  source?: 'manual' | 'cron' | 'retry';
  providerWhitelist?: string[];
};

const MAX_SUMMARY_ITEMS = 100;
const LOG_LIMIT = 250;
const MAX_PER_PAGE = 200;
const MAX_CONCURRENCY = 12;

const updateSyncSettingsSchema = z.object({
  autoSyncEnabled: z.boolean().optional(),
  frequencyMinutes: z.number().int().min(5).max(10_080).optional(),
  rateLimitSeconds: z.number().int().min(0).max(60).optional(),
  batchSize: z.number().int().min(1).max(200).optional(),
  scope: z.enum(['all', 'providers']).optional(),
  providerWhitelist: z.array(z.string().min(1)).optional(),
  endpointOverride: z
    .string()
    .trim()
    .refine((value) => value.length === 0 || /^https?:\/\//.test(value), {
      message: 'Endpoint must be a valid URL'
    })
    .optional()
});

export type UpdateSyncSettingsInput = z.infer<typeof updateSyncSettingsSchema>;

const DEFAULT_SYNC_SETTINGS: Prisma.GameSyncSettingCreateInput = {
  autoSyncEnabled: false,
  frequencyMinutes: 1440,
  rateLimitSeconds: 1,
  batchSize: 200,
  scope: 'all'
};

function parseNullableNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  const asNumber = Number(value);
  return Number.isFinite(asNumber) ? asNumber : null;
}

const delay = (ms: number) =>
  ms > 0
    ? new Promise((resolve) => setTimeout(resolve, ms))
    : Promise.resolve();

function toStringArray(value: Prisma.JsonValue | null | undefined): string[] {
  if (!value || !Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is string => typeof item === 'string');
}

function limitPush<T>(array: T[], item: T, limit: number) {
  array.push(item);
  if (array.length > limit) {
    array.shift();
  }
}

async function runWithConcurrency<T>(
  items: T[],
  limit: number,
  handler: (item: T, index: number) => Promise<void>
) {
  if (items.length === 0) {
    return;
  }

  if (limit <= 1) {
    for (let index = 0; index < items.length; index++) {
      await handler(items[index]!, index);
    }
    return;
  }

  let cursor = 0;

  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (true) {
        const currentIndex = cursor++;
        if (currentIndex >= items.length) {
          break;
        }

        await handler(items[currentIndex]!, currentIndex);
      }
    })
  );
}

/**
 * Sync all games from Slotegrator API to local database.
 * Handles pagination, optional provider scoping, and live progress logging.
 */
export async function syncGames(options: SyncOptions = {}) {
  const settings = await getSyncSettings();
  const providerWhitelist = options.providerWhitelist?.length
    ? options.providerWhitelist
    : settings.scope === 'providers'
      ? toStringArray(settings.providerWhitelist)
      : [];

  const allowedProviders = providerWhitelist.length
    ? new Set(providerWhitelist.map((provider) => provider.toLowerCase()))
    : undefined;

  const perPage = Math.min(Math.max(settings.batchSize, 1), MAX_PER_PAGE);
  const rateLimitMs = Math.max(settings.rateLimitSeconds, 0) * 1000;

  const envConcurrency = process.env.SLOTEGRATOR_SYNC_CONCURRENCY;
  const parsedConcurrency = envConcurrency ? Number(envConcurrency) : NaN;
  const resolvedConcurrency =
    Number.isInteger(parsedConcurrency) && parsedConcurrency > 0
      ? parsedConcurrency
      : Math.max(1, Math.floor(perPage / 10) || 4);
  const concurrency = Math.max(
    1,
    Math.min(perPage, MAX_CONCURRENCY, resolvedConcurrency)
  );

  const configSnapshot = {
    source: options.source ?? 'manual',
    autoSyncEnabled: settings.autoSyncEnabled,
    frequencyMinutes: settings.frequencyMinutes,
    rateLimitSeconds: settings.rateLimitSeconds,
    batchSize: settings.batchSize,
    scope: settings.scope,
    providerWhitelist,
    endpointOverride: settings.endpointOverride ?? null,
    perPage,
    concurrency
  } satisfies Record<string, unknown>;

  const syncLog = await prisma.gameSyncLog.create({
    data: {
      status: 'running',
      configSnapshot: configSnapshot as Prisma.JsonObject
    }
  });

  const logEntries: SyncLogEntry[] = [];
  const newGameDetails: SyncGameSummary[] = [];
  const updatedGameDetails: SyncGameSummary[] = [];
  const failedGameDetails: SyncGameFailure[] = [];

  const appendLog = (
    message: string,
    level: SyncLogEntry['level'] = 'info',
    meta?: Record<string, unknown>
  ) => {
    const entry: SyncLogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      ...(meta ? { meta } : {})
    };

    limitPush(logEntries, entry, LOG_LIMIT);

    const prefix = `[slotegrator-sync] ${level.toUpperCase()}:`;
    if (meta && Object.keys(meta).length > 0) {
      console.log(prefix, message, meta);
    } else {
      console.log(prefix, message);
    }
  };

  let totalGames = 0;
  let processedGames = 0;
  let newGames = 0;
  let updatedGames = 0;
  let failedGames = 0;

  const startedAt = Date.now();

  const persistProgress = async (options: { includeLogs?: boolean } = {}) => {
    const data: Prisma.GameSyncLogUpdateInput = {
      totalGames,
      processedGames,
      newGames,
      updatedGames,
      failedGames,
      newGameDetails: newGameDetails as unknown as Prisma.JsonArray,
      updatedGameDetails: updatedGameDetails as unknown as Prisma.JsonArray,
      failedGameDetails: failedGameDetails as unknown as Prisma.JsonArray
    };

    if (options.includeLogs) {
      data.logs = logEntries as unknown as Prisma.JsonArray;
    }

    await prisma.gameSyncLog.update({
      where: { id: syncLog.id },
      data
    });
  };

  appendLog('Game sync started', 'info', {
    source: options.source ?? 'manual',
    providerScope: allowedProviders ? Array.from(allowedProviders) : 'all',
    perPage,
    concurrency
  });
  await persistProgress({ includeLogs: true });

  const client = settings.endpointOverride
    ? new SlotegratorClient(settings.endpointOverride)
    : slotegratorClient;

  try {
    let currentPage = 1;
    let totalPages = 1;

    const firstPageResponse = await client.getGames({
      page: 1,
      expand: 'tags,parameters,images',
      perPage: perPage
    });

    if (firstPageResponse._meta) {
      totalPages = Math.max(firstPageResponse._meta.pageCount ?? 1, 1);
      totalGames = firstPageResponse._meta.totalCount ?? 0;
    } else {
      totalGames = firstPageResponse.items?.length ?? 0;
    }

    appendLog('Fetched first page of games', 'info', {
      totalPages,
      totalGames
    });

    if (firstPageResponse.items?.length) {
      const batchResult = await processGameBatch(firstPageResponse.items, {
        allowedProviders,
        newGameDetails,
        updatedGameDetails,
        failedGameDetails,
        concurrency,
        onFailure: (game, error) => {
          appendLog('Failed to sync game', 'error', {
            gameUuid: game.uuid,
            provider: game.provider,
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      });

      newGames += batchResult.new;
      updatedGames += batchResult.updated;
      failedGames += batchResult.failures;
      processedGames += batchResult.processed;

      appendLog('Processed page 1', 'info', {
        new: batchResult.new,
        updated: batchResult.updated,
        failures: batchResult.failures,
        processedGames
      });
      await persistProgress();
    }

    for (currentPage = 2; currentPage <= totalPages; currentPage++) {
      await delay(rateLimitMs);

      const response = await client.getGames({
        page: currentPage,
        expand: 'tags,parameters,images',
        perPage: perPage
      });

      const items = response.items ?? [];

      if (!items.length) {
        appendLog('Fetched empty page', 'info', { page: currentPage });
        continue;
      }

      const batchResult = await processGameBatch(items, {
        allowedProviders,
        newGameDetails,
        updatedGameDetails,
        failedGameDetails,
        concurrency,
        onFailure: (game, error) => {
          appendLog('Failed to sync game', 'error', {
            gameUuid: game.uuid,
            provider: game.provider,
            page: currentPage,
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      });

      newGames += batchResult.new;
      updatedGames += batchResult.updated;
      failedGames += batchResult.failures;
      processedGames += batchResult.processed;

      appendLog('Processed page', 'info', {
        page: currentPage,
        new: batchResult.new,
        updated: batchResult.updated,
        failures: batchResult.failures,
        processedGames
      });
      await persistProgress();
    }

    const durationMs = Date.now() - startedAt;

    appendLog('Game sync completed', 'success', {
      totalGames,
      processedGames,
      newGames,
      updatedGames,
      failedGames,
      durationMs
    });

    await prisma.gameSyncLog.update({
      where: { id: syncLog.id },
      data: {
        status: 'completed',
        completedAt: new Date(),
        durationMs,
        totalGames,
        processedGames,
        newGames,
        updatedGames,
        failedGames,
        logs: logEntries as unknown as Prisma.JsonArray,
        newGameDetails: newGameDetails as unknown as Prisma.JsonArray,
        updatedGameDetails: updatedGameDetails as unknown as Prisma.JsonArray,
        failedGameDetails: failedGameDetails as unknown as Prisma.JsonArray
      }
    });

    return {
      success: true as const,
      totalGames,
      processedGames,
      newGames,
      updatedGames,
      failedGames,
      durationMs
    };
  } catch (error) {
    const durationMs = Date.now() - startedAt;
    const message = error instanceof Error ? error.message : 'Unknown error';

    appendLog('Game sync failed', 'error', {
      error: message,
      processedGames,
      newGames,
      updatedGames,
      failedGames
    });

    await prisma.gameSyncLog.update({
      where: { id: syncLog.id },
      data: {
        status: 'failed',
        completedAt: new Date(),
        durationMs,
        totalGames,
        processedGames,
        newGames,
        updatedGames,
        failedGames,
        logs: logEntries as unknown as Prisma.JsonArray,
        newGameDetails: newGameDetails as unknown as Prisma.JsonArray,
        updatedGameDetails: updatedGameDetails as unknown as Prisma.JsonArray,
        failedGameDetails: failedGameDetails as unknown as Prisma.JsonArray,
        error: message
      }
    });

    throw error;
  }
}

type BatchContext = {
  allowedProviders?: Set<string>;
  newGameDetails: SyncGameSummary[];
  updatedGameDetails: SyncGameSummary[];
  failedGameDetails: SyncGameFailure[];
  concurrency: number;
  onFailure?: (game: SlotegratorGame, error: unknown) => void;
};

async function processGameBatch(
  games: SlotegratorGame[],
  context: BatchContext
): Promise<{
  new: number;
  updated: number;
  failures: number;
  processed: number;
}> {
  const { allowedProviders } = context;
  const gamesToSync =
    allowedProviders && allowedProviders.size > 0
      ? games.filter((game) =>
          allowedProviders.has((game.provider ?? '').toLowerCase())
        )
      : games;

  if (gamesToSync.length === 0) {
    return {
      new: 0,
      updated: 0,
      failures: 0,
      processed: 0
    };
  }

  const uniqueUuids = Array.from(
    new Set(
      gamesToSync
        .map((game) => game.uuid)
        .filter((uuid): uuid is string => Boolean(uuid))
    )
  );

  const existingGames = uniqueUuids.length
    ? await prisma.game.findMany({
        where: { uuid: { in: uniqueUuids } },
        select: { uuid: true }
      })
    : [];

  const existingUuidSet = new Set(existingGames.map((game) => game.uuid));

  let newCount = 0;
  let updatedCount = 0;
  let failureCount = 0;
  let processedCount = 0;

  await runWithConcurrency(
    gamesToSync,
    Math.max(1, context.concurrency),
    async (game) => {
      processedCount++;

      try {
        const isNew = !existingUuidSet.has(game.uuid);

        const rawData: Prisma.InputJsonValue =
          game as unknown as Prisma.InputJsonValue;

        const imageUrl =
          game.image ??
          (Array.isArray(game.images) && game.images.length > 0
            ? (game.images[0]?.url ?? game.images[0]?.file ?? '')
            : '');

        const providerSlug = game.provider?.toLowerCase() ?? '';

        const gameData = {
          name: game.name,
          provider: game.provider,
          type: game.type,
          technology: game.technology,
          imageUrl,
          hasLobby: game.has_lobby === 1,
          isMobile: game.is_mobile === 1,
          hasFreespins: game.has_freespins === 1,
          hasTables: game.has_tables === 1,
          searchText: `${game.name.toLowerCase()} ${providerSlug}`.trim(),
          label: game.label,
          rtp: parseNullableNumber(game.parameters?.rtp),
          volatility: game.parameters?.volatility,
          reelsCount: game.parameters?.reels_count ?? null,
          linesCount: parseNullableNumber(game.parameters?.lines_count),
          rawData
        };

        await prisma.game.upsert({
          where: { uuid: game.uuid },
          update: gameData,
          create: {
            uuid: game.uuid,
            ...gameData
          }
        });

        if (game.tags && game.tags.length > 0) {
          await prisma.gameTag.deleteMany({
            where: { gameUuid: game.uuid }
          });

          await prisma.gameTag.createMany({
            data: game.tags.map((tag) => ({
              gameUuid: game.uuid,
              code: tag.code,
              label: tag.label
            }))
          });
        }

        if (game.images && game.images.length > 0) {
          await prisma.gameImage.deleteMany({
            where: { gameUuid: game.uuid }
          });

          await prisma.gameImage.createMany({
            data: game.images.map((img) => ({
              gameUuid: game.uuid,
              name: img.name,
              url: img.url,
              type: img.type
            }))
          });
        }

        existingUuidSet.add(game.uuid);

        const summary: SyncGameSummary = {
          uuid: game.uuid,
          name: game.name,
          provider: game.provider
        };

        if (isNew) {
          newCount++;
          if (context.newGameDetails.length < MAX_SUMMARY_ITEMS) {
            limitPush(context.newGameDetails, summary, MAX_SUMMARY_ITEMS);
          }
        } else {
          updatedCount++;
          if (context.updatedGameDetails.length < MAX_SUMMARY_ITEMS) {
            limitPush(context.updatedGameDetails, summary, MAX_SUMMARY_ITEMS);
          }
        }
      } catch (error) {
        failureCount++;

        if (context.failedGameDetails.length < MAX_SUMMARY_ITEMS) {
          limitPush(
            context.failedGameDetails,
            {
              uuid: game.uuid,
              name: game.name,
              provider: game.provider,
              error: error instanceof Error ? error.message : 'Unknown error'
            },
            MAX_SUMMARY_ITEMS
          );
        }

        context.onFailure?.(game, error);
      }
    }
  );

  return {
    new: newCount,
    updated: updatedCount,
    failures: failureCount,
    processed: processedCount
  };
}

/**
 * Retrieve the most recent sync status summary.
 */
export async function getSyncStatus() {
  const [runningSync, latestSync, totalGames] = await Promise.all([
    prisma.gameSyncLog.findFirst({
      where: { status: 'running' },
      orderBy: { startedAt: 'desc' }
    }),
    prisma.gameSyncLog.findFirst({
      orderBy: { startedAt: 'desc' }
    }),
    prisma.game.count()
  ]);

  return {
    currentSync: runningSync,
    latestSync,
    totalGames,
    isRunning: Boolean(runningSync)
  };
}

export async function getSyncSettings() {
  let settings = await prisma.gameSyncSetting.findFirst({
    orderBy: { createdAt: 'desc' }
  });

  if (!settings) {
    settings = await prisma.gameSyncSetting.create({
      data: DEFAULT_SYNC_SETTINGS
    });
  }

  return settings;
}

export async function updateSyncSettings(input: UpdateSyncSettingsInput) {
  const parsed = updateSyncSettingsSchema.parse(input);
  const settings = await getSyncSettings();

  const data: Prisma.GameSyncSettingUpdateInput = {};

  if (parsed.autoSyncEnabled !== undefined) {
    data.autoSyncEnabled = parsed.autoSyncEnabled;
  }

  if (parsed.frequencyMinutes !== undefined) {
    data.frequencyMinutes = parsed.frequencyMinutes;
  }

  if (parsed.rateLimitSeconds !== undefined) {
    data.rateLimitSeconds = parsed.rateLimitSeconds;
  }

  if (parsed.batchSize !== undefined) {
    data.batchSize = parsed.batchSize;
  }

  if (parsed.scope !== undefined) {
    data.scope = parsed.scope;
  }

  if (parsed.providerWhitelist !== undefined) {
    data.providerWhitelist = parsed.providerWhitelist.length
      ? (parsed.providerWhitelist as unknown as Prisma.JsonArray)
      : Prisma.JsonNull;
  }

  if (parsed.endpointOverride !== undefined) {
    const trimmed = parsed.endpointOverride.trim();
    data.endpointOverride = trimmed.length ? trimmed : null;
  }

  const updated = await prisma.gameSyncSetting.update({
    where: { id: settings.id },
    data
  });

  return updated;
}
