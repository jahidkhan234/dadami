'use client';

import { useState, useTransition } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import type { SyncSettingsState } from './types';

type SyncSettingsFormProps = {
  settings: SyncSettingsState;
};

export function SyncSettingsForm({ settings }: SyncSettingsFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [endpointOverride, setEndpointOverride] = useState(
    settings.endpointOverride ?? ''
  );
  const [rateLimitSeconds, setRateLimitSeconds] = useState(
    String(settings.rateLimitSeconds)
  );
  const [batchSize, setBatchSize] = useState(String(settings.batchSize));
  const [scope, setScope] = useState<SyncSettingsState['scope']>(
    settings.scope
  );
  const [providerList, setProviderList] = useState(
    settings.providerWhitelist.join('\n')
  );

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    startTransition(async () => {
      const providerWhitelist =
        scope === 'providers'
          ? providerList
              .split(/\n|,/)
              .map((value) => value.trim())
              .filter(Boolean)
          : [];

      const payload: Partial<SyncSettingsState> = {
        endpointOverride: endpointOverride.trim(),
        rateLimitSeconds: Number(rateLimitSeconds),
        batchSize: Number(batchSize),
        scope,
        providerWhitelist
      };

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
            : (data.error ?? 'Failed to update sync configuration');
          toast.error(errorMessage);
          return;
        }

        toast.success('Sync configuration updated');
        router.refresh();
      } catch (error) {
        console.error('[sync-settings] update failed', error);
        toast.error('Failed to update sync configuration');
      }
    });
  };

  return (
    <Card className='border-border/60 bg-card/80 backdrop-blur'>
      <CardHeader className='space-y-1'>
        <CardTitle>Sync configuration</CardTitle>
        <p className='text-muted-foreground text-sm'>
          Adjust low-level sync parameters such as rate limiting, batch size,
          and provider scope.
        </p>
      </CardHeader>
      <CardContent>
        <form className='grid gap-6' onSubmit={handleSubmit}>
          <div className='grid gap-2'>
            <Label htmlFor='sync-endpoint'>Custom API endpoint</Label>
            <Input
              id='sync-endpoint'
              placeholder='https://example.com/api/v1'
              value={endpointOverride}
              onChange={(event) => setEndpointOverride(event.target.value)}
              disabled={isPending}
            />
            <p className='text-muted-foreground text-xs'>
              Leave blank to use the default Slotegrator endpoint.
            </p>
          </div>

          <div className='grid gap-4 sm:grid-cols-2'>
            <div className='space-y-2'>
              <Label htmlFor='sync-rate-limit'>Rate limit (seconds)</Label>
              <Input
                id='sync-rate-limit'
                type='number'
                min={0}
                max={60}
                value={rateLimitSeconds}
                onChange={(event) => setRateLimitSeconds(event.target.value)}
                disabled={isPending}
              />
              <p className='text-muted-foreground text-xs'>
                Delay between sequential requests against the games endpoint.
              </p>
            </div>
            <div className='space-y-2'>
              <Label htmlFor='sync-batch-size'>Batch size (per page)</Label>
              <Input
                id='sync-batch-size'
                type='number'
                min={1}
                max={200}
                value={batchSize}
                onChange={(event) => setBatchSize(event.target.value)}
                disabled={isPending}
              />
              <p className='text-muted-foreground text-xs'>
                Number of games requested per page when fetching from the API.
              </p>
            </div>
          </div>

          <div className='space-y-2'>
            <Label>Sync scope</Label>
            <RadioGroup
              value={scope}
              onValueChange={(value: SyncSettingsState['scope']) =>
                setScope(value)
              }
              className='grid gap-3 sm:grid-cols-2'
              disabled={isPending}
            >
              <div className='flex items-start gap-2 rounded-lg border p-3'>
                <RadioGroupItem value='all' id='scope-all' />
                <Label htmlFor='scope-all' className='text-sm font-medium'>
                  Sync all providers
                  <p className='text-muted-foreground text-xs font-normal'>
                    Fetches every game returned by the aggregator.
                  </p>
                </Label>
              </div>
              <div className='flex items-start gap-2 rounded-lg border p-3'>
                <RadioGroupItem value='providers' id='scope-providers' />
                <Label
                  htmlFor='scope-providers'
                  className='text-sm font-medium'
                >
                  Sync specific providers
                  <p className='text-muted-foreground text-xs font-normal'>
                    Limit sync jobs to the provider list below.
                  </p>
                </Label>
              </div>
            </RadioGroup>
          </div>

          {scope === 'providers' ? (
            <div className='grid gap-2'>
              <Label htmlFor='sync-providers'>Provider whitelist</Label>
              <Textarea
                id='sync-providers'
                placeholder='ProviderA\nProviderB\nProviderC'
                value={providerList}
                onChange={(event) => setProviderList(event.target.value)}
                rows={4}
                disabled={isPending}
              />
              <p className='text-muted-foreground text-xs'>
                Enter provider names separated by commas or new lines.
              </p>
            </div>
          ) : null}

          <div className='flex justify-end gap-3'>
            <Button type='submit' disabled={isPending} className='gap-2'>
              {isPending ? <Loader2 className='h-4 w-4 animate-spin' /> : null}
              Save configuration
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
