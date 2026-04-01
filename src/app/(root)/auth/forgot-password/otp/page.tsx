import { BackButton } from '@/components/back-button';
import { ReplaceAll } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import Image from 'next/image';
import Link from 'next/link';
import OTPForm from '../../_components/forms/otp-form';

export default async function OTPPage() {
  const t = await getTranslations('BettingHomePage');
  return (
    <div className='relative h-[calc(100dvh-0px)] text-white'>
      {/* Background gradient effects */}
      <div className='pointer-events-none absolute inset-0 bg-linear-to-b from-emerald-500/10 via-transparent to-transparent' />
      <div className='pointer-events-none absolute inset-0 bg-linear-to-r from-transparent via-emerald-500/5 to-transparent' />
      <div className='absolute top-8 left-3'>
        <BackButton />
      </div>
      <div className='flex h-full flex-col justify-center'>
        {/* Header */}
        <div className='px-4 pt-6 pb-6'>
          {/* Back Button */}
          {/* Logo and Title */}
          <div className='flex flex-col items-center space-y-2'>
            <Link href={'/'} className='flex items-center justify-center'>
              <Image
                src='/images/bolo-bg-green.png'
                alt='bet365'
                width={140}
                height={140}
                className='size-14 object-contain'
              />
            </Link>

            <div className='space-y-1 text-center'>
              <h1 className='text-lg font-bold text-white'>
                {t('auth.otp.title')}
              </h1>
              <p className='px-4 text-sm text-green-300/80'>
                {t('auth.otp.subtitle')}
              </p>
            </div>

            {/* Benefits (Optional) */}
            <div className='mt-2 flex items-center justify-center space-x-6'>
              <div className='flex flex-col items-center space-y-1'>
                <div className='flex size-7 items-center justify-center rounded-full bg-green-500/20'>
                  <ReplaceAll className='size-4 text-green-400' />
                </div>
                <span className='text-xs text-green-300'>
                  {t('auth.otp.secureOTP')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* OTP Form */}
        <div className='mx-auto max-w-sm px-4 pb-8'>
          <OTPForm />
        </div>
      </div>
    </div>
  );
}
