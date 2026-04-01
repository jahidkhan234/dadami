'use client';

import { AmountInput } from '@/components/ui/amount-input';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { withdrawalPaymentMethods } from '@/constants/payment-method';
import { getWalletData, requestWithdrawal } from '@/lib/actions/wallet-actions';
import type { TurnoverSummary } from '@/types/turnover';
import {
  WithdrawalSchema,
  type WithdrawalFormData
} from '@/zod-schema/withdrawal-schema';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  IconAlertCircle,
  IconCheck,
  IconCompass,
  IconInfoCircle,
  IconWallet
} from '@tabler/icons-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

type WithdrawFormProps = {
  turnoverSummary: TurnoverSummary | null;
};

export default function WithdrawForm({ turnoverSummary }: WithdrawFormProps) {
  const router = useRouter();
  const t = useTranslations('BettingHomePage');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [balance, setBalance] = useState(0);
  const hasPendingTurnover =
    !!turnoverSummary && turnoverSummary.remainingAmount > 0;
  const pendingRequirement = turnoverSummary?.nextRequirement;
  const remainingTurnover = hasPendingTurnover
    ? turnoverSummary!.remainingAmount
    : 0;
  // Get wallet data in a better way

  useEffect(() => {
    let isMounted = true;

    (async () => {
      try {
        const walletData = await getWalletData();
        if (isMounted && walletData && typeof walletData.balance === 'number') {
          setBalance(walletData.balance);
        }
      } catch (error) {
        console.error('Failed to fetch wallet data:', error);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isValid }
  } = useForm<WithdrawalFormData>({
    resolver: zodResolver(
      WithdrawalSchema.refine(
        (data: WithdrawalFormData) => Number.parseFloat(data.amount) <= balance,
        {
          message: t('withdraw.form.insufficientBalance'),
          path: ['amount']
        }
      )
    ),
    defaultValues: {
      amount: '',
      channel: '' as any,
      accountNumber: '',
      accountName: '',
      bankName: '',
      bankBranch: '',
      bankRoutingNumber: '',
      network: ''
    },
    mode: 'onChange'
  });

  const watchedChannel = watch('channel');

  const selectedChannel = withdrawalPaymentMethods.find(
    (c) => c.value === watchedChannel
  );

  const onSubmit = async (data: WithdrawalFormData) => {
    setIsSubmitting(true);
    try {
      if (hasPendingTurnover) {
        toast.error(t('withdraw.errors.completeTurnover'), {
          description: t('withdraw.errors.completeTurnoverDesc')
        });
        return;
      }
      // withdrawalPaymentMethods i need pass full object of the selected channel
      const selectedChannel = withdrawalPaymentMethods.find(
        (c) => c.value === watchedChannel
      );

      const loadingToast = toast.loading(
        t('withdraw.errors.processingRequest')
      );
      const result = await requestWithdrawal({
        ...data,
        channel: selectedChannel
      });
      // Dismiss loading toast
      toast.dismiss(loadingToast);
      if (result.success) {
        toast.success(
          result.message || t('withdraw.errors.submittedSuccessfully'),
          {
            description: t('withdraw.errors.submittedSuccessfullyDesc'),
            duration: 5000
          }
        );

        // Reset form on success
        reset();
        router.refresh();
        // Optional: Redirect to history page
        // router.push('/history');
      } else {
        toast.error(result.message || t('withdraw.errors.failedToSubmit'), {
          description: t('withdraw.errors.failedToSubmitDesc'),
          duration: 5000
        });
      }
    } catch (error) {
      console.error('Withdrawal submission error:', error);
      toast.error(t('withdraw.errors.unexpectedError'), {
        description: t('withdraw.errors.unexpectedErrorDesc'),
        duration: 5000
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return `৳${amount.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  };

  const formattedTurnover = useMemo(
    () =>
      `৳${remainingTurnover.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })}`,
    [remainingTurnover]
  );

  const submitDisabled = !isValid || isSubmitting || hasPendingTurnover;

  return (
    <div className='container mx-auto px-4 text-white'>
      {/* Header */}
      <div className='mb-4 pt-2 text-center'>
        <h2 className='bg-linear-to-r from-white to-emerald-200 bg-clip-text text-2xl font-bold text-transparent'>
          {t('withdraw.header.title')}
        </h2>
        <p className='text-emerald-200/60'>
          {t('withdraw.header.availableBalance')}{' '}
          <span className='font-semibold text-emerald-300'>
            {formatCurrency(balance)}
          </span>
        </p>
      </div>
      {turnoverSummary && (
        <div
          className={`mb-6 rounded-2xl border p-4 text-left ${
            hasPendingTurnover
              ? 'border-amber-400/40 bg-amber-500/10'
              : 'border-emerald-400/30 bg-emerald-500/10'
          }`}
        >
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm font-medium text-white/80'>
                {t('withdraw.turnover.title')}
              </p>
              {hasPendingTurnover ? (
                <p className='text-lg font-semibold text-amber-200'>
                  {formattedTurnover} {t('withdraw.turnover.remaining')}
                </p>
              ) : (
                <p className='text-lg font-semibold text-emerald-200'>
                  {t('withdraw.turnover.allSet')}
                </p>
              )}
            </div>
            <Link
              href='/menu/turnover'
              className='text-xs font-semibold text-emerald-100 underline underline-offset-4'
            >
              {t('withdraw.turnover.viewDetails')}
            </Link>
          </div>
          {hasPendingTurnover && pendingRequirement && (
            <p className='mt-2 text-xs text-white/70'>
              {t('withdraw.turnover.depositOn')}{' '}
              {new Date(
                pendingRequirement.deposit.createdAt
              ).toLocaleDateString()}
              {' • '}
              {t('withdraw.turnover.complete')} ৳
              {(
                pendingRequirement.remainingAmount ?? remainingTurnover
              ).toLocaleString()}{' '}
              {t('withdraw.turnover.completeMore')}
            </p>
          )}
        </div>
      )}
      <form onSubmit={handleSubmit(onSubmit)} className='space-y-6'>
        <div className='space-y-4'>
          <AmountInput
            id='amount'
            currency='৳'
            {...register('amount')}
            error={!!errors.amount}
            placeholder='0.00'
          />

          {errors.amount && (
            <div className='flex items-center gap-2 border border-red-400/30 bg-red-500/10 p-3 backdrop-blur-lg'>
              <IconAlertCircle className='h-5 w-5 flex-shrink-0 text-red-300' />
              <p className='text-sm text-red-300'>{errors.amount.message}</p>
            </div>
          )}
          {/* Quick Amount Buttons */}
          <div className='grid grid-cols-4 gap-2'>
            {[300, 500, 1000, 5000, 10000, 15000, 20000, 25000].map(
              (amount) => (
                <button
                  key={amount}
                  type='button'
                  onClick={() =>
                    setValue('amount', amount.toString(), {
                      shouldValidate: true
                    })
                  }
                  className='rounded-xs border border-emerald-400/20 bg-emerald-500/10 p-3 text-sm font-medium text-emerald-200 backdrop-blur-lg transition-all duration-200 hover:border-emerald-400/30 hover:bg-emerald-500/20 active:scale-95'
                >
                  ৳{amount.toLocaleString()}
                </button>
              )
            )}
          </div>
        </div>

        {/* Payment Methods */}
        <div className='space-y-4'>
          <Label className='text-base font-semibold text-white'>
            {t('withdraw.form.choosePaymentMethod')}
          </Label>
          <div className='grid grid-cols-3 gap-2'>
            {withdrawalPaymentMethods.map((method) => {
              const isActive = watchedChannel === method.value;

              return (
                <button
                  type='button'
                  key={method.value}
                  onClick={() => {
                    setValue('channel', method.value as any, {
                      shouldValidate: true
                    });
                    if (method.channelType !== 'BANK_TYPE') {
                      setValue('bankName', '');
                      setValue('bankBranch', '');
                      setValue('bankRoutingNumber', '');
                    }
                    if (method.channelType !== 'CRYPTO_TYPE') {
                      setValue('network', '');
                    }
                    if (method.channelType === 'MFS_TYPE') {
                      setValue('accountName', '');
                    }
                  }}
                  className={`group relative overflow-hidden rounded-xs border p-2 text-left transition-all duration-200 active:scale-95 ${
                    isActive
                      ? 'scale-105 border-emerald-400/50 bg-linear-to-br from-emerald-500/20 to-cyan-500/20 shadow-lg shadow-emerald-500/20'
                      : 'border-emerald-400/20 bg-emerald-500/10 backdrop-blur-lg hover:border-emerald-400/30 hover:bg-emerald-500/15'
                  }`}
                >
                  <div className='relative flex flex-col items-center justify-center gap-1'>
                    <div className='h-8 w-8 overflow-hidden rounded-lg'>
                      <Image
                        src={method.imageSrc || '/placeholder.svg'}
                        alt={method.label}
                        width={32}
                        height={32}
                        className='h-full w-full object-contain'
                      />
                    </div>
                    <div className='text-center'>
                      <p className='text-xs font-semibold text-white'>
                        {method.label}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          {errors.channel && (
            <div className='flex items-center gap-3 border border-red-400/30 bg-red-500/10 p-4 backdrop-blur-lg'>
              <IconAlertCircle className='h-5 w-5 flex-shrink-0 text-red-300' />
              <p className='text-sm text-red-300'>{errors.channel.message}</p>
            </div>
          )}
        </div>

        {/* <div className='space-y-4'>
          <Label className='text-base font-medium text-white'>
            Choose Payment Method
          </Label>
          <div className='grid grid-cols-4 gap-1'>
            {withdrawalPaymentMethods.map((method) => {
              const isActive = watchedChannel === method.value;

              return (
                <button
                  type='button'
                  key={method.value}
                  onClick={() => {
                    setValue('channel', method.value as any, {
                      shouldValidate: true
                    });
                    // Reset fields when switching channel types
                    if (method.channelType !== 'BANK_TYPE') {
                      setValue('bankName', '');
                      setValue('bankBranch', '');
                      setValue('bankRoutingNumber', '');
                    }
                    if (method.channelType !== 'CRYPTO_TYPE') {
                      setValue('network', '');
                    }
                    if (method.channelType === 'MFS_TYPE') {
                      // For MFS channels, reset account name since it's not required
                      setValue('accountName', '');
                    }
                  }}
                  className={`group relative overflow-hidden rounded-none border p-2 text-left transition-all duration-200 ${
                    isActive
                      ? 'border-primary scale-100 rounded-xs bg-green-900 shadow-lg'
                      : 'border-gray-600 bg-gray-800 hover:border-gray-500 hover:bg-gray-700'
                  }`}
                >
                  {isActive && (
                    <div className='bg-primary/10 pointer-events-none absolute inset-0'></div>
                  )}
                  <div className='relative flex flex-col items-center justify-center gap-1'>
                    <div className='h-10 w-10 overflow-hidden rounded-none'>
                      <Image
                        src={method.imageSrc || '/placeholder.svg'}
                        alt={method.label}
                        width={40}
                        height={40}
                        className='h-full w-full object-contain'
                      />
                    </div>
                    <div className='text-center'>
                      <p className='text-xs font-semibold text-white'>
                        {method.label}
                      </p>
                      <p className='text-[10px] text-gray-300'>
                        {method.subtitle}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          {errors.channel && (
            <div className='flex items-center justify-center gap-2 rounded-none border border-red-500/30 bg-red-500/10 p-3'>
              <IconAlertCircle className='h-4 w-4 text-red-400' />
              <p className='text-sm text-red-400'>{errors.channel.message}</p>
            </div>
          )}
        </div> */}

        {watchedChannel && (
          <div className='space-y-4 rounded-none border border-white/10 bg-gray-900/50 p-5 backdrop-blur-sm'>
            <div className='flex items-center gap-3 border-b border-white/10 pb-3'>
              {selectedChannel && (
                <div className='h-10 w-10 overflow-hidden p-0.5'>
                  <Image
                    src={selectedChannel.imageSrc || '/placeholder.svg'}
                    alt={selectedChannel.label}
                    width={32}
                    height={32}
                    className='h-full w-full object-contain'
                  />
                </div>
              )}
              <h3 className='font-semibold'>
                {selectedChannel?.label} {t('withdraw.form.accountDetails')}
              </h3>
            </div>

            {/* Account Number/Wallet Address Field */}
            <div className='space-y-2'>
              <Label
                htmlFor='accountNumber'
                className='text-sm font-medium text-white'
              >
                {selectedChannel?.channelType === 'BANK_TYPE'
                  ? t('withdraw.form.accountNumber')
                  : selectedChannel?.channelType === 'CRYPTO_TYPE'
                    ? t('withdraw.form.walletAddress')
                    : t('withdraw.form.mobileNumber')}
              </Label>
              <Input
                id='accountNumber'
                {...register('accountNumber')}
                className={`focus:border-primary focus:ring-primary/20 rounded-none border-white/10 bg-white/5 text-white placeholder:text-white/50 ${
                  errors.accountNumber
                    ? 'border-red-500 focus:border-red-500'
                    : ''
                }`}
                placeholder={
                  selectedChannel?.channelType === 'BANK_TYPE'
                    ? t('withdraw.form.placeholders.enterAccountNumber')
                    : selectedChannel?.channelType === 'CRYPTO_TYPE'
                      ? t('withdraw.form.placeholders.enterWalletAddress')
                      : t('withdraw.form.placeholders.enterMobileNumber')
                }
              />
              {errors.accountNumber && (
                <div className='flex items-center gap-2 rounded-none border border-red-500/30 bg-red-500/10 p-3'>
                  <IconAlertCircle className='h-4 w-4 text-red-400' />
                  <p className='text-sm text-red-400'>
                    {errors.accountNumber.message}
                  </p>
                </div>
              )}
            </div>

            {/* Account Holder Name Field - Only for BANK_TYPE and CRYPTO_TYPE */}
            {(selectedChannel?.channelType === 'BANK_TYPE' ||
              selectedChannel?.channelType === 'CRYPTO_TYPE') && (
              <div className='space-y-2'>
                <Label
                  htmlFor='accountName'
                  className='text-sm font-medium text-white'
                >
                  {selectedChannel?.channelType === 'CRYPTO_TYPE'
                    ? t('withdraw.form.walletLabel')
                    : t('withdraw.form.accountHolderName')}
                </Label>
                <Input
                  id='accountName'
                  {...register('accountName')}
                  className={`focus:border-primary focus:ring-primary/20 rounded-none border-white/10 bg-white/5 text-white placeholder:text-white/50 ${
                    errors.accountName
                      ? 'border-red-500 focus:border-red-500'
                      : ''
                  }`}
                  placeholder={
                    selectedChannel?.channelType === 'CRYPTO_TYPE'
                      ? t('withdraw.form.placeholders.enterWalletLabel')
                      : t('withdraw.form.placeholders.enterAccountHolderName')
                  }
                />
                {errors.accountName && (
                  <div className='flex items-center gap-2 rounded-none border border-red-500/30 bg-red-500/10 p-3'>
                    <IconAlertCircle className='h-4 w-4 text-red-400' />
                    <p className='text-sm text-red-400'>
                      {errors.accountName.message}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Bank Fields - Only for BANK_TYPE */}
            {selectedChannel?.channelType === 'BANK_TYPE' && (
              <>
                <div className='space-y-2'>
                  <Label
                    htmlFor='bankName'
                    className='text-sm font-medium text-white'
                  >
                    {t('withdraw.form.bankName')}
                  </Label>
                  <Input
                    id='bankName'
                    {...register('bankName')}
                    className={`focus:border-primary focus:ring-primary/20 rounded-none border-white/10 bg-white/5 text-white placeholder:text-white/50 ${
                      errors.bankName
                        ? 'border-red-500 focus:border-red-500'
                        : ''
                    }`}
                    placeholder={t('withdraw.form.placeholders.enterBankName')}
                  />
                  {errors.bankName && (
                    <div className='flex items-center gap-2 rounded-none border border-red-500/30 bg-red-500/10 p-3'>
                      <IconAlertCircle className='h-4 w-4 text-red-400' />
                      <p className='text-sm text-red-400'>
                        {errors.bankName.message}
                      </p>
                    </div>
                  )}
                </div>

                <div className='space-y-2'>
                  <Label
                    htmlFor='bankBranch'
                    className='text-sm font-medium text-white'
                  >
                    {t('withdraw.form.branchName')}
                  </Label>
                  <Input
                    id='bankBranch'
                    {...register('bankBranch')}
                    className={`focus:border-primary focus:ring-primary/20 rounded-none border-white/10 bg-white/5 text-white placeholder:text-white/50 ${
                      errors.bankBranch
                        ? 'border-red-500 focus:border-red-500'
                        : ''
                    }`}
                    placeholder={t(
                      'withdraw.form.placeholders.enterBranchName'
                    )}
                  />
                  {errors.bankBranch && (
                    <div className='flex items-center gap-2 rounded-none border border-red-500/30 bg-red-500/10 p-3'>
                      <IconAlertCircle className='h-4 w-4 text-red-400' />
                      <p className='text-sm text-red-400'>
                        {errors.bankBranch.message}
                      </p>
                    </div>
                  )}
                </div>

                <div className='space-y-2'>
                  <Label
                    htmlFor='bankRoutingNumber'
                    className='text-sm font-medium text-white'
                  >
                    {t('withdraw.form.routingNumber')}
                  </Label>
                  <Input
                    id='bankRoutingNumber'
                    {...register('bankRoutingNumber')}
                    className={`focus:border-primary focus:ring-primary/20 rounded-none border-white/10 bg-white/5 text-white placeholder:text-white/50 ${
                      errors.bankRoutingNumber
                        ? 'border-red-500 focus:border-red-500'
                        : ''
                    }`}
                    placeholder={t(
                      'withdraw.form.placeholders.enterRoutingNumber'
                    )}
                  />
                  {errors.bankRoutingNumber && (
                    <div className='flex items-center gap-2 rounded-none border border-red-500/30 bg-red-500/10 p-3'>
                      <IconAlertCircle className='h-4 w-4 text-red-400' />
                      <p className='text-sm text-red-400'>
                        {errors.bankRoutingNumber.message}
                      </p>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Crypto Network */}
            {selectedChannel?.channelType === 'CRYPTO_TYPE' && (
              <div className=''>
                {/* Header */}
                <div className='flex items-center gap-2 pb-1'>
                  <Label className='text-sm font-semibold text-white'>
                    {t('withdraw.form.network')}
                  </Label>
                </div>

                {/* Network Options */}
                <RadioGroup
                  onValueChange={(value) => setValue('network', value)}
                  defaultValue={watch('network')}
                  className='space-y-3'
                >
                  {/* BINANCE Networks */}
                  {watchedChannel === 'BINANCE' && (
                    <div className='grid gap-3'>
                      <NetworkOption
                        value='BEP20'
                        id='BEP20'
                        label={t('withdraw.form.networks.BEP20')}
                        description={t('withdraw.form.networks.BEP20Desc')}
                        isSelected={watch('network') === 'BEP20'}
                      />
                      <NetworkOption
                        value='TRC20'
                        id='TRC20'
                        label={t('withdraw.form.networks.TRC20')}
                        description={t('withdraw.form.networks.TRC20Desc')}
                        isSelected={watch('network') === 'TRC20'}
                      />
                    </div>
                  )}

                  {/* BTC Network */}
                  {watchedChannel === 'BTC' && (
                    <NetworkOption
                      value='BTC'
                      id='BTC'
                      label={t('withdraw.form.networks.BTC')}
                      description={t('withdraw.form.networks.BTCDesc')}
                      isSelected={watch('network') === 'BTC'}
                    />
                  )}

                  {/* ETH Networks */}
                  {watchedChannel === 'ETH' && (
                    <div className='grid gap-3'>
                      <NetworkOption
                        value='ERC20'
                        id='ERC20'
                        label={t('withdraw.form.networks.ERC20')}
                        description={t('withdraw.form.networks.ERC20Desc')}
                        isSelected={watch('network') === 'ERC20'}
                      />
                      <NetworkOption
                        value='BEP20'
                        id='BEP20_ETH'
                        label={t('withdraw.form.networks.BEP20')}
                        description={t('withdraw.form.networks.BEP20Desc')}
                        isSelected={watch('network') === 'BEP20'}
                      />
                    </div>
                  )}

                  {/* USDT Networks */}
                  {watchedChannel === 'USDT' && (
                    <div className='grid gap-3'>
                      <NetworkOption
                        value='ERC20'
                        id='USDT_ERC20'
                        label={t('withdraw.form.networks.ERC20')}
                        description={t('withdraw.form.networks.ERC20Desc')}
                        isSelected={watch('network') === 'ERC20'}
                      />
                      <NetworkOption
                        value='TRC20'
                        id='USDT_TRC20'
                        label={t('withdraw.form.networks.TRC20')}
                        description={t('withdraw.form.networks.TRC20Desc')}
                        isSelected={watch('network') === 'TRC20'}
                      />
                      <NetworkOption
                        value='BEP20'
                        id='USDT_BEP20'
                        label={t('withdraw.form.networks.BEP20')}
                        description={t('withdraw.form.networks.BEP20Desc')}
                        isSelected={watch('network') === 'BEP20'}
                      />
                    </div>
                  )}

                  {/* BNB Network */}
                  {watchedChannel === 'BNB' && (
                    <NetworkOption
                      value='BEP20'
                      id='BNB_BEP20'
                      label={t('withdraw.form.networks.BEP20')}
                      description={t('withdraw.form.networks.BEP20Desc')}
                      isSelected={watch('network') === 'BEP20'}
                    />
                  )}

                  {/* Default State - No Selection */}
                  {!watch('network') && (
                    <div className='flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-emerald-500/30 bg-emerald-500/5 p-6 text-center'>
                      <IconCompass className='mb-2 h-8 w-8 text-emerald-400/60' />
                      <p className='text-sm font-medium text-emerald-200'>
                        {t('withdraw.form.selectNetwork')}
                      </p>
                      <p className='mt-1 text-xs text-emerald-300/60'>
                        {t('withdraw.form.chooseNetwork')}
                      </p>
                    </div>
                  )}
                </RadioGroup>

                {/* Error State */}
                {errors.network && (
                  <div className='flex items-start gap-3 rounded-xl border border-red-400/30 bg-red-400/10 p-4'>
                    <IconAlertCircle className='mt-0.5 h-4 w-4 shrink-0 text-red-300' />
                    <div>
                      <p className='text-sm font-medium text-red-200'>
                        {t('withdraw.form.networkRequired')}
                      </p>
                      <p className='mt-1 text-sm text-red-300/80'>
                        {errors.network.message}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* <Button
          type='submit'
          disabled={isSubmitting || balance < 500 || !isValid}
          className='group relative h-16 w-full cursor-pointer overflow-hidden rounded-none bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-xl transition-all duration-300 hover:from-green-500 hover:to-emerald-500 hover:shadow-2xl disabled:cursor-not-allowed disabled:from-gray-600 disabled:to-gray-700 disabled:opacity-50 disabled:hover:scale-100'
          size='lg'
        >
          <div className='absolute inset-0 translate-x-[-100%] bg-gradient-to-r from-white/0 via-white/10 to-white/0 transition-transform duration-700 group-hover:translate-x-[100%]'></div>

          {isSubmitting ? (
            <div className='flex items-center justify-center gap-3'>
              <div className='h-6 w-6 animate-spin rounded-full border-3 border-white/30 border-t-white'></div>
              <span className='text-lg font-semibold'>
                Processing Request...
              </span>
            </div>
          ) : (
            <div className='flex items-center justify-center gap-3'>
              <IconWallet className='h-6 w-6' />
              <span className='text-lg font-semibold'>
                Submit Withdrawal Request
              </span>
            </div>
          )}
        </Button> */}

        {/* Submit Button */}
        <Button
          type='submit'
          disabled={submitDisabled}
          className='group relative h-14 w-full cursor-pointer overflow-hidden rounded-none bg-linear-to-r from-emerald-500 to-cyan-500 text-white shadow-xl backdrop-blur-lg transition-all duration-300 hover:from-emerald-400 hover:to-cyan-400 hover:shadow-2xl active:scale-95 disabled:cursor-not-allowed disabled:from-gray-600 disabled:to-gray-700 disabled:opacity-50 disabled:hover:scale-100'
          size='lg'
        >
          <div className='absolute inset-0 translate-x-[-100%] bg-gradient-to-r from-white/0 via-white/20 to-white/0 transition-transform duration-700 group-hover:translate-x-[100%]'></div>

          {isSubmitting ? (
            <div className='flex items-center justify-center gap-3'>
              <div className='h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white'></div>
              <span className='text-base font-semibold'>
                {t('withdraw.form.processing')}
              </span>
            </div>
          ) : (
            <div className='flex items-center justify-center gap-3'>
              <IconWallet className='h-5 w-5' />
              <span className='text-base font-semibold'>
                {t('withdraw.form.submit')}
              </span>
            </div>
          )}
        </Button>

        <div className='rounded-none border border-amber-500/30 bg-linear-to-r from-amber-500/10 to-orange-500/10 p-4'>
          <div className='flex flex-col items-start gap-3'>
            <div className='flex items-center gap-2'>
              <div className='rounded-none bg-amber-500/20 p-1'>
                <IconInfoCircle className='h-5 w-5 text-amber-400' />
              </div>
              <p className='font-semibold'>
                {t('withdraw.processingInfo.title')}
              </p>
            </div>
            <div className='text-sm text-amber-200'>
              <ul className='space-y-1 text-xs text-amber-300/80'>
                <li>• {t('withdraw.processingInfo.mobileBanking')}</li>
                <li>• {t('withdraw.processingInfo.bankTransfer')}</li>
                <li>• {t('withdraw.processingInfo.cryptoWallet')}</li>
                <li>• {t('withdraw.processingInfo.verifyDetails')}</li>
                <li>• {t('withdraw.processingInfo.networkRequired')}</li>
              </ul>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

const NetworkOption = ({
  value,
  id,
  label,
  description,
  isSelected
}: {
  value: string;
  id: string;
  label: string;
  description: string;
  isSelected: boolean;
}) => (
  <Label
    htmlFor={id}
    className={`relative flex cursor-pointer items-start gap-4 rounded-none border-2 px-4 py-3 transition-all duration-200 select-none ${
      isSelected
        ? 'border-emerald-400 bg-emerald-500/10 shadow-lg shadow-emerald-500/10'
        : 'border-white/10 bg-white/5 hover:border-emerald-300/30 hover:bg-emerald-500/5'
    }`}
  >
    {/* Radio Item */}
    <RadioGroupItem
      value={value}
      id={id}
      className={`h-4 w-4 rounded-full border-2 ${
        isSelected
          ? 'border-emerald-400 bg-emerald-400'
          : 'border-white/40 bg-transparent'
      } `}
    />

    {/* Text Content */}
    <div className='min-w-0 flex-1'>
      <p
        className={`truncate text-sm font-semibold ${
          isSelected ? 'text-white' : 'text-white/90'
        }`}
      >
        {label}
      </p>
      <p
        className={`text-xs ${isSelected ? 'text-emerald-300' : 'text-white/60'}`}
      >
        {description}
      </p>
    </div>

    {/* Check Icon */}
    {isSelected && (
      <div className='absolute -top-2 -right-1'>
        <div className='flex h-5 w-5 items-center justify-center rounded-full bg-emerald-400'>
          <IconCheck className='h-3 w-3 text-white' />
        </div>
      </div>
    )}
  </Label>
);
