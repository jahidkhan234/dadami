'use client';

import { useWalletBalance } from '@/hooks/useWalletBalance';
import NumberFlow from '@number-flow/react';
import { RefreshCw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { CiWallet } from 'react-icons/ci';
import { PiHandDepositFill, PiHandWithdrawFill } from 'react-icons/pi';

const Wallet = () => {
  const { balance, isLoading, sync } = useWalletBalance();
  const t = useTranslations('BettingHomePage');

  return (
    <div className='bg-gradient-to-t from-[#035441]/85 via-[#114337] to-[#114337]/90'>
      <div className='container mx-auto h-full px-4 pb-1'>
        <div className='flex h-full items-center justify-between gap-1'>
          {/* LEFT */}
          <div className='flex h-full w-full items-center gap-2 rounded-md bg-[#031c10] px-2 py-3.5'>
            <button onClick={sync} disabled={isLoading} className='relative'>
              <CiWallet className='h-8 w-8 text-emerald-400' />
              <span className='absolute -bottom-1 -left-1 flex size-4 items-center justify-center rounded-full bg-[#042015]'>
                <RefreshCw
                  className={`size-3 text-white ${
                    isLoading ? 'animate-spin opacity-60' : ''
                  }`}
                />
              </span>
            </button>

            <span className='text-md font-semibold text-emerald-200'>
              <NumberFlow
                value={balance}
                suffix=' ৳'
                className='text-lg font-bold'
                format={{
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                }}
              />
            </span>
          </div>

          {/* RIGHT */}
          <div className='flex w-fit flex-col items-end gap-0.5'>
            <Link
              href='/deposit'
              className='flex w-full items-center gap-1 rounded-md bg-gradient-to-br from-emerald-500 to-green-600 px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-white shadow-sm transition hover:from-emerald-400 hover:to-green-500 active:scale-95'
            >
              <PiHandDepositFill className='h-4 w-4' />
              {t('menu.deposit')}
            </Link>

            <Link
              href='/withdraw'
              className='flex items-center gap-1 rounded-md bg-gradient-to-br from-cyan-500 to-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:from-cyan-400 hover:to-blue-500 active:scale-95'
            >
              <PiHandWithdrawFill className='h-4 w-4' />
              {t('menu.withdraw')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Wallet;
