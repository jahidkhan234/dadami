'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';

export default function AuthButtons() {
  const t = useTranslations('BettingHomePage');

  return (
    <div className='flex flex-1 justify-end gap-1 md:gap-2'>
      <Link
        href={'/auth/register'}
        className='md:text-sx rounded-full border border-[#e4e34b] bg-transparent px-2.5 py-1.5 text-[#e4e34b] md:px-3 md:py-2'
      >
        {t('header.join')}
      </Link>
      <Link
        href={'/auth/login'}
        className='md:text-sx rounded-full border border-white/30 bg-transparent px-2.5 py-1.5 text-white md:px-3 md:py-2'
      >
        {t('header.logIn')}
      </Link>
    </div>
  );
}
