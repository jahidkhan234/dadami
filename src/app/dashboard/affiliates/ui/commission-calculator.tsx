'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  adminReconcileAffiliateWeekAll,
  adminRunAffiliateDailySettlement
} from '@/lib/actions/affiliate-admin.actions';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';

export function CommissionCalculator() {
  const [isPending, startTransition] = useTransition();
  const [confirmOpen, setConfirmOpen] = useState<null | 'daily' | 'weekly'>(
    null
  );
  const [lastResult, setLastResult] = useState<{
    mode: 'daily' | 'weekly';
    ok?: number;
    total?: number;
  } | null>(null);

  const runDaily = () => {
    startTransition(async () => {
      try {
        await adminRunAffiliateDailySettlement({ mode: 'yesterday' });
        setLastResult({ mode: 'daily' });
        toast.success('Daily calculation done (yesterday)');
      } catch (e: unknown) {
        toast.error((e as Error)?.message || 'Failed');
      }
    });
  };

  const runWeeklyAll = () => {
    startTransition(async () => {
      try {
        const res = await adminReconcileAffiliateWeekAll();
        setLastResult({ mode: 'weekly', ok: res.ok, total: res.total });
        toast.success(`Weekly calculation done (ok ${res.ok}/${res.total})`);
      } catch (e: unknown) {
        toast.error((e as Error)?.message || 'Failed');
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className='text-sm'>Daily Commission Calculator</CardTitle>
        <p className='text-muted-foreground text-xs'>
          For each affiliate&apos;s referred users: BET - WIN (last 24h) = net
          loss; commission = net loss × rate. Negative balance carries over.
        </p>
      </CardHeader>
      <CardContent className='space-y-4'>
        <div className='flex flex-wrap gap-2'>
          <AlertDialog
            open={confirmOpen === 'daily'}
            onOpenChange={(o) => !o && setConfirmOpen(null)}
          >
            <AlertDialogTrigger asChild>
              <Button
                onClick={() => setConfirmOpen('daily')}
                disabled={isPending}
              >
                Run Daily Calculation
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Confirm daily calculation</AlertDialogTitle>
                <AlertDialogDescription>
                  This will calculate affiliate daily delta for yesterday and
                  update balances. Continue?
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    setConfirmOpen(null);
                    runDaily();
                  }}
                >
                  Run
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <AlertDialog
            open={confirmOpen === 'weekly'}
            onOpenChange={(o) => !o && setConfirmOpen(null)}
          >
            <AlertDialogTrigger asChild>
              <Button
                variant='outline'
                onClick={() => setConfirmOpen('weekly')}
                disabled={isPending}
              >
                Weekly total calculation (+/-)
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Confirm weekly calculation</AlertDialogTitle>
                <AlertDialogDescription>
                  This will reconcile the current week for all affiliates and
                  adjust balances if needed. Continue?
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    setConfirmOpen(null);
                    runWeeklyAll();
                  }}
                >
                  Run
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
        {lastResult && (
          <div className='bg-muted/50 rounded-md border p-3 text-sm'>
            <div className='font-medium'>Last run</div>
            <div className='text-muted-foreground'>
              {lastResult.mode === 'daily'
                ? 'Daily calculation (yesterday) completed.'
                : `Weekly: ${lastResult.ok ?? 0}/${lastResult.total ?? 0} affiliates processed.`}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
