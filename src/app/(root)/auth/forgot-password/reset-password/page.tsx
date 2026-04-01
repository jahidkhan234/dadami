import { BackButton } from '@/components/back-button';
import { RouteOff } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import ResetPasswordForm from '../../_components/forms/reset-password-form';

interface ResetPasswordPageProps {
  searchParams: Promise<{
    username?: string;
  }>;
}

export default async function ResetPasswordPage({
  searchParams
}: ResetPasswordPageProps) {
  const params = await searchParams;
  const t = await getTranslations('BettingHomePage');

  // Server-side check: redirect if missing required params
  if (!params.username) {
    redirect('/auth/forgot-password');
  }
  return (
    <div className='relative mx-auto h-[calc(100dvh-0px)] text-white'>
      {/* Background gradient effects */}
      <div className='pointer-events-none absolute inset-0 bg-linear-to-b from-emerald-500/10 via-transparent to-transparent' />
      <div className='pointer-events-none absolute inset-0 bg-linear-to-r from-transparent via-emerald-500/5 to-transparent' />
      <div className='absolute top-8 left-3'>
        <BackButton />
      </div>
      <div className='flex h-full flex-col justify-center'>
        {/* Header */}
        <div className='px-4 pt-6 pb-6'>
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
                {t('auth.resetPassword.title')}
              </h1>
              <p className='px-4 text-sm text-green-300/80'>
                {t('auth.resetPassword.subtitle')}
              </p>
            </div>

            {/* Benefits (Optional) */}
            <div className='mt-2 flex items-center justify-center space-x-6'>
              <div className='flex flex-col items-center space-y-1'>
                <div className='flex size-7 items-center justify-center rounded-full bg-green-500/20'>
                  <RouteOff className='size-4 text-green-400' />
                </div>
                <span className='text-xs text-green-300'>
                  {t('auth.resetPassword.ensureRequirements')}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className='px-4 pb-8'>
          <ResetPasswordForm />
        </div>
      </div>
    </div>
  );
}
