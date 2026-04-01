'use client';

import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MdSportsSoccer } from 'react-icons/md';

export function SportsbookIframe({
  userId,
  live,
  token,
  locale = 'en',
  subPartnerId,
  customStylesUrl,
  depositUrl,
  lineFilter,
  className = ''
}: {
  userId: string;
  token: string;
  locale?: string;
  subPartnerId?: string;
  customStylesUrl?: string;
  depositUrl?: string;
  lineFilter?: string;
  className?: string;
  live?: string;
}) {
  const [isLoading, setIsLoading] = useState(true);

  const baseUrl = process.env.NEXT_PUBLIC_SPORTSBOOK_HOST!;
  const cid = process.env.NEXT_PUBLIC_SPORTSBOOK_CID!;

  const iframeUrl = useMemo(() => {
    const params = new URLSearchParams({
      locale,
      cid,
      token
    });

    if (subPartnerId) params.append('sub_partner_id', subPartnerId);
    if (customStylesUrl) params.append('customStyles', customStylesUrl);
    if (depositUrl) params.append('depositUrl', depositUrl);
    if (lineFilter) params.append('lineFilter', lineFilter);

    // ✅ Use themeParams here
    return `${baseUrl}/${live || ''}?${params.toString()}`;
  }, [
    baseUrl,
    cid,
    token,
    locale,
    subPartnerId,
    customStylesUrl,
    depositUrl,
    lineFilter
  ]);

  const px = userId ? '120px' : '56px';

  return (
    <div className={`relative h-full ${className}`}>
      {isLoading && <SportsbookIframeSkeleton />}
      <iframe
        src={iframeUrl}
        className='w-full border-0'
        style={{ height: `calc(100dvh - ${px})` }}
        onLoad={() => setIsLoading(false)}
        allow='payment; fullscreen'
        sandbox='allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox'
        title='Betheven Sportsbook'
      />
    </div>
  );
}

export const SportsbookIframeSkeleton = () => {
  return (
    <div className='absolute inset-0 z-10 flex items-center justify-center bg-[#01100b] backdrop-blur-sm'>
      <div className='flex flex-col items-center gap-4'>
        {/* Animated Sports Icon */}
        <motion.div
          className='relative flex h-14 w-14 items-center justify-center rounded-full bg-yellow-300/10 ring-1 ring-yellow-400/30'
          animate={{
            scale: [1, 1.15, 1],
            rotate: [0, 10, -10, 0]
          }}
          transition={{
            duration: 1.8,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
        >
          <MdSportsSoccer className='h-8 w-8 text-yellow-400 drop-shadow-md' />
          <motion.span
            className='absolute inset-0 rounded-full bg-yellow-400/10 blur-md'
            animate={{ opacity: [0.3, 0.8, 0.3], scale: [1, 1.3, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
        </motion.div>

        {/* Loader + Text */}
        <div className='flex flex-col items-center gap-2'>
          <Loader2 className='h-5 w-5 animate-spin text-yellow-400' />
          <p className='text-sm font-medium text-white/70'>
            Loading <span className='text-yellow-300'>Sportsbook...</span>
          </p>
        </div>
      </div>
    </div>
  );
};
