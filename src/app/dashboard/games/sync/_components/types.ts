import type {
  SyncGameFailure,
  SyncGameSummary,
  SyncLogEntry
} from '@/lib/slotegrator/sync';

export type SyncHistoryRow = {
  id: string;
  status: string;
  startedAt: string;
  completedAt: string | null;
  durationMs: number | null;
  totalGames: number;
  processedGames: number;
  newGames: number;
  updatedGames: number;
  failedGames: number;
  logs: SyncLogEntry[];
  newGameDetails: SyncGameSummary[];
  updatedGameDetails: SyncGameSummary[];
  failedGameDetails: SyncGameFailure[];
  error: string | null;
};

export type SyncStats = {
  totalSyncs: number;
  successfulSyncs: number;
  failedSyncs: number;
  averageDurationMs: number | null;
  totalGamesSynced: number;
};

export type SyncSettingsState = {
  autoSyncEnabled: boolean;
  frequencyMinutes: number;
  rateLimitSeconds: number;
  batchSize: number;
  scope: 'all' | 'providers';
  providerWhitelist: string[];
  endpointOverride: string | null;
};

export type SyncStatusData = {
  isRunning: boolean;
  totalGames: number;
  currentSync: SyncHistoryRow | null;
  latestSync: SyncHistoryRow | null;
};

export type SyncStatusFilters = string[];
