import { BackButton } from '@/components/back-button';
import { getTranslations } from 'next-intl/server';
import Image from 'next/image';
import Link from 'next/link';
import LoginFormMobile from '../_components/forms/login-form';

export default async function LoginPage() {
  const t = await getTranslations('BettingHomePage');
  return (
    <div className='relative h-[calc(100dvh-0px)] bg-[url("https://aubfc8ghzbfvv5cc.public.blob.vercel-storage.com/photo_2025-12-03_16-30-33-H41gzYxLE5vR8w4A4HQP28uB4o48ww.jpg")] bg-cover bg-center text-white'>
      <div className='absolute top-8 left-3 z-10'>
        <BackButton />
      </div>
      <div className='z-0 flex h-full flex-col justify-center bg-transparent backdrop-blur-sm'>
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
              <h1 className='text-lg font-bold text-[#0a1f0f]'>
                {t('auth.login.title')}
              </h1>
              <p className='px-4 text-sm text-[#0a1f0f]'>
                {t('auth.login.subtitle')}
              </p>
            </div>

            {/* Benefits (Optional) */}
            {/* <div className='mt-2 flex items-center justify-center space-x-6'>
              <div className='flex flex-col items-center space-y-1'>
                <div className='flex size-7 items-center justify-center rounded-full bg-green-500/20'>
                  <Lock className='size-4 text-green-400' />
                </div>
                <span className='text-xs text-green-300'>Secure Login</span>
              </div>
            </div> */}
          </div>
        </div>

        {/* Login Form */}
        <div className='z-20 px-4 pb-8'>
          <LoginFormMobile />
        </div>
      </div>
    </div>
  );
}
