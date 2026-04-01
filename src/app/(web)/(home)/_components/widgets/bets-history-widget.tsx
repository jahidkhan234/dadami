'use client';

import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { MdSportsSoccer } from 'react-icons/md';

declare global {
  interface Window {
    BetSdk?: {
      initBetsHistory?: (config: any) => BetSdkWidgetInstance | undefined;
    };
  }
}

const HOST = process.env.NEXT_PUBLIC_SPORTSBOOK_HOST!;
const CID = process.env.NEXT_PUBLIC_SPORTSBOOK_CID!;

interface BetsHistoryWidgetProps {
  userId?: string;
  token?: string;
  language?: string;

  customStyles?: string;
  subPartnerId?: string;
  mainFrameUrl?: string;
  onError?: (error: Error) => void;
}

export function BetsHistoryWidget({
  userId,
  token,
  language = 'en',
  customStyles,
  subPartnerId,
  mainFrameUrl,
  onError
}: BetsHistoryWidgetProps) {
  const uniqueId = useId();
  const containerId = `bets-history-widget-${uniqueId.replace(/:/g, '-')}`;
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadWidget = async () => {
      try {
        // Load BetSdk script if not already loaded
        if (!window.BetSdk) {
          const script = document.createElement('script');
          script.src = `${HOST}/assets/sdk/init.js`;
          script.async = true;

          await new Promise((resolve, reject) => {
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
          });
        }

        // Wait for BetSdk to be available
        let attempts = 0;
        while (!window.BetSdk && attempts < 50) {
          await new Promise((resolve) => setTimeout(resolve, 100));
          attempts++;
        }

        if (!window.BetSdk) {
          throw new Error('BetSdk failed to load');
        }

        const config: any = {
          mainFrameUrl: mainFrameUrl || window.location.origin,
          host: HOST,
          cid: CID,
          lang: language,
          containerId: containerId,
          sportsbookPath: '/casino'
        };

        if (token) {
          config.token = token;
        }

        if (customStyles) {
          config.customStyles = customStyles;
        }

        if (subPartnerId) {
          config.sub_partner_id = subPartnerId;
        }

        widgetRef.current = window?.BetSdk?.initBetsHistory?.(config);
        setIsLoading(false);
      } catch (err) {
        const error =
          err instanceof Error ? err : new Error('Failed to load widget');
        setError(error.message);
        setIsLoading(false);
        onError?.(error);
      }
    };

    loadWidget();

    // Cleanup
    return () => {
      if (widgetRef.current?.destroy) {
        widgetRef.current.destroy();
      }
    };
  }, [
    userId,
    token,
    language,
    customStyles,
    subPartnerId,
    mainFrameUrl,
    onError,
    containerId
  ]);

  if (error) {
    return (
      <div className='border-destructive bg-destructive/10 rounded-lg border p-4'>
        <p className='text-destructive text-sm'>
          Failed to load Bets History Widget: {error}
        </p>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full overflow-y-auto px-2`}
      style={{ height: `calc(100dvh - 120px)` }}
    >
      {isLoading && <SportsbookIframeSkeleton />}

      <div id={containerId} ref={containerRef} className='h-full w-full' />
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
