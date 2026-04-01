'use client';

import { AmountSelector } from '@/app/(web)/deposit/_components/amount-selector';
import { ProviderSelector } from '@/app/(web)/deposit/_components/provider-selector';
import { useDepositFlow } from '@/app/(web)/deposit/_components/use-deposit-flow';
import { AnimatePresence, motion } from 'framer-motion';

type QuickDepositModalProps = {
  trigger?: React.ReactNode;
  title?: string;
  description?: string;
};

export default function QuickDepositModal() {
  const {
    step,
    provider,
    isLoading,
    handleProviderSelect,
    handleAmountSubmit,
    backToProvider
  } = useDepositFlow();

  return (
    <div>
      <div className=''>
        <div className='rounded-2xl border border-white/10 bg-black/20 p-3 shadow-lg'>
          <AnimatePresence mode='wait'>
            {step === 'provider' && (
              <motion.div
                key='provider-step'
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.2 }}
                className='space-y-4'
              >
                <p className='text-sm font-semibold text-white/80'>
                  Select a payment provider
                </p>
                <ProviderSelector onSelect={handleProviderSelect} />
              </motion.div>
            )}

            {step === 'amount' && provider && (
              <motion.div
                key='amount-step'
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.2 }}
              >
                <AmountSelector
                  provider={provider}
                  onSubmit={handleAmountSubmit}
                  isLoading={isLoading}
                  onBack={backToProvider}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
