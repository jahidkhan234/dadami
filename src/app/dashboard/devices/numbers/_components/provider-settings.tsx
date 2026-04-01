'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import {
  adminUpdateMobileBankingTypeSetting,
  adminUpdatePayoutAccountStatus,
  adminUpdatePayoutAccountVerification,
  type ProviderTypeNumberGroup
} from '@/lib/actions/payout.actions';
import {
  getMobileBankingTypeLabel,
  getProviderLabel
} from '@/lib/mobile-banking-meta';
import { cn, formatCurrency } from '@/lib/utils';
import { Copy, RefreshCw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';

interface ProviderSettingsProps {
  groups: ProviderTypeNumberGroup[];
  adminId: string;
}

export function ProviderSettings({ groups, adminId }: ProviderSettingsProps) {
  if (!groups.length) {
    return (
      <div className='rounded-2xl border border-dashed border-slate-200 bg-white p-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400'>
        No provider settings found.
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      {groups.map((group) => (
        <ProviderGroupCard
          key={`${group.provider}-${group.mobileBankingType}`}
          group={group}
          adminId={adminId}
        />
      ))}
    </div>
  );
}

function ProviderGroupCard({
  group,
  adminId
}: {
  group: ProviderTypeNumberGroup;
  adminId: string;
}) {
  const router = useRouter();
  const providerLabel = getProviderLabel(group.provider);
  const typeLabel = getMobileBankingTypeLabel(group.mobileBankingType);
  const activeNumbers = group.numbers.filter((num) => num.isActive).length;

  const [bonusInput, setBonusInput] = useState(
    group.settings.bonusPercent.toString()
  );
  const [limitInput, setLimitInput] = useState(
    group.settings.maxDepositAmount?.toString() ?? ''
  );
  const [isEnabled, setIsEnabled] = useState(group.settings.isEnabled);

  const [pendingAccountId, setPendingAccountId] = useState<string | null>(null);
  const [pendingVerifyId, setPendingVerifyId] = useState<string | null>(null);

  const [isSaving, startSaving] = useTransition();
  const [isTogglingSetting, startToggleSetting] = useTransition();
  const [isUpdatingAccount, startUpdateAccount] = useTransition();
  const [isUpdatingVerification, startUpdateVerification] = useTransition();

  const handleSaveSettings = () => {
    const payload: {
      bonusPercent?: number;
      maxDepositAmount?: number | null;
    } = {};

    const parsedBonus = Number(bonusInput);
    if (!Number.isNaN(parsedBonus)) {
      payload.bonusPercent = parsedBonus;
    }

    if (limitInput === '') {
      payload.maxDepositAmount = null;
    } else {
      const parsedLimit = Number(limitInput);
      if (!Number.isNaN(parsedLimit)) {
        payload.maxDepositAmount = parsedLimit;
      }
    }

    startSaving(async () => {
      const result = await adminUpdateMobileBankingTypeSetting(
        group.settings.id,
        adminId,
        payload
      );
      if (!result.success) {
        toast.error(result.error || 'Settings update failed');
        return;
      }
      toast.success('Settings updated');
      router.refresh();
    });
  };

  const handleToggleSetting = (value: boolean) => {
    setIsEnabled(value);
    startToggleSetting(async () => {
      const result = await adminUpdateMobileBankingTypeSetting(
        group.settings.id,
        adminId,
        { isEnabled: value }
      );
      if (!result.success) {
        toast.error(result.error || 'Failed to update status');
        setIsEnabled(!value);
        return;
      }
      router.refresh();
    });
  };

  const handleToggleAccount = (accountId: string, nextValue: boolean) => {
    setPendingAccountId(accountId);
    startUpdateAccount(async () => {
      const result = await adminUpdatePayoutAccountStatus(
        accountId,
        nextValue,
        adminId
      );
      setPendingAccountId(null);
      if (!result.success) {
        toast.error(result.error || 'Failed to update number');
        return;
      }
      toast.success('Number updated');
      router.refresh();
    });
  };

  const handleToggleVerification = (accountId: string, nextValue: boolean) => {
    setPendingVerifyId(accountId);
    startUpdateVerification(async () => {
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

  return (
    <div className='rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900'>
      <div className='flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800'>
        <div>
          <p className='text-sm font-semibold text-slate-900 dark:text-slate-50'>
            {providerLabel} &middot; {typeLabel}
          </p>
          <p className='text-xs text-slate-500 dark:text-slate-400'>
            {activeNumbers} active of {group.numbers.length} numbers
          </p>
        </div>
        <div className='flex items-center gap-2'>
          <Switch
            checked={isEnabled}
            onCheckedChange={handleToggleSetting}
            disabled={isTogglingSetting}
          />
          <span className='text-xs text-slate-500'>Active</span>
        </div>
      </div>

      <div className='grid gap-5 px-5 py-4 lg:grid-cols-5'>
        <div className='space-y-3 rounded-xl border border-slate-100 p-3 lg:col-span-2 dark:border-slate-800'>
          <div className='grid gap-3 sm:grid-cols-2'>
            <div>
              <label className='text-xs font-semibold text-slate-500'>
                Bonus %
              </label>
              <Input
                value={bonusInput}
                onChange={(event) => setBonusInput(event.target.value)}
                inputMode='numeric'
                placeholder='0'
                disabled={isSaving}
              />
            </div>
            <div>
              <label className='text-xs font-semibold text-slate-500'>
                Max limit (৳)
              </label>
              <Input
                value={limitInput}
                onChange={(event) => setLimitInput(event.target.value)}
                inputMode='numeric'
                placeholder='Unlimited'
                disabled={isSaving}
              />
            </div>
          </div>

          <Button
            onClick={handleSaveSettings}
            disabled={isSaving}
            className='w-full'
          >
            {isSaving && <RefreshCw className='mr-2 h-4 w-4 animate-spin' />}
            Save settings
          </Button>

          <div className='flex flex-wrap gap-2 text-xs text-slate-500'>
            <Badge
              variant='secondary'
              className='bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
            >
              Bonus {group.settings.bonusPercent}%
            </Badge>
            <Badge
              variant='secondary'
              className='bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
            >
              Limit{' '}
              {group.settings.maxDepositAmount
                ? formatCurrency(group.settings.maxDepositAmount)
                : 'Unlimited'}
            </Badge>
          </div>
        </div>

        <div className='lg:col-span-3'>
          <div className='space-y-3'>
            {group.numbers.length === 0 ? (
              <div className='rounded-xl border border-dashed border-slate-200 p-4 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400'>
                No numbers connected with this provider type yet.
              </div>
            ) : (
              group.numbers.map((number) => (
                <div
                  key={number.id}
                  className='flex flex-col gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900/60'
                >
                  <div className='space-y-1'>
                    <div className='flex flex-wrap items-center gap-2'>
                      <span className='font-mono text-sm text-slate-900 dark:text-slate-50'>
                        {number.accountNumber}
                      </span>
                      <button
                        className='hover:text-primary text-slate-500 transition'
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
                        aria-label='Copy number'
                      >
                        <Copy className='h-4 w-4' />
                      </button>
                      <Badge
                        variant={number.isActive ? 'default' : 'secondary'}
                        className={cn(
                          'text-xs',
                          number.isActive
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        )}
                      >
                        {number.isActive ? 'Active' : 'Disabled'}
                      </Badge>
                      {!number.isVerified && (
                        <Badge
                          variant='secondary'
                          className='bg-amber-100 text-amber-700'
                        >
                          Not verified
                        </Badge>
                      )}
                    </div>
                    <p className='text-xs text-slate-500 dark:text-slate-400'>
                      {number.accountLabel || number.accountName} · Agent:{' '}
                      {number.agentName ?? 'Unknown'}
                      {number.deviceName
                        ? ` · Device: ${number.deviceName}`
                        : ''}
                    </p>
                  </div>
                  <div className='flex flex-wrap items-center gap-2'>
                    <Button
                      variant={number.isActive ? 'outline' : 'default'}
                      size='sm'
                      disabled={
                        isUpdatingAccount && pendingAccountId === number.id
                      }
                      onClick={() =>
                        handleToggleAccount(number.id, !number.isActive)
                      }
                    >
                      {isUpdatingAccount && pendingAccountId === number.id ? (
                        <RefreshCw className='h-4 w-4 animate-spin' />
                      ) : number.isActive ? (
                        'Disable'
                      ) : (
                        'Enable'
                      )}
                    </Button>
                    <Button
                      variant={number.isVerified ? 'outline' : 'default'}
                      size='sm'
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
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
