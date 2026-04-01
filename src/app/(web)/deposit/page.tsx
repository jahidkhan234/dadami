'use client';

import { AmountSelector } from './_components/amount-selector';
import DepositHero from './_components/deposit-hero';
import DepositTipsCard from './_components/deposit-tips-card';
import { ProviderSelector } from './_components/provider-selector';
import { useDepositFlow } from './_components/use-deposit-flow';

export const DEPOSIT_TIPS = [
  'সঠিক ওয়ালেটে ক্যাশ-আউট করুন (যেমন: bKash হলে শুধুমাত্র bKash-এ ক্যাশ-আউট করুন)।',
  'ক্যাশ-আউটের পরে ট্রানজ্যাকশন আইডি দিন এবং সাবমিট করুন—কোনো স্ক্রিনশট বা ক্যাশ-আউট স্লিপ আপলোড করার প্রয়োজন নেই।',
  'জমার পর লেনদেন নম্বর (TRX ID) নোট করে রাখুন।',
  'একই মোবাইল নম্বর থেকে বারবার জমা দিলে যাচাই দ্রুত সম্পন্ন হয়।',
  'কোনো সমস্যায় পড়লে বা সহায়তা প্রয়োজন হলে Live Support-এ যোগাযোগ করুন।'
] as const;

export default function Home() {
  const {
    step,
    provider,
    isLoading,
    handleProviderSelect,
    handleAmountSubmit,
    backToProvider,
    reset
  } = useDepositFlow();

  return (
    <div className='min-h-screen bg-gray-50 dark:bg-gray-900'>
      <div className='container mx-auto max-w-md space-y-4 px-4 py-2 pb-20'>
        <div className='space-y-4'>
          {step === 'provider' && <DepositHero userName='Guest' />}
          {/* <QuickDepositModal
            trigger={
              <button className='w-full rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(16,185,129,0.35)] transition hover:bg-emerald-500 active:scale-[0.99]'>
                Quick Deposit (modal)
              </button>
            }
          /> */}
        </div>

        {/* Main Content */}
        <div className='transition-all duration-300 ease-in-out'>
          {step === 'provider' && (
            <ProviderSelector onSelect={handleProviderSelect} />
          )}

          {step === 'amount' && provider && (
            <AmountSelector
              provider={provider}
              onSubmit={handleAmountSubmit}
              isLoading={isLoading}
              onBack={backToProvider}
            />
          )}
        </div>

        <DepositTipsCard tips={DEPOSIT_TIPS} />
      </div>
    </div>
  );
}
