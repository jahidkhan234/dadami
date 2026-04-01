'use client';

import { useEffect, useMemo, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import type {
  SyncGameFailure,
  SyncGameSummary,
  SyncLogEntry
} from '@/lib/slotegrator/sync';
import { formatDistanceToNow } from 'date-fns';

import { GameSyncLog } from '@prisma/client';
import type { SyncHistoryRow, SyncStatusData } from './types';

type SyncLogViewerProps = {
  status: SyncStatusData;
};

export function SyncLogViewer({ status }: SyncLogViewerProps) {
  const initialLog = status.currentSync ?? status.latestSync;
  const [log, setLog] = useState<SyncHistoryRow | null>(initialLog);

  useEffect(() => {
    setLog(status.currentSync ?? status.latestSync);
  }, [status.currentSync, status.latestSync]);

  useEffect(() => {
    if (!status.isRunning) {
      return;
    }

    const interval = setInterval(async () => {
      try {
        const response = await fetch('/api/v1/slotegrator/sync/games', {
          method: 'GET',
          cache: 'no-store'
        });

        if (!response.ok) {
          return;
        }

        const payload = await response.json();
        const nextLog =
          deserializeHistoryRow(payload.currentSync) ??
          deserializeHistoryRow(payload.latestSync);
        if (nextLog) {
          setLog(nextLog);
        }
      } catch (error) {
        console.error('[sync] failed to poll logs', error);
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [status.isRunning]);

  const startedAt = log?.startedAt ? new Date(log.startedAt) : null;
  const elapsedLabel = useElapsedLabel(
    startedAt,
    log?.completedAt ? new Date(log.completedAt) : null
  );

  const progress = useMemo(() => {
    if (!log?.totalGames || !log?.processedGames) {
      return null;
    }
    return Math.min(
      100,
      Math.round((log.processedGames / log.totalGames) * 100)
    );
  }, [log?.processedGames, log?.totalGames]);

  const logEntries = log?.logs ?? [];

  return (
    <Card className='border-border/60 bg-card/80 backdrop-blur'>
      <CardHeader className='space-y-1'>
        <CardTitle>Live sync log</CardTitle>
        <p className='text-muted-foreground text-sm'>
          Real-time view of the most recent sync operation, including batch
          progress and detailed events.
        </p>
      </CardHeader>
      <CardContent className='space-y-4'>
        {log ? (
          <div className='bg-muted/20 space-y-3 rounded-lg border p-4'>
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <div className='space-y-1'>
                <p className='text-muted-foreground text-xs font-semibold tracking-wide uppercase'>
                  {log.status === 'running' ? 'Sync in progress' : 'Last sync'}
                </p>
                <div className='flex items-center gap-2'>
                  <Badge
                    variant={
                      log.status === 'completed'
                        ? 'default'
                        : log.status === 'failed'
                          ? 'destructive'
                          : 'outline'
                    }
                  >
                    {log.status === 'completed'
                      ? 'Completed'
                      : log.status === 'failed'
                        ? 'Failed'
                        : 'Running'}
                  </Badge>
                  <span className='text-muted-foreground text-xs'>
                    Started{' '}
                    {formatDistanceToNow(new Date(log.startedAt), {
                      addSuffix: true
                    })}
                  </span>
                </div>
              </div>
              <div className='text-muted-foreground text-right text-xs'>
                {elapsedLabel}
              </div>
            </div>

            <div className='grid gap-3 text-sm sm:grid-cols-2'>
              <Stat label='Total games' value={formatNumber(log.totalGames)} />
              <Stat
                label='Processed games'
                value={formatNumber(log.processedGames)}
              />
              <Stat label='Games added' value={formatNumber(log.newGames)} />
              <Stat
                label='Games updated'
                value={formatNumber(log.updatedGames)}
              />
              <Stat
                label='Games failed'
                value={formatNumber(log.failedGames)}
              />
            </div>

            {progress !== null ? (
              <div className='space-y-2'>
                <div className='text-muted-foreground flex items-center justify-between text-xs'>
                  <span>Progress</span>
                  <span>{progress}%</span>
                </div>
                <Progress value={progress} className='h-2' />
              </div>
            ) : null}

            {log.error ? (
              <p className='text-xs text-red-500'>Error: {log.error}</p>
            ) : null}
          </div>
        ) : (
          <div className='bg-muted/20 text-muted-foreground rounded-lg border border-dashed p-6 text-center text-sm'>
            No sync activity recorded yet.
          </div>
        )}

        <div className='space-y-3'>
          <div className='flex items-center justify-between'>
            <p className='text-muted-foreground text-xs font-semibold tracking-wide uppercase'>
              Event log
            </p>
            <span className='text-muted-foreground text-xs'>
              Showing {logEntries.length} entries
            </span>
          </div>
          <ScrollArea className='bg-background/60 h-64 rounded-md border p-3'>
            <div className='space-y-3 text-sm'>
              {logEntries.length ? (
                logEntries.map((entry, index) => (
                  <div
                    key={`${entry.timestamp}-${index}`}
                    className={`space-y-1 rounded-md p-3 ${entry.level === 'error' ? 'bg-red-50 dark:bg-red-900/20' : 'bg- bg-green-50 dark:bg-green-900/20'}`}
                  >
                    <div className='text-muted-foreground flex items-center justify-between text-xs'>
                      <span>
                        {new Date(entry.timestamp).toLocaleTimeString()}
                      </span>
                      <Badge variant={badgeVariantForLevel(entry.level)}>
                        {entry.level}
                      </Badge>
                    </div>
                    <p className='font-medium'>{entry.message}</p>
                    {entry.meta ? (
                      <pre
                        className='text-muted-foreground max-w-full overflow-auto text-xs break-words whitespace-pre-wrap'
                        style={{
                          wordBreak: 'break-all',
                          whiteSpace: 'pre-wrap',
                          maxHeight: 120
                        }}
                      >
                        {JSON.stringify(entry.meta, null, 2)}
                      </pre>
                    ) : null}
                  </div>
                ))
              ) : (
                <p className='text-muted-foreground text-xs'>
                  No log entries yet.
                </p>
              )}
            </div>
          </ScrollArea>
        </div>
      </CardContent>
    </Card>
  );
}

function useElapsedLabel(startedAt: Date | null, completedAt: Date | null) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!startedAt || completedAt) {
      return;
    }

    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [startedAt, completedAt]);

  if (!startedAt) {
    return '—';
  }

  const end = completedAt ? completedAt.getTime() : now;
  const elapsedSeconds = Math.max(
    0,
    Math.round((end - startedAt.getTime()) / 1000)
  );
  const minutes = Math.floor(elapsedSeconds / 60);
  const seconds = elapsedSeconds % 60;

  if (minutes === 0) {
    return `Elapsed time: ${seconds}s`;
  }

  return `Elapsed time: ${minutes}m ${seconds.toString().padStart(2, '0')}s`;
}

function badgeVariantForLevel(level: SyncLogEntry['level']) {
  switch (level) {
    case 'success':
      return 'default';
    case 'error':
      return 'destructive';
    default:
      return 'outline';
  }
}

function formatNumber(value: number | null | undefined) {
  if (value === null || value === undefined) {
    return '—';
  }
  return value.toLocaleString();
}

function deserializeHistoryRow(value: GameSyncLog): SyncHistoryRow {
  const startedAt =
    value.startedAt instanceof Date
      ? value.startedAt
      : new Date(value.startedAt as unknown as string);
  const completedAt =
    value.completedAt instanceof Date
      ? value.completedAt
      : value.completedAt
        ? new Date(value.completedAt as unknown as string)
        : null;

  return {
    id: value.id,
    status: value.status,
    startedAt: startedAt.toISOString(),
    completedAt: completedAt ? completedAt.toISOString() : null,
    durationMs: value.durationMs ?? null,
    totalGames: value.totalGames ?? 0,
    processedGames: value.processedGames ?? 0,
    newGames: value.newGames ?? 0,
    updatedGames: value.updatedGames ?? 0,
    failedGames: value.failedGames ?? 0,
    logs: parseJsonArray<SyncLogEntry>(value.logs),
    newGameDetails: parseJsonArray<SyncGameSummary>(value.newGameDetails),
    updatedGameDetails: parseJsonArray<SyncGameSummary>(
      value.updatedGameDetails
    ),
    failedGameDetails: parseJsonArray<SyncGameFailure>(value.failedGameDetails),
    error: value.error ?? null
  };
}

function parseJsonArray<T>(value: unknown): T[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value as T[];
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className='text-muted-foreground text-xs'>{label}</p>
      <p className='font-medium'>{value}</p>
    </div>
  );
}
