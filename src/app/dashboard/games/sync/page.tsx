import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { prisma } from '@/lib/db';
import { searchParamsCache } from '@/lib/searchparams';
import {
  getSyncSettings,
  getSyncStatus,
  type SyncGameFailure,
  type SyncGameSummary,
  type SyncLogEntry
} from '@/lib/slotegrator/sync';
import { hasRole } from '@/lib/utils/roles';
import { GameSyncLog, UserRole } from '@prisma/client';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import type { SearchParams } from 'nuqs/server';
import { SyncControlPanel } from './_components/control-panel';
import { SyncHistoryFilters } from './_components/history-filters';
import { SyncHistoryTable } from './_components/history-table';
import { SyncLogViewer } from './_components/log-viewer';
import { SyncSettingsForm } from './_components/settings-form';
import { SyncStatsCards } from './_components/stats-cards';
import type {
  SyncHistoryRow,
  SyncSettingsState,
  SyncStats,
  SyncStatusData
} from './_components/types';

export const metadata = {
  title: 'Dashboard: Game Sync',
  description: 'Manage game synchronization from Slotegrator API'
};

type GameSyncPageProps = {
  searchParams: Promise<SearchParams>;
};

export default async function GameSyncPage(props: GameSyncPageProps) {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  const searchParams = await props.searchParams;
  searchParamsCache.parse(searchParams);

  const pageParam = Number(searchParamsCache.get('page') ?? 1);
  const perPageParam = Number(searchParamsCache.get('perPage') ?? 10);
  const page = Math.max(1, Number.isFinite(pageParam) ? pageParam : 1);
  const perPage = Math.max(
    1,
    Number.isFinite(perPageParam) ? perPageParam : 10
  );
  const skip = (page - 1) * perPage;

  const statusFiltersRaw = searchParamsCache.get('syncStatus');
  const statusFilters = Array.isArray(statusFiltersRaw)
    ? statusFiltersRaw.filter(Boolean)
    : statusFiltersRaw
      ? [statusFiltersRaw].filter(Boolean)
      : [];

  const where = statusFilters.length ? { status: { in: statusFilters } } : {};

  const [historyRecords, totalItems, stats, settings, status] =
    await Promise.all([
      prisma.gameSyncLog.findMany({
        where,
        orderBy: { startedAt: 'desc' },
        skip,
        take: perPage
      }),
      prisma.gameSyncLog.count({ where }),
      computeSyncStats(),
      getSyncSettings(),
      getSyncStatus()
    ]);

  const historyRows = historyRecords
    .map(serializeSyncLog)
    .filter((row): row is SyncHistoryRow => row !== null);

  const settingsState: SyncSettingsState = {
    autoSyncEnabled: settings.autoSyncEnabled,
    frequencyMinutes: settings.frequencyMinutes,
    rateLimitSeconds: settings.rateLimitSeconds,
    batchSize: settings.batchSize,
    scope: settings.scope === 'providers' ? 'providers' : 'all',
    providerWhitelist: parseProviderWhitelist(settings.providerWhitelist),
    endpointOverride: settings.endpointOverride
  };

  const statusData: SyncStatusData = {
    isRunning: status.isRunning,
    totalGames: status.totalGames,
    currentSync: status.currentSync
      ? serializeSyncLog(status.currentSync)
      : null,
    latestSync: status.latestSync ? serializeSyncLog(status.latestSync) : null
  };

  return (
    <PageContainer scrollable>
      <div className='flex flex-1 flex-col gap-6'>
        <Heading
          title='Game Sync'
          description='Synchronize games from Slotegrator and review historical sync performance.'
        />

        <SyncStatsCards stats={stats} />

        <div className='grid gap-6 md:grid-cols-[1.2fr_0.8fr]'>
          <SyncControlPanel status={statusData} settings={settingsState} />
          <SyncLogViewer status={statusData} />
        </div>

        <SyncSettingsForm settings={settingsState} />

        <SyncHistoryFilters />

        <SyncHistoryTable
          data={historyRows}
          totalItems={totalItems}
          pageSize={perPage}
        />
      </div>
    </PageContainer>
  );
}

async function computeSyncStats(): Promise<SyncStats> {
  const [totalSyncs, successfulSyncs, failedSyncs, aggregate] =
    await Promise.all([
      prisma.gameSyncLog.count(),
      prisma.gameSyncLog.count({ where: { status: 'completed' } }),
      prisma.gameSyncLog.count({ where: { status: 'failed' } }),
      prisma.gameSyncLog.aggregate({
        _sum: {
          durationMs: true,
          totalGames: true
        },
        where: { status: 'completed' }
      })
    ]);

  const averageDurationMs = successfulSyncs
    ? Math.round((aggregate._sum.durationMs ?? 0) / successfulSyncs)
    : null;

  return {
    totalSyncs,
    successfulSyncs,
    failedSyncs,
    averageDurationMs,
    totalGamesSynced: aggregate._sum.totalGames ?? 0
  };
}

function serializeSyncLog(log: GameSyncLog): SyncHistoryRow {
  return {
    id: log.id,
    status: log.status,
    startedAt:
      log.startedAt instanceof Date
        ? log.startedAt.toISOString()
        : log.startedAt,
    completedAt:
      log.completedAt instanceof Date
        ? log.completedAt.toISOString()
        : (log.completedAt ?? null),
    durationMs: log.durationMs ?? null,
    totalGames: log.totalGames ?? 0,
    processedGames: log.processedGames ?? 0,
    newGames: log.newGames ?? 0,
    updatedGames: log.updatedGames ?? 0,
    failedGames: log.failedGames ?? 0,
    logs: parseJsonArray<SyncLogEntry>(log.logs),
    newGameDetails: parseJsonArray<SyncGameSummary>(log.newGameDetails),
    updatedGameDetails: parseJsonArray<SyncGameSummary>(log.updatedGameDetails),
    failedGameDetails: parseJsonArray<SyncGameFailure>(log.failedGameDetails),
    error: log.error ?? null
  };
}

function parseJsonArray<T>(value: unknown): T[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value as T[];
}

function parseProviderWhitelist(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return (value as unknown[])
    .map((item) => (typeof item === 'string' ? item : null))
    .filter((item): item is string => Boolean(item));
}
