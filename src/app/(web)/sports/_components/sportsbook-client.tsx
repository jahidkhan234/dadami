'use client';

import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { MdSportsSoccer } from 'react-icons/md';

const HOST = process.env.NEXT_PUBLIC_SPORTSBOOK_HOST!;
const CID = process.env.NEXT_PUBLIC_SPORTSBOOK_CID!;
const SHADOW_SDK_URL = `${HOST}/assets/sdk/shadow/init.js`;

type Props = {
  token: string | null;
  initialRoute: string;
  language: string;
};

export default function SportsbookClient({
  token,
  initialRoute,
  language
}: Props) {
  const router = useRouter();
  const instanceRef = useRef<any | null>(null);
  const uniqueId = useId();
  const containerId = `sportsbook-placeholder-${uniqueId.replace(/:/g, '-')}`;
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const cleanupPreviousSDK = () => {
      // Remove any existing widget SDK scripts to prevent conflicts
      const widgetScripts = document.querySelectorAll(
        'script[src*="assets/sdk/init.js"]'
      );
      widgetScripts.forEach((script) => {
        if (!script.getAttribute('src')?.includes('shadow')) {
          script.remove();
        }
      });
    };

    const init = async () => {
      try {
        const win = window as any;
        if (!win.Sportsbook) return;

        const instance = await win.Sportsbook.init({
          host: HOST,
          cid: CID,
          containerId: containerId,
          token: token ?? undefined,
          lang: language,
          allowToChangeParentStyles: true,
          loginUrl: 'sendPostMessage',
          depositUrl: 'sendPostMessage',
          themeEditorData: undefined,
          isShowCategorizerInSportsbook: true
        });

        if (cancelled) {
          instance.destroy();
          return;
        }

        instanceRef.current = instance;
        setIsLoading(false);

        // Set initial internal route
        if (initialRoute) {
          instance.setRoute(initialRoute);
        }
      } catch (error) {
        console.error('Sportsbook init failed:', error);
        setIsLoading(false);
      }
    };

    const loadSdkAndInit = () => {
      cleanupPreviousSDK();

      // Check if the Shadow SDK script is already loaded
      const existingScript = document.querySelector(
        `script[src="${SHADOW_SDK_URL}"]`
      );
      const win = window as any;

      if (existingScript && win.Sportsbook) {
        init();
      } else {
        const script = document.createElement('script');
        script.src = SHADOW_SDK_URL;
        script.async = true;
        script.onload = () => {
          if (!cancelled) init();
        };
        document.head.appendChild(script);
      }
    };

    loadSdkAndInit();

    const onMessage = (event: MessageEvent) => {
      if (typeof event.data !== 'string') return;

      let data;
      try {
        data = JSON.parse(event.data);
      } catch {
        return;
      }

      if (!data || !data.type) return;

      switch (data.type) {
        case 'click':
          if (data.target === 'loginButton')
            router.push('/auth/login?redirect=/sports');

          if (data.target === 'depositButton') router.push('/deposit');
          break;

        case 'placeBet':
          // console.log('Bet placed:', data);
          // Trigger wallet update when bet is placed
          window.dispatchEvent(new CustomEvent('wallet:update'));
          break;
      }
    };

    window.addEventListener('message', onMessage);

    return () => {
      cancelled = true;
      window.removeEventListener('message', onMessage);

      if (instanceRef.current) {
        instanceRef.current.destroy();
        instanceRef.current = null;
      }
    };
  }, [token, containerId]); // Re-run if token or containerId changes

  // reactive route change
  useEffect(() => {
    if (instanceRef.current && initialRoute) {
      instanceRef.current.setRoute(initialRoute);
    }
  }, [initialRoute]);

  const px = token ? '120px' : '56px';

  return (
    <div
      className='relative w-full overflow-hidden'
      key={containerId}
      style={{ height: `calc(100dvh - ${px})` }}
    >
      {isLoading && (
        <div className='absolute inset-0 z-10 overflow-hidden bg-[#021b16]'>
          <SportsbookIframeSkeleton />
        </div>
      )}
      <div id={containerId} className='h-full w-full bg-[#021b16]' />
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
