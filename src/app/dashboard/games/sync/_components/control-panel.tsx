'use client';

import { useMemo, useState, useTransition } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { Loader2, PlayCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import type { SyncSettingsState, SyncStatusData } from './types';

type SyncControlPanelProps = {
  status: SyncStatusData;
  settings: SyncSettingsState;
};

const FREQUENCY_OPTIONS = [
  { label: 'Every 15 minutes', value: 15 },
  { label: 'Every 30 minutes', value: 30 },
  { label: 'Every hour', value: 60 },
  { label: 'Every 2 hours', value: 120 },
  { label: 'Every 6 hours', value: 360 },
  { label: 'Every 12 hours', value: 720 },
  { label: 'Every day', value: 1440 },
  { label: 'Every 2 days', value: 2880 }
];

export function SyncControlPanel({ status, settings }: SyncControlPanelProps) {
  const router = useRouter();
  const [isSyncing, setIsSyncing] = useState(false);
  const [isUpdating, startTransition] = useTransition();

  const lastSync = status.currentSync ?? status.latestSync;

  const lastSyncLabel = useMemo(() => {
    if (!lastSync) {
      return 'No syncs recorded yet';
    }

    return formatDistanceToNow(new Date(lastSync.startedAt), {
      addSuffix: true
    });
  }, [lastSync]);

  const triggerSync = async () => {
    setIsSyncing(true);
    try {
      const response = await fetch('/api/v1/slotegrator/sync/games', {
        method: 'POST'
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        if (response.status === 409) {
          toast.error(payload.error ?? 'A sync is already running');
        } else {
          toast.error(payload.error ?? 'Failed to start sync');
        }
        return;
      }

      toast.success('Game sync started');
      router.refresh();
    } catch (error) {
      console.error('[sync] manual trigger failed', error);
      toast.error('Failed to start sync');
    } finally {
      setIsSyncing(false);
    }
  };

  const updateSettings = (payload: Partial<SyncSettingsState>) => {
    startTransition(async () => {
      try {
        const response = await fetch('/api/v1/slotegrator/sync/settings', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          const errorMessage = Array.isArray(data.error)
            ? data.error[0]?.message
            : (data.error ?? 'Failed to update settings');
          toast.error(errorMessage);
          return;
        }

        toast.success('Sync settings updated');
        router.refresh();
      } catch (error) {
        console.error('[sync] settings update failed', error);
        toast.error('Failed to update sync settings');
      }
    });
  };

  const runningSync = status.currentSync;
  const runningProgress = runningSync?.totalGames
    ? Math.min(
        100,
        Math.round((runningSync.processedGames / runningSync.totalGames) * 100)
      )
    : null;

  return (
    <Card className='border-border/60 bg-card/80 backdrop-blur'>
      <CardHeader className='space-y-1'>
        <CardTitle>Sync control panel</CardTitle>
        <p className='text-muted-foreground text-sm'>
          Launch manual syncs, monitor the latest job, and configure auto-sync
          behaviour.
        </p>
      </CardHeader>
      <CardContent className='space-y-6'>
        <div className='bg-muted/30 flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4'>
          <div className='space-y-1'>
            <p className='text-muted-foreground text-xs font-semibold tracking-wide uppercase'>
              Sync status
            </p>
            <div className='flex items-center gap-2'>
              <Badge variant={status.isRunning ? 'default' : 'outline'}>
                {status.isRunning ? 'Running' : 'Idle'}
              </Badge>
              <span className='text-muted-foreground text-sm'>
                Last sync {lastSyncLabel}
              </span>
            </div>
          </div>
          <div className='flex items-center gap-3'>
            <Button
              onClick={triggerSync}
              disabled={isSyncing || status.isRunning}
              className='gap-2'
            >
              {isSyncing ? (
                <Loader2 className='h-4 w-4 animate-spin' />
              ) : (
                <PlayCircle className='h-4 w-4' />
              )}
              {status.isRunning ? 'Sync in progress' : 'Start manual sync'}
            </Button>
          </div>
        </div>

        {runningSync ? (
          <div className='bg-muted/20 rounded-lg border p-4'>
            <p className='text-muted-foreground text-xs font-semibold tracking-wide uppercase'>
              Active sync
            </p>
            <div className='mt-2 grid gap-3 text-sm sm:grid-cols-2'>
              <div>
                <p className='text-muted-foreground text-xs'>Started</p>
                <p className='font-medium'>
                  {new Date(runningSync.startedAt).toLocaleString()}
                </p>
              </div>
              <div>
                <p className='text-muted-foreground text-xs'>Progress</p>
                <p className='font-medium'>
                  {runningSync.processedGames.toLocaleString()} /{' '}
                  {runningSync.totalGames?.toLocaleString() ?? '—'} games
                  {runningProgress !== null ? ` (${runningProgress}%)` : ''}
                </p>
              </div>
              <div>
                <p className='text-muted-foreground text-xs'>Added</p>
                <p className='font-medium'>
                  {runningSync.newGames.toLocaleString()}
                </p>
              </div>
              <div>
                <p className='text-muted-foreground text-xs'>Updated</p>
                <p className='font-medium'>
                  {runningSync.updatedGames.toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        ) : null}

        <Separator />

        <div className='flex flex-wrap items-center gap-4'>
          <div className='flex items-center gap-3'>
            <Switch
              id='auto-sync-toggle'
              checked={settings.autoSyncEnabled}
              disabled={isUpdating}
              onCheckedChange={(checked) =>
                updateSettings({ autoSyncEnabled: checked })
              }
            />
            <Label htmlFor='auto-sync-toggle' className='text-sm font-medium'>
              Enable auto sync
            </Label>
          </div>

          <div className='flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3'>
            <Label htmlFor='sync-frequency' className='text-sm font-medium'>
              Auto-sync frequency
            </Label>
            <Select
              value={String(settings.frequencyMinutes)}
              onValueChange={(value) =>
                updateSettings({ frequencyMinutes: Number(value) })
              }
              disabled={isUpdating}
            >
              <SelectTrigger id='sync-frequency' className='w-[200px]'>
                <SelectValue placeholder='Select frequency' />
              </SelectTrigger>
              <SelectContent>
                {FREQUENCY_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={String(option.value)}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className='grid gap-4 sm:grid-cols-2'>
          <InfoBlock
            title='Rate limiting'
            value={`${settings.rateLimitSeconds}s between API calls`}
            description='Configured delay between Slotegrator requests.'
          />
          <InfoBlock
            title='Batch size'
            value={`${settings.batchSize} games per page`}
            description='Requested per-page size when fetching the games catalog.'
          />
        </div>
      </CardContent>
    </Card>
  );
}

function InfoBlock({
  title,
  value,
  description,
  className
}: {
  title: string;
  value: string;
  description?: string;
  className?: string;
}) {
  return (
    <div className={cn('bg-muted/20 rounded-lg border p-4', className)}>
      <p className='text-muted-foreground text-xs font-semibold tracking-wide uppercase'>
        {title}
      </p>
      <p className='mt-1 text-sm font-medium'>{value}</p>
      {description ? (
        <p className='text-muted-foreground text-xs'>{description}</p>
      ) : null}
    </div>
  );
}
