// 'use client';

// import {
//   ResponsiveModal,
//   ResponsiveModalContent,
//   ResponsiveModalDescription,
//   ResponsiveModalHeader,
//   ResponsiveModalTitle,
//   ResponsiveModalTrigger
// } from '@/components/ui/responsive-modal';
// import { ScrollArea } from '@/components/ui/scroll-area';

// import { useWalletBalance } from '@/hooks/useWalletBalance';
// import NumberFlow from '@number-flow/react';
// import { Plus } from 'lucide-react';
// import DepositModal from './deposit-modal';

// export function CurrencyActionButton() {
//   const { balance, isLoading } = useWalletBalance();
//   const walletBalance = balance ?? 0;

//   return (
//     <ResponsiveModal>
//       <ResponsiveModalTrigger asChild className='w-fit'>
//         <button
//           type='button'
//           className='group inline-flex items-center gap-0.5 rounded-full bg-emerald-500/10 px-1 py-1 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20'
//         >
//           <span className='flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white'>
//             {isLoading ? (
//               <Plus className='h-4 w-4 animate-spin' />
//             ) : (
//               <Plus className='h-4 w-4' />
//             )}
//           </span>

//           <span className='rounded-full bg-emerald-500/10 px-1.5 py-1 text-emerald-100'>
//             <NumberFlow
//               value={walletBalance}
//               className='text-xs font-semibold'
//               suffix=' ৳'
//               animated
//               respectMotionPreference={false}
//               format={{
//                 minimumFractionDigits: 2,
//                 maximumFractionDigits: 2
//               }}
//             />
//           </span>
//         </button>
//       </ResponsiveModalTrigger>

//       <ResponsiveModalContent
//         side='bottom'
//         className='h-[90dvh] bg-[#091511]/10 px-2 backdrop-blur-2xl'
//       >
//         <ResponsiveModalHeader className='space-y-0 border-b border-white/10'>
//           <ResponsiveModalTitle className='text-lg font-semibold text-white'>
//             দ্রুত ডিপোজিট
//           </ResponsiveModalTitle>

//           <ResponsiveModalDescription className='text-sm text-white/60'>
//             আপনার অ্যাকাউন্টে কয়েক ধাপে ফান্ড যোগ করুন।
//           </ResponsiveModalDescription>
//         </ResponsiveModalHeader>

//         <ScrollArea className='mt-2 h-[calc(90dvh-230px)]'>
//           <DepositModal />
//         </ScrollArea>
//       </ResponsiveModalContent>
//     </ResponsiveModal>
//   );
// }

'use client';

import {
  ResponsiveModal,
  ResponsiveModalContent,
  ResponsiveModalDescription,
  ResponsiveModalHeader,
  ResponsiveModalTitle,
  ResponsiveModalTrigger
} from '@/components/ui/responsive-modal';

import { ScrollArea } from '@/components/ui/scroll-area';
import { useWalletBalance } from '@/hooks/useWalletBalance';
import NumberFlow from '@number-flow/react';
import { Plus } from 'lucide-react';
import DepositModal from './deposit-modal';

export function CurrencyActionButton() {
  const { balance, isLoading } = useWalletBalance();

  return (
    <ResponsiveModal>
      <ResponsiveModalTrigger asChild className='w-fit'>
        <button
          type='button'
          className='group inline-flex items-center gap-0.5 rounded-full bg-emerald-500/10 px-1 py-1 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20'
        >
          {/* Plus Button */}
          <span className='flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white'>
            {isLoading ? (
              <Plus className='h-4 w-4 animate-spin' />
            ) : (
              <Plus className='h-4 w-4' />
            )}
          </span>

          {/* Balance */}
          <span className='rounded-full bg-emerald-500/10 px-1.5 py-1 text-emerald-100'>
            <NumberFlow
              value={balance}
              suffix=' ৳'
              className='text-xs font-semibold'
              format={{
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              }}
            />
          </span>
        </button>
      </ResponsiveModalTrigger>

      {/* MODAL */}
      <ResponsiveModalContent
        side='bottom'
        className='h-[90dvh] bg-[#091511]/10 px-2 backdrop-blur-2xl'
      >
        <ResponsiveModalHeader className='space-y-0 border-b border-white/10'>
          <ResponsiveModalTitle className='text-lg font-semibold text-white'>
            দ্রুত ডিপোজিট
          </ResponsiveModalTitle>

          <ResponsiveModalDescription className='text-sm text-white/60'>
            আপনার অ্যাকাউন্টে কয়েক ধাপে ফান্ড যোগ করুন।
          </ResponsiveModalDescription>
        </ResponsiveModalHeader>

        <ScrollArea className='mt-2 h-[calc(90dvh-230px)]'>
          <DepositModal />
        </ScrollArea>
      </ResponsiveModalContent>
    </ResponsiveModal>
  );
}
