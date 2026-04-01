// 'use client';

// import { Button } from '@/components/ui/button';
// import NumberFlow from '@number-flow/react';
// import { useRouter } from 'next/navigation';
// import * as React from 'react';

// type Props = {
//   mainBalance: number;
//   bonusBalance: number;
//   canTransfer: boolean;
//   onTransfer: (formData: FormData) => Promise<void>;
// };

// export function BonusWalletCard({
//   mainBalance,
//   bonusBalance,
//   canTransfer,
//   onTransfer
// }: Props) {
//   const [isSubmitting, setIsSubmitting] = React.useState(false);
//   const router = useRouter();

//   async function handleSubmit(formData: FormData) {
//     setIsSubmitting(true);
//     try {
//       await onTransfer(formData);
//       router.refresh();
//       if (typeof window !== 'undefined') {
//         window.location.reload();
//       }
//     } finally {
//       setIsSubmitting(false);
//     }
//   }

//   return (
//     <div className='overflow-hidden rounded-xl border border-emerald-900/40 bg-linear-to-br from-[#041711] via-[#06241b] to-[#020c09] p-3 shadow-sm'>
//       <div className='flex items-center justify-between gap-3'>
//         <div className='space-y-1'>
//           <p className='text-[11px] font-semibold tracking-wide text-emerald-300/80 uppercase'>
//             Bonus Wallet
//           </p>
//           <div className='flex items-baseline gap-1'>
//             <NumberFlow
//               value={bonusBalance}
//               suffix=' ৳'
//               className='text-2xl font-bold text-emerald-100'
//               format={{
//                 minimumFractionDigits: 2,
//                 maximumFractionDigits: 2
//               }}
//             />
//           </div>
//           <p className='text-[11px] text-emerald-100/80'>
//             Transfer allowed only when your main wallet is 50 BDT or less.
//           </p>
//         </div>

//         <form action={handleSubmit} className='flex flex-col items-end gap-1'>
//           <Button
//             type='submit'
//             size='sm'
//             disabled={!canTransfer || isSubmitting}
//             className='rounded-full bg-gradient-to-r from-emerald-500 to-green-500 px-4 text-[11px] font-semibold text-white shadow-sm hover:from-emerald-400 hover:to-green-400 active:scale-95'
//           >
//             {isSubmitting ? 'Transferring…' : 'Transfer'}
//           </Button>
//           {!canTransfer && (
//             <span className='text-[10px] text-emerald-300/70'>
//               Locked (Main &gt; 50 or no bonus)
//             </span>
//           )}
//         </form>
//       </div>
//     </div>
//   );
// }

'use client';

import { Button } from '@/components/ui/button';
import NumberFlow from '@number-flow/react';
import { Wallet2 } from 'lucide-react'; // ICON
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import React from 'react';

type Props = {
  mainBalance: number;
  bonusBalance: number;
  canTransfer: boolean;
  onTransfer: (formData: FormData) => Promise<void>;
};

export function BonusWalletCard({
  mainBalance,
  bonusBalance,
  canTransfer,
  onTransfer
}: Props) {
  const t = useTranslations('BettingHomePage');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [displayBonusBalance, setDisplayBonusBalance] = React.useState(0);

  React.useEffect(() => {
    setDisplayBonusBalance(bonusBalance);
  }, [bonusBalance]);

  const router = useRouter();

  async function handleSubmit(formData: FormData) {
    setIsSubmitting(true);
    try {
      await onTransfer(formData);
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className='relative overflow-hidden rounded-2xl border border-emerald-900/50 bg-gradient-to-br from-[#041b15] via-[#05251c] to-[#010a08] shadow-[0_0_25px_-4px_rgba(0,255,200,0.15)]'>
      {/* Top Strip Like ATM Card */}
      <div className='flex h-8 w-full items-center gap-2 bg-gradient-to-r from-emerald-600/30 via-green-500/20 to-emerald-600/30 px-3'>
        <Wallet2 className='h-4 w-4 text-emerald-300/90' />
        <span className='text-[12px] font-semibold tracking-wide text-emerald-200/90'>
          {t('bonuses.wallet.title')}
        </span>
      </div>

      {/* Card Body */}
      <div className='relative p-4'>
        {/* Gloss Layer */}
        <div className='pointer-events-none absolute inset-0'>
          <div className='absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-10' />
        </div>

        <div className='flex items-center justify-between'>
          {/* Left Side */}
          <div className='space-y-1'>
            <p className='text-xs text-emerald-300/80'>
              {t('bonuses.wallet.bonusBalance')}
            </p>

            <NumberFlow
              value={displayBonusBalance}
              suffix=' ৳'
              className='text-3xl font-bold text-emerald-100 drop-shadow-[0_0_6px_#00ffcc]'
              format={{
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              }}
            />

            <p className='text-[11px] text-emerald-200/70'>
              {t('bonuses.wallet.transferUnlocked')}
            </p>
          </div>

          {/* Right Side Button */}
          <form action={handleSubmit} className='flex flex-col items-end gap-1'>
            <Button
              type='submit'
              size='sm'
              disabled={!canTransfer || isSubmitting}
              className='rounded-full bg-gradient-to-r from-emerald-500 to-green-500 px-5 py-[6px] text-[12px] font-bold text-white shadow-lg shadow-emerald-700/40 transition-all hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50'
            >
              {isSubmitting
                ? t('bonuses.wallet.transferring')
                : t('bonuses.wallet.transfer')}
            </Button>

            {!canTransfer && (
              <span className='text-[10px] text-emerald-300/70'>
                {t('bonuses.wallet.locked')}
              </span>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
