'use client';

import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';

export default function FallbackButton() {
  const t = useTranslations('BettingHomePage');

  return (
    <Button
      disabled
      className='rounded-xs bg-yellow-400 px-6 py-2 text-sm font-medium text-black'
    >
      {t('homePage.placeBet')}
    </Button>
  );
}
