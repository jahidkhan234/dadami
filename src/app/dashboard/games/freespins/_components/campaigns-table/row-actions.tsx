'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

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
import { Separator } from '@/components/ui/separator';
import { format } from 'date-fns';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle,
  Eye,
  Loader2,
  RotateCcw,
  Ticket
} from 'lucide-react';
import { toast } from 'sonner';

import {
  cancelFreespinCampaignAction,
  deleteFreespinCampaignAction
} from '@/lib/actions/freespin-campaign.actions';
import { formatDate, formatTimeAgo } from '@/lib/format';

import type { FreespinCampaignRow } from './types';
import { columns as campaignColumns } from './columns';

interface CampaignActionsCellProps {
  campaign: FreespinCampaignRow;
}

function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  switch (normalized) {
    case 'active':
      return (
        <Badge className='bg-green-500/15 text-green-600 dark:text-green-300'>
          Active
        </Badge>
      );
    case 'completed':
      return (
        <Badge className='bg-primary/15 text-primary dark:text-primary-100'>
          Completed
        </Badge>
      );
    case 'expired':
      return (
        <Badge className='bg-yellow-500/15 text-yellow-600 dark:text-yellow-300'>
          Expired
        </Badge>
      );
    case 'cancelled':
      return (
        <Badge className='bg-red-500/15 text-red-600 dark:text-red-300'>
          Cancelled
        </Badge>
      );
    default:
      return <Badge variant='outline'>{status}</Badge>;
  }
}

