'use client';

import { useState, useTransition } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

import type { SyncHistoryRow } from '../types';

type SyncRowActionsProps = {
  row: SyncHistoryRow;
};

export function SyncRowActions({ row }: SyncRowActionsProps) {
  const [open, setOpen] = useState(false);
  const [isRetrying, startTransition] = useTransition();

  const handleRetry = () => {
    startTransition(async () => {
      try {
        const response = await fetch('/api/v1/slotegrator/sync/games', {
          method: 'POST'
        });

        if (!response.ok) {
          const payload = await response.json().catch(() => ({}));
          toast.error(payload.error ?? 'Failed to restart sync');
          return;
        }

        toast.success('Sync restarted');
        setOpen(false);
      } catch (error) {
        console.error('[sync] retry failed', error);
        toast.error('Failed to restart sync');
      }
    });
  };

  const durationLabel = formatDuration(
    row.durationMs,
    row.startedAt,
    row.completedAt
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button variant='outline' size='sm' onClick={() => setOpen(true)}>
        View details
      </Button>
      <DialogContent className='max-w-4xl'>
        <DialogHeader>
          <DialogTitle className='flex items-center justify-between gap-3'>
            <span>Sync details</span>
            <Badge variant={statusVariant(row.status)}>{row.status}</Badge>
          </DialogTitle>
          <DialogDescription>
            {new Date(row.startedAt).toLocaleString()} · {durationLabel}
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue='overview' className='space-y-4'>
          <TabsList>
            <TabsTrigger value='overview'>Overview</TabsTrigger>
            <TabsTrigger value='added'>Added</TabsTrigger>
            <TabsTrigger value='updated'>Updated</TabsTrigger>
            <TabsTrigger value='failed'>Failed</TabsTrigger>
            <TabsTrigger value='logs'>Logs</TabsTrigger>
            <TabsTrigger value='raw'>Raw</TabsTrigger>
          </TabsList>

          <TabsContent value='overview' className='space-y-3'>
            <div className='grid gap-3 sm:grid-cols-2'>
              <OverviewItem label='Total games' value={row.totalGames} />
              <OverviewItem label='Processed' value={row.processedGames} />
              <OverviewItem label='Added' value={row.newGames} />
              <OverviewItem label='Updated' value={row.updatedGames} />
              <OverviewItem label='Failed' value={row.failedGames} />
            </div>
            {row.error ? (
              <p className='text-sm text-red-500'>Error: {row.error}</p>
            ) : null}
          </TabsContent>

          <TabsContent value='added'>
            <GameList
              emptyMessage='No games were added during this sync.'
              items={row.newGameDetails}
            />
          </TabsContent>

          <TabsContent value='updated'>
            <GameList
              emptyMessage='No games were updated during this sync.'
              items={row.updatedGameDetails}
            />
          </TabsContent>

          <TabsContent value='failed'>
            <FailureList
              emptyMessage='No games failed during this sync.'
              items={row.failedGameDetails}
            />
          </TabsContent>

          <TabsContent value='logs'>
            <ScrollArea className='bg-muted/20 h-64 rounded-md border p-3'>
              <div className='space-y-3 text-sm'>
                {row.logs.length ? (
                  row.logs.map((entry, index) => (
                    <div
                      key={`${entry.timestamp}-${index}`}
                      className='bg-background/60 space-y-1 rounded-md p-3'
                    >
                      <div className='text-muted-foreground flex items-center justify-between text-xs'>
                        <span>
                          {new Date(entry.timestamp).toLocaleString()}
                        </span>
                        <Badge variant={statusVariant(entry.level)}>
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
                    No log entries recorded.
                  </p>
                )}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value='raw'>
            <ScrollArea className='bg-muted/20 h-64 rounded-md border p-3'>
              <pre className='text-muted-foreground text-xs break-all whitespace-pre-wrap'>
                {JSON.stringify(row, null, 2)}
              </pre>
            </ScrollArea>
          </TabsContent>
        </Tabs>

        <DialogFooter className='flex-col gap-2 sm:flex-row'>
          <Button variant='outline' onClick={() => setOpen(false)}>
            Close
          </Button>
          <Button
            onClick={handleRetry}
            disabled={row.status === 'running' || isRetrying}
            className='gap-2'
          >
            {isRetrying ? (
              <span className='h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent' />
            ) : null}
            Retry sync
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function OverviewItem({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className='text-muted-foreground text-xs'>{label}</p>
      <p className='font-medium'>{value.toLocaleString()}</p>
    </div>
  );
}

function GameList({
  items,
  emptyMessage
}: {
  items: SyncHistoryRow['newGameDetails'];
  emptyMessage: string;
}) {
  return items.length ? (
    <ScrollArea className='bg-muted/20 h-64 rounded-md border p-3'>
      <ul className='space-y-2 text-sm'>
        {items.map((item) => (
          <li key={item.uuid} className='bg-background/60 rounded-md p-3'>
            <p className='font-medium'>{item.name}</p>
            <p className='text-muted-foreground text-xs'>
              {item.provider ?? 'Unknown provider'}
            </p>
            <p className='text-muted-foreground font-mono text-[0.7rem]'>
              {item.uuid}
            </p>
          </li>
        ))}
      </ul>
    </ScrollArea>
  ) : (
    <p className='text-muted-foreground text-sm'>{emptyMessage}</p>
  );
}

function FailureList({
  items,
  emptyMessage
}: {
  items: SyncHistoryRow['failedGameDetails'];
  emptyMessage: string;
}) {
  return items.length ? (
    <ScrollArea className='bg-muted/20 h-64 rounded-md border p-3'>
      <ul className='space-y-2 text-sm'>
        {items.map((item) => (
          <li
            key={`${item.uuid}-${item.error}`}
            className='bg-background/60 rounded-md p-3'
          >
            <p className='font-medium'>{item.name ?? 'Unknown game'}</p>
            <p className='text-muted-foreground text-xs'>
              {item.provider ?? 'Provider not set'}
            </p>
            {item.uuid ? (
              <p className='text-muted-foreground font-mono text-[0.7rem]'>
                {item.uuid}
              </p>
            ) : null}
            <p className='text-xs text-red-500'>Error: {item.error}</p>
          </li>
        ))}
      </ul>
    </ScrollArea>
  ) : (
    <p className='text-muted-foreground text-sm'>{emptyMessage}</p>
  );
}

function statusVariant(status: string) {
  switch (status) {
    case 'completed':
      return 'default';
    case 'failed':
    case 'error':
      return 'destructive';
    default:
      return 'outline';
  }
}

function formatDuration(
  durationMs: number | null,
  startedAt: string,
  completedAt: string | null
) {
  const started = new Date(startedAt).getTime();
  const finished = completedAt ? new Date(completedAt).getTime() : null;
  const ms = durationMs ?? (finished ? finished - started : null);

  if (!ms || ms <= 0) {
    return 'Duration unavailable';
  }

  const totalSeconds = Math.round(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (minutes === 0) {
    return `${seconds}s`;
  }

  return `${minutes}m ${seconds.toString().padStart(2, '0')}s`;
}
