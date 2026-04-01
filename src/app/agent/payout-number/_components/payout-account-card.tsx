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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { PayoutAccount } from '@/lib/actions/payout.actions';
import { deactivateAgentPayoutAccount } from '@/lib/actions/payout.actions';
import Image from 'next/image';
import { useMemo, useState, useTransition } from 'react';
import { toast } from 'sonner';

interface PayoutAccountCardProps {
  account: PayoutAccount;
  onDeactivated?: () => Promise<void> | void;
}

const providerLabelMap: Record<any, string> = {
  BKASH: 'bKash',
  NAGAD: 'Nagad',
  ROCKET: 'Rocket',
  UPAY: 'Upay'
};

const providerLogoMap: Record<any, string> = {
  BKASH: '/assets/bKash.png',
  NAGAD: '/assets/nagad.png',
  ROCKET: '/assets/rocket.png',
  UPAY: '/assets/upay.png',
  BINANCE: '/assets/binance.png'
};

const typeLabelMap: Record<string, string> = {
  AGENT: 'Agent',
  MERCHANT: 'Merchant',
  PERSONAL: 'Personal'
};

const approvalBadge: Record<string, { label: string; className: string }> = {
  APPROVED: {
    label: 'Admin approved',
    className:
      'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'
  },
  PENDING: {
    label: 'Pending admin',
    className:
      'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200'
  },
  REJECTED: {
    label: 'Rejected',
    className:
      'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200'
  }
};

export function PayoutAccountCard({
  account,
  onDeactivated
}: PayoutAccountCardProps) {
  const providerLabel = providerLabelMap[account.provider] ?? account.provider;
  const typeLabel =
    typeLabelMap[account.mobileBankingType] ?? account.mobileBankingType;
  const providerLogo = providerLogoMap[account.provider];

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [confirmationInput, setConfirmationInput] = useState('');
  const [isSubmitting, startTransition] = useTransition();

  const masked =
    account.accountNumber.length > 6
      ? `${account.accountNumber.slice(0, 3)}${'•'.repeat(
          account.accountNumber.length - 6
        )}${account.accountNumber.slice(-3)}`
      : account.accountNumber;

  const approval =
    approvalBadge[account.approvalStatus] ?? approvalBadge.PENDING;
  const activation = account.isActive
    ? {
        label: 'Active',
        className:
          'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'
      }
    : {
        label: 'Inactive',
        className:
          'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
      };
  const verification = account.isVerified
    ? {
        label: 'Verified',
        className:
          'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200'
      }
    : {
        label: 'Not verified',
        className:
          'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
      };

  const canDeactivate = account.isActive === true;

  const confirmationMatches = useMemo(() => {
    return (
      confirmationInput.replace(/\s|-/g, '') ===
      account.accountNumber.replace(/\s|-/g, '')
    );
  }, [account.accountNumber, confirmationInput]);

  const handleDeactivate = () => {
    startTransition(async () => {
      const result = await deactivateAgentPayoutAccount({
        accountId: account.id,
        confirmationNumber: confirmationInput
      });

      if (!result.success) {
        toast.error(result.error || 'Failed to deactivate number');
        return;
      }

      toast.success('Number deactivated');
      setIsDialogOpen(false);
      setConfirmationInput('');
      await onDeactivated?.();
    });
  };

  return (
    <div className='flex items-start gap-3 rounded-lg border border-slate-200 bg-white px-3 py-3 text-xs shadow-sm dark:border-slate-700 dark:bg-slate-900'>
      <div className='flex w-10 items-center justify-center border-slate-200'>
        {providerLogo ? (
          <Image
            src={providerLogo}
            alt={providerLabel}
            width={120}
            height={50}
            className='object-contain'
            priority={false}
          />
        ) : (
          <span className='text-[11px] font-semibold text-slate-400 uppercase'>
            {providerLabel.slice(0, 2)}
          </span>
        )}
      </div>
      <div className='flex-1 space-y-2'>
        <div className='flex flex-wrap items-start justify-between gap-2'>
          <div>
            <p className='text-[13px] font-semibold text-slate-900 dark:text-slate-50'>
              {account.accountLabel || `${providerLabel} ${typeLabel} account`}
            </p>
            <p className='text-[11px] tracking-wide text-slate-400 uppercase'>
              {typeLabel} • {providerLabel}
            </p>
          </div>
          <div className='flex flex-wrap gap-1.5'>
            {/* <Badge className={`text-[10px] ${approval.className}`}>
              {approval.label}
            </Badge> */}
            <Badge className={`text-[10px] ${activation.className}`}>
              {activation.label}
            </Badge>
            <Badge className={`text-[10px] ${verification.className}`}>
              {verification.label}
            </Badge>
          </div>
        </div>

        <div className='flex flex-wrap justify-between text-[11px] text-slate-600 dark:text-slate-300'>
          <span className='mr-2'>
            Name:{' '}
            <span className='font-medium text-slate-800 dark:text-slate-100'>
              {account.accountName}
            </span>
          </span>
          <span>
            Number:{' '}
            <span className='font-medium text-slate-800 dark:text-slate-100'>
              {masked}
            </span>
          </span>
        </div>

        <div className='flex flex-wrap justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400'>
          <span>Total payouts: {account.totalPayouts}</span>
          <span>Landings: {account.landingCount.toLocaleString()}</span>
          <span>
            ৳
            {account.totalAmountPaid.toLocaleString(undefined, {
              maximumFractionDigits: 0
            })}
          </span>
        </div>

        {canDeactivate && (
          <div className='pt-1'>
            <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <AlertDialogTrigger asChild>
                <Button size='sm' variant='destructive'>
                  Deactivate
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Deactivate payout number</AlertDialogTitle>
                  <AlertDialogDescription className='space-y-2 text-slate-600 dark:text-slate-300'>
                    <p>
                      This will make the number inactive until an admin
                      activates it again. Type the full payout number to
                      confirm.
                    </p>
                    <p className='font-mono text-xs text-slate-500'>
                      {account.accountNumber}
                    </p>
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <div className='space-y-2'>
                  <label className='text-xs text-slate-600 dark:text-slate-300'>
                    Enter payout number to confirm
                  </label>
                  <Input
                    value={confirmationInput}
                    onChange={(e) => setConfirmationInput(e.target.value)}
                    placeholder='Type exact payout number'
                  />
                </div>
                <AlertDialogFooter>
                  <AlertDialogCancel disabled={isSubmitting}>
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    className='bg-rose-600 hover:bg-rose-500'
                    disabled={!confirmationMatches || isSubmitting}
                    onClick={handleDeactivate}
                  >
                    {isSubmitting ? 'Deactivating...' : 'Confirm'}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </div>
    </div>
  );
}
