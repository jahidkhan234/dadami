'use client';

import { useMemo, useState, useTransition } from 'react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { format } from 'date-fns';
import {
  AlertCircle,
  CalendarClock,
  Clock3,
  Eye,
  Loader2,
  TimerOff
} from 'lucide-react';
import { toast } from 'sonner';

import { formatTimeAgo } from '@/lib/format';
import {
  archiveGameSessionAction,
  terminateGameSessionAction
} from '@/lib/actions/game-session.actions';

import type { SessionBaseRow } from './session-types';

type SessionVariant = 'active' | 'history';

interface SessionActionsCellProps {
  session: SessionBaseRow;
  variant: SessionVariant;
}

function formatDuration(start: Date, end: Date | null) {
  if (!end) return '—';
  const diffMs = Math.max(end.getTime() - start.getTime(), 0);
  const totalMinutes = Math.floor(diffMs / (1000 * 60));
  if (totalMinutes < 1) return '< 1 min';
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (!hours) return `${minutes} min`;
  return `${hours}h ${minutes}m`;
}

const statusVariants: Record<string, string> = {
  active:
    'border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-950 dark:text-green-300',
  completed:
    'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300',
  expired:
    'border-yellow-200 bg-yellow-50 text-yellow-700 dark:border-yellow-900 dark:bg-yellow-950 dark:text-yellow-300',
  timeout:
    'border-orange-200 bg-orange-50 text-orange-600 dark:border-orange-900 dark:bg-orange-950 dark:text-orange-300',
  terminated:
    'border-red-200 bg-red-50 text-red-600 dark:border-red-900 dark:bg-red-950 dark:text-red-300',
  archived: 'border-muted-foreground/30 bg-muted text-muted-foreground'
};

