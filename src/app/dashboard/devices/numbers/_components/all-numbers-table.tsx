'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  adminUpdatePayoutAccountStatus,
  adminUpdatePayoutAccountVerification,
  type ProviderTypeNumber
} from '@/lib/actions/payout.actions';
import { cn } from '@/lib/utils';
import { Copy, RefreshCw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';

export type FlatNumberRow = ProviderTypeNumber & {
  providerLabel: string;
  typeLabel: string;
};

interface AllNumbersTableProps {
  numbers: FlatNumberRow[];
  adminId: string;
}

export function AllNumbersTable({ numbers, adminId }: AllNumbersTableProps) {
  const router = useRouter();
  const [pendingAccountId, setPendingAccountId] = useState<string | null>(null);
  const [pendingVerifyId, setPendingVerifyId] = useState<string | null>(null);
  const [isUpdatingStatus, startStatusTransition] = useTransition();
  const [isUpdatingVerification, startVerificationTransition] = useTransition();

  const handleToggleStatus = (accountId: string, nextValue: boolean) => {
    setPendingAccountId(accountId);
    startStatusTransition(async () => {
      const result = await adminUpdatePayoutAccountStatus(
        accountId,
        nextValue,
        adminId
      );
      setPendingAccountId(null);
      if (!result.success) {
        toast.error(result.error || 'Failed to update status');
        return;
      }
      toast.success('Number updated');
      router.refresh();
    });
  };

  const handleToggleVerification = (accountId: string, nextValue: boolean) => {
    setPendingVerifyId(accountId);
    startVerificationTransition(async () => {
      const result = await adminUpdatePayoutAccountVerification(
        accountId,
        nextValue,
        adminId
      );
      setPendingVerifyId(null);
      if (!result.success) {
        toast.error(result.error || 'Failed to update verification');
        return;
      }
      toast.success(
        nextValue ? 'Number verified successfully' : 'Verification removed'
      );
      router.refresh();
    });
  };

  if (!numbers.length) {
    return (
      <div className='rounded-2xl border border-dashed border-slate-200 bg-white p-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400'>
        No numbers found.
      </div>
    );
  }

  return (
    <div className='space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900'>
      <div>
        <h3 className='text-base font-semibold text-slate-900 dark:text-slate-50'>
          All numbers
        </h3>
        <p className='text-xs text-slate-500 dark:text-slate-400'>
          Manage every payout number from a single table
        </p>
      </div>
      <div className='overflow-x-auto'>
        <table className='w-full min-w-[760px] text-left text-sm'>
          <thead>
            <tr className='border-b border-slate-100 text-xs tracking-wide text-slate-500 uppercase dark:border-slate-800'>
              <th className='py-2 pr-3'>Provider</th>
              <th className='py-2 pr-3'>Number</th>
              <th className='py-2 pr-3'>Agent</th>
              <th className='py-2 pr-3'>Status</th>
              <th className='py-2 pr-3'>Verification</th>
              <th className='py-2 pr-3 text-right'>Actions</th>
            </tr>
          </thead>
          <tbody>
            {numbers.map((number) => (
              <tr
                key={number.id}
                className='border-b border-slate-100 last:border-none dark:border-slate-800'
              >
                <td className='py-3 pr-3 text-slate-700 dark:text-slate-200'>
                  <div className='font-medium'>{number.providerLabel}</div>
                  <div className='text-xs text-slate-500'>
                    {number.typeLabel}
                  </div>
                </td>
                <td className='py-3 pr-3 font-mono text-slate-900 dark:text-slate-100'>
                  <div className='flex items-center gap-2'>
                    {number.accountNumber}
                    <button
                      className='hover:text-primary text-slate-400 transition'
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(
                            number.accountNumber
                          );
                          toast.success('Number copied');
                        } catch {
                          toast.error('Clipboard unavailable');
                        }
                      }}
                    >
                      <Copy className='h-3.5 w-3.5' />
                    </button>
                  </div>
                  <div className='text-[11px] text-slate-400'>
                    {number.accountLabel || number.accountName}
                  </div>
                </td>
                <td className='py-3 pr-3 text-xs text-slate-600 dark:text-slate-300'>
                  <div>{number.agentName ?? 'Unknown agent'}</div>
                  {number.deviceName && (
                    <div className='text-[11px] text-slate-400'>
                      Device: {number.deviceName}
                    </div>
                  )}
                </td>
                <td className='py-3 pr-3'>
                  <Badge
                    variant='secondary'
                    className={cn(
                      'text-xs',
                      number.isActive
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-200'
                        : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    )}
                  >
                    {number.isActive ? 'Active' : 'Disabled'}
                  </Badge>
                </td>
                <td className='py-3 pr-3'>
                  <Badge
                    variant='secondary'
                    className={
                      number.isVerified
                        ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-200'
                        : 'bg-amber-100 text-amber-700'
                    }
                  >
                    {number.isVerified ? 'Verified' : 'Pending'}
                  </Badge>
                </td>
                <td className='py-3 pr-3'>
                  <div className='flex justify-end gap-2'>
                    <Button
                      size='sm'
                      variant={number.isActive ? 'outline' : 'default'}
                      disabled={
                        isUpdatingStatus && pendingAccountId === number.id
                      }
                      onClick={() =>
                        handleToggleStatus(number.id, !number.isActive)
                      }
                    >
                      {isUpdatingStatus && pendingAccountId === number.id ? (
                        <RefreshCw className='h-4 w-4 animate-spin' />
                      ) : number.isActive ? (
                        'Disable'
                      ) : (
                        'Enable'
                      )}
                    </Button>
                    <Button
                      size='sm'
                      variant={number.isVerified ? 'outline' : 'default'}
                      disabled={
                        isUpdatingVerification && pendingVerifyId === number.id
                      }
                      onClick={() =>
                        handleToggleVerification(number.id, !number.isVerified)
                      }
                    >
                      {isUpdatingVerification &&
                      pendingVerifyId === number.id ? (
                        <RefreshCw className='h-4 w-4 animate-spin' />
                      ) : number.isVerified ? (
                        'Unverify'
                      ) : (
                        'Verify'
                      )}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
