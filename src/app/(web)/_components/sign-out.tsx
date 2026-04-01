'use client';

import { LogOut } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { signOut } from 'next-auth/react';

const SignOutButton = () => {
  const t = useTranslations('BettingHomePage');

  const handleSignOut = async () => {
    await signOut({
      redirectTo: '/auth/login',
      redirect: true
    });
    window.location.href = '/auth/login';
  };
  return (
    <button
      className='flex w-full cursor-pointer items-center justify-center space-x-2 rounded-lg border border-red-800/30 bg-red-950/20 p-4 text-red-400 transition-colors hover:bg-red-950/40'
      onClick={handleSignOut}
    >
      <LogOut className='h-5 w-5' />
      <span className='font-medium'>{t('menu.signOut')}</span>
    </button>
  );
};

export default SignOutButton;
