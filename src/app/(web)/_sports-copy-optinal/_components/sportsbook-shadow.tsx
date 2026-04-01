'use client';

import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MdSportsSoccer } from 'react-icons/md';

type SportsbookInstance = {
  destroy?: () => void;
  update?: (options: Record<string, unknown>) => void;
  setRoute?: (route: string) => void;
};

declare global {
  interface Window {
    Sportsbook?: {
      init: (config: Record<string, unknown>) => Promise<SportsbookInstance>;
    };
  }
}

const buildRoute = (live?: string, lineFilter?: string) => {
  const params = new URLSearchParams();
  if (lineFilter) params.set('lineFilter', lineFilter);

  const path = live ? (live.startsWith('/') ? live : `/${live}`) : '';

  if (!path && params.size === 0) return '/';

  return params.size === 0 ? path : `${path}?${params.toString()}`;
};

export function SportsbookShadow({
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
  const [retryKey, setRetryKey] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<SportsbookInstance | null>(null);
  const previousRouteRef = useRef<string | null>(null);

  const containerId = useMemo(
    () => `sportsbook-shadow-${Math.random().toString(36).slice(2)}`,
    []
  );

  const initialRoute = useMemo(
    () => buildRoute(live, lineFilter),
    [live, lineFilter]
  );

  const host = process.env.NEXT_PUBLIC_SPORTSBOOK_HOST!;
  const cid = process.env.NEXT_PUBLIC_SPORTSBOOK_CID!;

  const sdkUrl = `${host}/assets/sdk/shadow/init.js`;

  // Load SDK script
  const ensureShadowSdk = () =>
    new Promise<void>((resolve, reject) => {
      if (document.querySelector(`script[src="${sdkUrl}"]`)) {
        return resolve();
      }

      const script = document.createElement('script');
      script.src = sdkUrl;
      script.async = true;

      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Sportsbook SDK load fail'));

      document.head.appendChild(script);
    });

  const destroyInstance = useCallback((instance: SportsbookInstance | null) => {
    try {
      instance?.destroy?.();
    } catch (e) {}

    if (containerRef.current) {
      containerRef.current.innerHTML = '';
    }

    previousRouteRef.current = null;
  }, []);

  // Mount Shadow
  useEffect(() => {
    let cancelled = false;

    const mount = async () => {
      setIsLoading(true);
      setError(null);

      try {
        await ensureShadowSdk();

        const container = containerRef.current;
        if (!window.Sportsbook || !container) return;

        container.id = containerId;
        container.innerHTML = '';

        const config: Record<string, unknown> = {
          host,
          cid,
          containerId,
          allowToChangeParentStyles: true,
          lang: locale,
          token
        };

        if (subPartnerId) config.sub_partner_id = subPartnerId;
        if (customStylesUrl) config.customStyles = customStylesUrl;
        if (depositUrl) config.depositUrl = depositUrl;

        const instance = await window.Sportsbook.init(config);

        if (!instance) throw new Error('Instance failed');

        instanceRef.current = instance;

        instance.setRoute?.(initialRoute);
        previousRouteRef.current = initialRoute;

        if (!cancelled) setIsLoading(false);
      } catch (err) {
        console.error(err);
        if (!cancelled) {
          setError('Unable to load Sportsbook');
          setIsLoading(false);
        }
      }
    };

    mount();

    return () => {
      cancelled = true;
      destroyInstance(instanceRef.current);
      instanceRef.current = null;
    };
  }, [retryKey, cid, host, locale, token]);

  // Update route if query changes
  useEffect(() => {
    const instance = instanceRef.current;
    if (!instance) return;

    if (previousRouteRef.current !== initialRoute) {
      instance.setRoute?.(initialRoute);
      previousRouteRef.current = initialRoute;
    }
  }, [initialRoute]);

  const px = userId ? '120px' : '56px';

  return (
    <div className={`relative h-full ${className}`}>
      {isLoading && <SportsbookSkeleton />}

      {error && (
        <div className='absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/70 text-white'>
          <p>{error}</p>
          <button
            onClick={() => setRetryKey((p) => p + 1)}
            className='mt-3 rounded bg-yellow-400 px-3 py-2 text-black'
          >
            Retry
          </button>
        </div>
      )}

      <div
        ref={containerRef}
        id={containerId}
        className='w-full'
        style={{ height: `calc(100dvh - ${px})` }}
      />
    </div>
  );
}

function SportsbookSkeleton() {
  return (
    <div className='absolute inset-0 flex items-center justify-center bg-[#01100b]'>
      <motion.div
        className='relative flex h-14 w-14 items-center justify-center rounded-full bg-yellow-300/10'
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 1.2, repeat: Infinity }}
      >
        <MdSportsSoccer className='h-8 w-8 text-yellow-400' />
      </motion.div>
      <div className='absolute bottom-10 flex items-center gap-2'>
        <Loader2 className='h-5 w-5 animate-spin text-yellow-400' />
        <span className='text-white/70'>Loading Sportsbook...</span>
      </div>
    </div>
  );
}