export function CampaignActionsCell({ campaign }: CampaignActionsCellProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [isDeleting, startDeleteTransition] = useTransition();

  const spinsUsed = campaign.quantity - campaign.quantityLeft;
  const usageRate = campaign.quantity
    ? Math.round((spinsUsed / campaign.quantity) * 100)
    : 0;

  const canCancel = ['active', 'running', 'processing'].includes(
    campaign.status.toLowerCase()
  );

  const handleCancel = () => {
    startTransition(async () => {
      const result = await cancelFreespinCampaignAction({ id: campaign.id });
      if (result.success) {
        toast.success('Campaign cancelled successfully');
        router.refresh();
        setOpen(false);
      } else {
        toast.error(result.error ?? 'Unable to cancel campaign');
      }
    });
  };

  const handleDelete = () => {
    startDeleteTransition(async () => {
      const result = await deleteFreespinCampaignAction({ id: campaign.id });
      if (result.success) {
        toast.success('Campaign deleted');
        router.refresh();
      } else {
        toast.error(result.error ?? 'Unable to delete campaign');
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button
        variant='ghost'
        size='icon'
        className='size-8'
        aria-label='View campaign details'
        onClick={() => setOpen(true)}
      >
        <Eye className='h-4 w-4' />
      </Button>

      <DialogContent className='max-w-3xl'>
        <DialogHeader className='space-y-2 text-left'>
          <DialogTitle className='flex items-center justify-between gap-3'>
            <span>
              {campaign.title ?? campaign.templateKey ?? campaign.game.name}
            </span>
            <StatusBadge status={campaign.status} />
          </DialogTitle>
          <DialogDescription className='flex items-center gap-2 text-sm'>
            <Ticket className='h-4 w-4 opacity-60' />
            Campaign #{campaign.freespinId}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className='max-h-[70vh] pr-4'>
          <section className='space-y-4'>
            <div className='grid gap-6 md:grid-cols-[220px_1fr]'>
              <div className='bg-muted/10 space-y-3 rounded-lg border p-4'>
                <h4 className='text-muted-foreground text-sm font-semibold'>
                  Player details
                </h4>
                <div className='space-y-1 text-sm'>
                  <p className='font-medium'>{campaign.playerName}</p>
                  <p className='text-muted-foreground'>
                    {campaign.user.email ?? campaign.user.username}
                  </p>
                </div>
                <Separator />
                <div className='space-y-1 text-sm'>
                  <p className='text-muted-foreground'>Game</p>
                  <p className='font-medium'>{campaign.game.name}</p>
                  <p className='text-muted-foreground text-xs'>
                    {campaign.game.provider}
                  </p>
                </div>
              </div>

              <div className='space-y-3 rounded-lg border p-4'>
                <h4 className='text-muted-foreground text-sm font-semibold'>
                  Campaign insights
                </h4>
                <div className='grid gap-3 sm:grid-cols-2'>
                  <DetailItem label='Total spins' value={campaign.quantity} />
                  <DetailItem
                    label='Spins remaining'
                    value={campaign.quantityLeft}
                  />
                  <DetailItem label='Spins used' value={spinsUsed} />
                  <DetailItem
                    label='Usage rate'
                    value={`${usageRate}%`}
                    helperText={
                      usageRate >= 75
                        ? 'Great engagement'
                        : usageRate <= 25
                          ? 'Low engagement'
                          : undefined
                    }
                  />
                </div>
              </div>
            </div>

            <div className='grid gap-4 md:grid-cols-2'>
              <CardItem
                icon={CalendarClock}
                title='Created'
                primary={format(campaign.createdAt, 'PPpp')}
                secondary={formatTimeAgo(campaign.createdAt, {
                  addSuffix: true
                })}
              />
              <CardItem
                icon={CalendarClock}
                title='Valid until'
                primary={format(campaign.validUntil, 'PPpp')}
                secondary={formatTimeAgo(campaign.validUntil, {
                  addSuffix: true
                })}
              />
            </div>

            <div className='bg-muted/10 space-y-3 rounded-lg border p-4'>
              <h4 className='text-muted-foreground text-sm font-semibold'>
                Terms & conditions
              </h4>
              {campaign.terms ? (
                <p className='text-muted-foreground text-sm leading-relaxed whitespace-pre-wrap'>
                  {campaign.terms}
                </p>
              ) : (
                <p className='text-muted-foreground text-sm'>
                  No custom terms provided for this campaign.
                </p>
              )}
            </div>
          </section>
        </ScrollArea>

        <DialogFooter className='flex-col gap-2 sm:flex-row sm:justify-between'>
          <div className='text-muted-foreground flex items-center gap-2 text-xs'>
            <AlertCircle className='h-4 w-4' />
            Cancelling will prevent players from using remaining spins.
          </div>
          <div className='flex w-full flex-col gap-2 sm:w-auto sm:flex-row'>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant='destructive'
                  disabled={isDeleting}
                  className='sm:min-w-[120px]'
                >
                  {isDeleting ? (
                    <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                  ) : null}
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete campaign</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. The campaign and its audit
                    history will be removed permanently.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel disabled={isDeleting}>
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    className='bg-destructive text-destructive-foreground hover:bg-destructive/90'
                    disabled={isDeleting}
                    onClick={handleDelete}
                  >
                    {isDeleting ? (
                      <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                    ) : null}
                    Delete campaign
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <Button
              variant='secondary'
              disabled={!canCancel || isPending}
              onClick={handleCancel}
              className='sm:min-w-[140px]'
            >
              {isPending ? (
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
              ) : (
                <RotateCcw className='mr-2 h-4 w-4' />
              )}
              Cancel campaign
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DetailItem({
  label,
  value,
  helperText
}: {
  label: string;
  value: string | number;
  helperText?: string;
}) {
  return (
    <div className='bg-background/50 rounded-lg border p-3'>
      <p className='text-muted-foreground text-xs tracking-wide uppercase'>
        {label}
      </p>
      <p className='text-lg font-semibold'>{value}</p>
      {helperText ? (
        <p className='text-muted-foreground text-xs'>{helperText}</p>
      ) : null}
    </div>
  );
}

function CardItem({
  icon: Icon,
  title,
  primary,
  secondary
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  primary: string;
  secondary?: string;
}) {
  return (
    <div className='bg-muted/10 flex items-start gap-3 rounded-lg border p-4'>
      <Icon className='text-muted-foreground mt-0.5 h-4 w-4' />
      <div className='space-y-1'>
        <p className='text-muted-foreground text-xs font-semibold tracking-wide uppercase'>
          {title}
        </p>
        <p className='text-sm font-medium'>{primary}</p>
        {secondary ? (
          <p className='text-muted-foreground text-xs'>{secondary}</p>
        ) : null}
      </div>
    </div>
  );
}
