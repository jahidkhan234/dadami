'use client';

import { Button } from '@/components/ui/button';
import type { DeviceWithAccounts } from '@/lib/actions/payout.actions';
import { copyToClipboard } from '@/lib/copy';
import {
  IconBolt,
  IconClock,
  IconDeviceMobile,
  IconKey
} from '@tabler/icons-react';
import { Copy } from 'lucide-react';
import { PayoutAccountCard } from './payout-account-card';

interface DeviceCardProps {
  device: DeviceWithAccounts;
  onRefresh?: () => Promise<void> | void;
}

export function DeviceCard({ device, onRefresh }: DeviceCardProps) {
  const lastSeen = device.lastSeen ?? null;
  const activeNumbers = device.payoutAccounts.filter(
    (acc) => acc.isActive
  ).length;
  const showActivationCard = Boolean(device.activationKey);
  const canCopyActivationKey = showActivationCard && !device.isActive;

  return (
    <div className='rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900'>
      <div className='flex flex-col gap-3 md:flex-row md:items-start md:justify-between'>
        <div className='flex flex-1 items-start gap-3'>
          <div className='flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800'>
            <IconDeviceMobile className='h-6 w-6 text-slate-600 dark:text-slate-200' />
          </div>
          <div className='flex-1 space-y-1'>
            <div className='flex flex-wrap items-center gap-2'>
              <p className='text-sm font-semibold text-slate-900 dark:text-slate-50'>
                {device.name || 'Unnamed device'}
              </p>
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  device.isActive
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-200'
                    : 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-200'
                }`}
              >
                {device.isActive ? 'Active' : 'Waiting'}
              </span>
              {device.isOnline && (
                <span className='inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-200'>
                  <IconBolt className='h-3 w-3' />
                  Live
                </span>
              )}
            </div>
            <p className='text-xs text-slate-500 dark:text-slate-400'>
              {device.email}
            </p>
            {lastSeen && (
              <p className='flex items-center gap-1 text-[11px] text-slate-400 dark:text-slate-500'>
                <IconClock className='h-3 w-3' />
                Last pulse {new Date(lastSeen).toLocaleString()}
              </p>
            )}
            <p className='text-[11px] tracking-wide text-slate-400 uppercase'>
              {device.isActive
                ? 'Activated device'
                : 'Waiting for admin activation'}
            </p>
          </div>
        </div>
        <div className='rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300'>
          <p className='font-semibold'>
            {device.payoutAccounts.length} numbers ({activeNumbers} active)
          </p>
          <p className='text-[11px] text-slate-500 dark:text-slate-400'>
            {device.totalSmsProcessed.toLocaleString()} SMS processed
          </p>
        </div>
      </div>

      {showActivationCard && (
        <div className='mt-3 rounded-xl border border-dashed border-slate-300 bg-gradient-to-r from-slate-50 to-white px-4 py-3 text-sm dark:from-slate-900 dark:to-slate-900'>
          <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
            <div>
              <p className='text-[11px] font-semibold text-slate-500 uppercase'>
                Activation key
              </p>
              <div className='flex items-center gap-2 font-mono text-lg font-semibold text-slate-900 dark:text-white'>
                <IconKey className='h-4 w-4 text-indigo-500' />
                {device?.activationKey?.slice(0, 4)}••••••••
                {device?.activationKey?.slice(-4)}
              </div>
              {device.activationKeyExpiresAt && (
                <p className='text-[11px] text-slate-500'>
                  Expires{' '}
                  {new Date(device.activationKeyExpiresAt).toLocaleString()}
                </p>
              )}
            </div>
            <Button
              size='sm'
              variant={canCopyActivationKey ? 'outline' : 'secondary'}
              disabled={!canCopyActivationKey}
              onClick={() =>
                copyToClipboard(
                  device.activationKey || '',
                  `${device.activationKey?.slice(0, 4)}••••••••${device.activationKey?.slice(-4)}'s activation key copied`
                )
              }
              className='min-w-[120px]'
            >
              {canCopyActivationKey ? (
                <>
                  <Copy className='mr-2 h-3.5 w-3.5' />
                  Copy key
                </>
              ) : (
                'Activated'
              )}
            </Button>
          </div>
        </div>
      )}

      {device.payoutAccounts.length > 0 && (
        <div className='mt-3 space-y-2'>
          {device.payoutAccounts.map((account) => (
            <PayoutAccountCard
              key={account.id}
              account={account}
              onDeactivated={onRefresh}
            />
          ))}
        </div>
      )}
    </div>
  );
}