export function SessionActionsCell({
  session,
  variant
}: SessionActionsCellProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, startTransition] = useTransition();

  const timeline = useMemo(() => {
    const entries = [
      {
        label: 'Started',
        value: format(session.createdAt, 'PPpp'),
        helper: formatTimeAgo(session.createdAt, { addSuffix: true })
      },
      {
        label: 'Last activity',
        value: format(session.lastActivityAt ?? session.createdAt, 'PPpp'),
        helper: formatTimeAgo(session.lastActivityAt ?? session.createdAt, {
          addSuffix: true
        })
      }
    ];

    if (session.completedAt) {
      entries.push({
        label: 'Completed',
        value: format(session.completedAt, 'PPpp'),
        helper: formatTimeAgo(session.completedAt, { addSuffix: true })
      });
    } else {
      entries.push({
        label: 'Expires at',
        value: format(session.expiresAt, 'PPpp'),
        helper: formatTimeAgo(session.expiresAt, { addSuffix: true })
      });
    }

    return entries;
  }, [session]);

  const statusVariant =
    statusVariants[session.status.toLowerCase()] ??
    'border-border bg-muted text-muted-foreground';

  const canTerminate = variant === 'active';
  const canArchive =
    variant === 'history' && session.status.toLowerCase() !== 'archived';

  const handleTerminate = () => {
    startTransition(async () => {
      const result = await terminateGameSessionAction({ id: session.id });
      if (result.success) {
        toast.success('Session terminated');
        setOpen(false);
      } else {
        toast.error(result.error ?? 'Unable to terminate session');
      }
    });
  };

  const handleArchive = () => {
    startTransition(async () => {
      const result = await archiveGameSessionAction({ id: session.id });
      if (result.success) {
        toast.success('Session archived');
        setOpen(false);
      } else {
        toast.error(result.error ?? 'Unable to archive session');
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button
        variant='ghost'
        size='icon'
        className='size-8'
        aria-label='View session details'
        onClick={() => setOpen(true)}
      >
        <Eye className='h-4 w-4' />
      </Button>

      <DialogContent className='max-w-3xl'>
        <DialogHeader className='space-y-2 text-left'>
          <DialogTitle className='flex items-center justify-between gap-3'>
            <span>Session {session.sessionId}</span>
            <Badge
              variant='outline'
              className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusVariant}`}
            >
              {session.status}
            </Badge>
          </DialogTitle>
          <DialogDescription className='text-sm'>
            Player{' '}
            {session.user.name ??
              session.user.username ??
              session.user.email ??
              'N/A'}{' '}
            • {session.game.name}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className='max-h-[70vh] pr-4'>
          <section className='grid gap-6 md:grid-cols-[220px_1fr]'>
            <div className='bg-muted/10 space-y-3 rounded-lg border p-4'>
              <h4 className='text-muted-foreground text-sm font-semibold'>
                Player
              </h4>
              <div className='space-y-1 text-sm'>
                <p className='font-medium'>
                  {session.user.name ??
                    session.user.username ??
                    session.user.email ??
                    'Unknown player'}
                </p>
                <p className='text-muted-foreground'>
                  {session.user.email ?? session.user.username ?? '—'}
                </p>
              </div>
              <Separator />
              <div className='space-y-1 text-sm'>
                <p className='text-muted-foreground'>Game</p>
                <p className='font-medium'>{session.game.name}</p>
                <p className='text-muted-foreground text-xs'>
                  {session.game.provider ?? '—'}
                </p>
              </div>
            </div>

            <div className='space-y-3 rounded-lg border p-4'>
              <h4 className='text-muted-foreground text-sm font-semibold'>
                Timeline
              </h4>
              <div className='space-y-3'>
                {timeline.map((entry) => (
                  <div key={entry.label} className='flex items-start gap-3'>
                    <CalendarClock className='text-muted-foreground mt-0.5 h-4 w-4' />
                    <div>
                      <p className='text-muted-foreground text-xs font-semibold tracking-wide uppercase'>
                        {entry.label}
                      </p>
                      <p className='text-sm font-medium'>{entry.value}</p>
                      <p className='text-muted-foreground text-xs'>
                        {entry.helper}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <Separator className='my-6' />

          <section className='bg-muted/10 space-y-3 rounded-lg border p-4'>
            <h4 className='text-muted-foreground text-sm font-semibold'>
              Transactions
            </h4>
            {session.transactions.length ? (
              <div className='space-y-2'>
                {session.transactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className='bg-background flex items-center justify-between rounded-md border px-3 py-2 text-sm'
                  >
                    <div className='flex flex-col'>
                      <span className='font-semibold'>
                        {transaction.type ?? 'Transaction'}
                      </span>
                      <span className='text-muted-foreground text-xs'>
                        {format(transaction.createdAt, 'PPpp')}
                      </span>
                    </div>
                    <div className='flex items-center gap-2'>
                      {transaction.status ? (
                        <Badge
                          variant='outline'
                          className='rounded-full px-2 text-xs capitalize'
                        >
                          {transaction.status}
                        </Badge>
                      ) : null}
                      {transaction.amount !== null ? (
                        <span className='font-semibold'>
                          {transaction.amount.toFixed(2)}
                        </span>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className='text-muted-foreground text-sm'>
                No transactions recorded for this session yet.
              </p>
            )}
          </section>
        </ScrollArea>

        <DialogFooter className='flex-col gap-2 sm:flex-row sm:justify-between'>
          <div className='text-muted-foreground flex items-center gap-2 text-xs'>
            <AlertCircle className='h-4 w-4' />
            Actions will immediately update the player’s access to this session.
          </div>
          <div className='flex w-full flex-col gap-2 sm:w-auto sm:flex-row'>
            <Button
              variant='outline'
              onClick={() => setOpen(false)}
              disabled={isSubmitting}
            >
              Close
            </Button>
            {canArchive ? (
              <Button
                variant='secondary'
                disabled={isSubmitting}
                onClick={handleArchive}
              >
                {isSubmitting ? (
                  <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                ) : (
                  <TimerOff className='mr-2 h-4 w-4' />
                )}
                Archive session
              </Button>
            ) : null}
            {canTerminate ? (
              <Button
                variant='destructive'
                disabled={isSubmitting}
                onClick={handleTerminate}
              >
                {isSubmitting ? (
                  <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                ) : (
                  <Clock3 className='mr-2 h-4 w-4' />
                )}
                Terminate session
              </Button>
            ) : null}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
