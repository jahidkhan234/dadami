'use client';

import {
  createDepositTransaction,
  generatePaymentToken
} from '@/lib/actions/verify-payment-action-new';
import type { Channel } from '@prisma/client';
import { useState } from 'react';
import { toast } from 'sonner';
import type { MobileBankingType } from './lib/types';

type Step = 'provider' | 'amount';

interface UseDepositFlowOptions {
  onSuccess?: (token: string) => void;
}

export function useDepositFlow(options: UseDepositFlowOptions = {}) {
  const [step, setStep] = useState<Step>('provider');
  const [provider, setProvider] = useState<Channel | null>(null);
  const [mobileBankingType, setMobileBankingType] =
    useState<MobileBankingType | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleProviderSelect = (selected: {
    provider: Channel;
    mobileBankingType: MobileBankingType;
    bonusPercent?: number;
  }) => {
    setProvider(selected.provider);
    setMobileBankingType(selected.mobileBankingType);
    setStep('amount');
  };

  const handleAmountSubmit = async (selectedAmount: number) => {
    if (!provider || !mobileBankingType) {
      toast.error('Provider not selected.');
      return;
    }

    if (!selectedAmount || selectedAmount < 10) {
      toast.error('Invalid deposit amount.');
      return;
    }

    try {
      setIsLoading(true);

      const result = await createDepositTransaction({
        amount: selectedAmount,
        provider,
        mobileBankingType
      });

      if (!result.success) {
        toast.error(result.error || 'Failed to create transaction.');
        return;
      }

      if (!result.transactionId || !result.accountNumber) {
        toast.error('Invalid transaction data received.');
        return;
      }

      const token = await generatePaymentToken({
        transactionId: result.transactionId,
        amount: selectedAmount,
        provider,
        mobileBankingType,
        agentNumber: result.accountNumber
      });

      toast.success('Transaction created!');

      options.onSuccess?.(token);
      window.location.replace(`/payment?token=${token}`);
    } catch (err) {
      console.error('Deposit error:', err);
      toast.error('Something went wrong while processing the deposit.');
    } finally {
      setIsLoading(false);
    }
  };

  const backToProvider = () => {
    setStep('provider');
  };

  const reset = () => {
    backToProvider();
    setProvider(null);
    setMobileBankingType(null);
    setIsLoading(false);
  };

  return {
    step,
    provider,
    mobileBankingType,
    isLoading,
    handleProviderSelect,
    handleAmountSubmit,
    backToProvider,
    reset
  };
}
