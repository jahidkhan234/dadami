'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useRef, useState } from 'react';
import { FaHotjar } from 'react-icons/fa';

declare global {
  interface Window {
    BetSdk?: {
      initTopEventsWidget: (config: any) => any;
      initLiveEventsWidget?: (config: any) => any;
    };
  }
}

interface TopEventsWidgetProps {
  userId?: string;
  token?: string;
  language?: string;
  customStyles?: string;
  subPartnerId?: string;
  mainFrameUrl?: string;
  onError?: (error: Error) => void;
}

const HOST = process.env.NEXT_PUBLIC_SPORTSBOOK_HOST!;
const CID = process.env.NEXT_PUBLIC_SPORTSBOOK_CID!;

export function TopEventsWidget({
  userId,
  token,
  language = 'en',
  customStyles,
  subPartnerId,
  mainFrameUrl,
  onError
}: TopEventsWidgetProps) {
  const uniqueId = useId();
  const containerId = `top-events-widget-${uniqueId.replace(/:/g, '-')}`;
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
          mainFrameUrl: `${window.location.origin}/sports`,
          host: HOST,
          cid: CID,
          lang: language,
          containerId: containerId,
          sportsbookPath: '/sports'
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

        const init = window.BetSdk?.initTopEventsWidget;

        if (!init) {
          throw new Error('BetSdk.initTopEventsWidget is not available');
        }

        widgetRef.current = init(config);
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
      <div
        id='top-events'
        className='border-destructive bg-destructive/10 rounded-lg border p-4'
      >
        <p className='text-destructive text-sm'>
          Failed to load Top Events Widget: {error}
        </p>
      </div>
    );
  }

  return (
    <div id='top-events' className={`h-[336px] w-full max-md:h-[308px]`}>
      {isLoading && <TopEventsFallback />}
      <div id={containerId} ref={containerRef} className='h-full w-full' />
    </div>
  );
}

export function TopEventsFallback() {
  const t = useTranslations('BettingHomePage');

  return (
    <div
      id='top-events'
      className='h-[336px] w-full rounded-2xl bg-[#01100b] p-4 max-md:h-[308px] sm:p-6'
    >
      <div className='h-full rounded-sm bg-[#111E19] p-2'>
        {/* Header */}
        <div className='mb-2 flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <FaHotjar className='size-6 text-[#818f89]' />
            <span className='text-sm font-semibold text-white'>
              {t('homePage.topEvents')}
            </span>
          </div>
          <div>
            <Button
              disabled
              className='rounded-xs bg-yellow-400 px-6 py-2 text-sm font-medium text-black'
            >
              {t('homePage.placeBet')}
            </Button>
          </div>
        </div>

        {/* Sports icons */}
        <div className='flex flex-wrap gap-3'>
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton
              key={i}
              className={`rounded-full border ${i === 0 ? 'h-9 w-20' : 'size-9'} bg-gray-700`}
            />
          ))}
        </div>

        {/* Cards */}
        <div className='scrollbar-none mt-3.5 flex gap-4 overflow-x-auto scroll-smooth'>
          {Array.from({ length: 3 }).map((_, i) => (
            <Card
              key={i}
              className='min-w-[240px] rounded-sm border border-gray-700 bg-gray-700 py-4'
            >
              <CardContent className='flex flex-col gap-3 p-4'>
                <Skeleton className='h-4 w-40' />
                <Skeleton className='h-4 w-28' />
                <Skeleton className='h-4 w-20' />
                <div className='flex items-center gap-2'>
                  <Skeleton className='h-4 w-16' />
                  <Skeleton className='h-4 w-20' />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
