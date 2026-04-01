import { BackButton } from '@/components/back-button';
import { Gift, Shield, Users } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import Image from 'next/image';
import Link from 'next/link';
import RegisterFormMobile from '../_components/forms/register-form';

export default async function RegisterPage() {
  const t = await getTranslations('BettingHomePage');
  return (
    <div className='relative text-white'>
      {/* Background gradient effects */}
      <div className='absolute inset-0 bg-linear-to-b from-emerald-500/10 via-transparent to-transparent' />
      <div className='absolute inset-0 bg-linear-to-r from-transparent via-emerald-500/5 to-transparent' />
      <div className='absolute top-8 left-3 z-10'>
        <BackButton />
      </div>
      <div className='z-0 flex flex-col justify-center bg-transparent backdrop-blur-sm'>
        {/* Header */}
        <div className='relative px-4 pt-6 pb-6'>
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
                {t('auth.register.title')}
              </h1>
              <p className='px-4 text-sm text-white'>
                {t('auth.register.subtitle')}
              </p>
            </div>

            {/* Benefits */}
            <div className='mt-2 flex items-center justify-center space-x-6'>
              <div className='flex flex-col items-center space-y-1'>
                <div className='flex size-7 items-center justify-center rounded-full bg-white/20'>
                  <Gift className='size-4 text-white' />
                </div>
                <span className='text-[10px] text-white'>
                  {t('auth.register.benefits.welcomeBonus')}
                </span>
              </div>
              <div className='flex flex-col items-center space-y-1'>
                <div className='flex size-7 items-center justify-center rounded-full bg-white/20'>
                  <Shield className='size-4 text-white' />
                </div>
                <span className='text-[10px] text-white'>
                  {t('auth.register.benefits.secure')}
                </span>
              </div>
              <div className='flex flex-col items-center space-y-1'>
                <div className='flex size-7 items-center justify-center rounded-full bg-green-500/20'>
                  <Users className='size-4 text-white' />
                </div>
                <span className='text-[10px] text-white'>
                  {t('auth.register.benefits.support')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Registration Form */}
        <div className='z-20 px-4 pb-8'>
          <RegisterFormMobile />
        </div>
      </div>
    </div>
  );
}
