'use client';

import { useState, useTransition } from 'react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { ChartNoAxesColumn, Loader2, RefreshCw } from 'lucide-react';
import { useRouter } from 'next/navigation';

import type { JackpotRow } from '../types';

interface JackpotRowActionsProps {
  jackpot: JackpotRow;
}

export function JackpotRowActions({ jackpot }: JackpotRowActionsProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const [isRefreshing, startTransition] = useTransition();

  const formattedAmount = formatCurrency(jackpot.amount, jackpot.currency);

  const handleRefresh = () => {
    startTransition(() => {
      router.refresh();
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button
        variant='ghost'
        size='icon'
        className='size-8'
        aria-label='View jackpot details'
        onClick={() => setOpen(true)}
      >
        <ChartNoAxesColumn className='h-4 w-4' />
      </Button>
      <DialogContent className='max-w-3xl'>
        <DialogHeader className='space-y-2 text-left'>
          <DialogTitle className='flex items-center justify-between gap-4'>
            <span>{jackpot.name ?? 'Unnamed jackpot'}</span>
            <Badge variant='outline' className='rounded-full px-3 py-1 text-xs'>
              {jackpot.provider}
            </Badge>
          </DialogTitle>
          <DialogDescription>
            Aggregated jackpot information retrieved from Slotegrator API.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className='max-h-[70vh] pr-4'>
          <section className='bg-muted/10 space-y-3 rounded-lg border p-4'>
            <h4 className='text-muted-foreground text-sm font-semibold'>
              Current amount
            </h4>
            <div className='text-3xl font-bold'>{formattedAmount}</div>
            <p className='text-muted-foreground text-xs'>
              Snapshot taken {new Date(jackpot.fetchedAt).toLocaleString()}.
              Slotegrator caches jackpot values for approximately 60 seconds.
            </p>
          </section>

          <section className='bg-muted/10 mt-6 space-y-3 rounded-lg border p-4'>
            <h4 className='text-muted-foreground text-sm font-semibold'>
              Provider information
            </h4>
            <div className='grid gap-2 sm:grid-cols-2'>
              <InfoItem label='Provider' value={jackpot.provider} />
              <InfoItem label='Currency' value={jackpot.currency} />
              <InfoItem label='Jackpot identifier' value={jackpot.id} />
              <InfoItem
                label='Captured at'
                value={new Date(jackpot.fetchedAt).toLocaleString()}
              />
            </div>
          </section>

          <section className='bg-muted/10 mt-6 space-y-3 rounded-lg border p-4'>
            <div className='flex items-center gap-2'>
              <ChartNoAxesColumn className='text-muted-foreground h-4 w-4' />
              <h4 className='text-muted-foreground text-sm font-semibold'>
                Historical data
              </h4>
            </div>
            <p className='text-muted-foreground text-sm'>
              Historical jackpot tracking is not yet enabled. Once a periodic
              sync job is configured, this section will display trendlines of
              jackpot growth over time based on stored snapshots.
            </p>
          </section>

          <section className='bg-muted/10 mt-6 space-y-3 rounded-lg border p-4'>
            <h4 className='text-muted-foreground text-sm font-semibold'>
              Related game
            </h4>
            <p className='text-muted-foreground text-sm'>
              The legacy `/jackpots` endpoint does not provide specific game
              identifiers. If your integration maps jackpots to particular
              games, you can extend this dashboard by referencing your internal
              mapping table and surfacing the related titles here.
            </p>
          </section>
        </ScrollArea>

        <DialogFooter className='flex-col gap-2 sm:flex-row sm:justify-between'>
          <p className='text-muted-foreground text-xs'>
            Documentation reference: Slotegrator API `/jackpots` & `/limits`
            endpoints.
          </p>
          <div className='flex w-full flex-col gap-2 sm:w-auto sm:flex-row'>
            <Button variant='outline' onClick={() => setOpen(false)}>
              Close
            </Button>
            <Button
              variant='secondary'
              onClick={handleRefresh}
              disabled={isRefreshing}
            >
              {isRefreshing ? (
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
              ) : (
                <RefreshCw className='mr-2 h-4 w-4' />
              )}
              Refresh snapshot
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className='space-y-1 text-sm'>
      <p className='text-muted-foreground text-xs tracking-wide uppercase'>
        {label}
      </p>
      <p className='font-medium'>{value}</p>
    </div>
  );
}

function formatCurrency(amount: number, currency: string) {
  if (!Number.isFinite(amount)) return '—';
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
      notation: amount >= 1_000_000 ? 'compact' : 'standard'
    }).format(amount);
  } catch (error) {
    return `${amount.toLocaleString()} ${currency}`;
  }
}
