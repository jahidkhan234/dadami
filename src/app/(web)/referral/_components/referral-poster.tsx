'use client';

import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useState } from 'react';

interface ReferralPosterProps {
  imageUrl?: string;
  alt?: string;
  dismissible?: boolean;
}

export function ReferralPoster({
  imageUrl = 'https://aubfc8ghzbfvv5cc.public.blob.vercel-storage.com/photo_2025-11-30_00-12-33.jpg',
  alt,
  dismissible = true
}: ReferralPosterProps) {
  const t = useTranslations('BettingHomePage');
  const altText = alt || t('referral.poster.alt');
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className='relative mt-2 w-full overflow-hidden rounded-2xl md:rounded-3xl'>
      {dismissible && (
        <button
          onClick={() => setIsVisible(false)}
          className='absolute top-2 right-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition-all hover:bg-black/70 active:scale-95'
          aria-label={t('referral.poster.closeBanner')}
        >
          <X className='h-4 w-4' />
        </button>
      )}
      <div className='relative aspect-[16/9] w-full overflow-hidden rounded-2xl md:aspect-[21/9] md:rounded-3xl'>
        <Image
          src={imageUrl}
          alt={altText}
          fill
          priority
          className='object-cover'
          sizes='(max-width: 768px) 100vw, (max-width: 1200px) 100vw, 1200px'
        />
      </div>
    </div>
  );
}
