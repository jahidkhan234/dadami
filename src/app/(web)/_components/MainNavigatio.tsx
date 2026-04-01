'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

export function MainNavigation() {
  const t = useTranslations('BettingHomePage');

  return (
    <nav className='relative flex items-center justify-between px-4 pt-1 text-white'>
      <span
        onClick={() => {
          window.location.href = '/sports?setIframePath=';
        }}
        className='rounded-full px-2.5 py-1.5 text-xs font-bold transition duration-100 active:scale-90 active:bg-green-200 active:text-green-900'
      >
        {t('mainNavigation.allSports')}
      </span>
      <span
        onClick={() => {
          window.location.href = '/sports?setIframePath=live';
        }}
        className='rounded-full px-2.5 py-1.5 text-xs font-bold transition duration-100 active:scale-90 active:bg-green-200 active:text-green-900'
      >
        {t('mainNavigation.inPlay')}
      </span>
      <Link
        href='/casino'
        className='rounded-full px-2.5 py-1.5 text-xs font-bold transition duration-100 active:scale-90 active:bg-green-200 active:text-green-900'
      >
        {t('mainNavigation.casino')}
      </Link>
    </nav>
  );
}
