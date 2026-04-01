'use client';

import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { IoChatbubblesOutline } from 'react-icons/io5';
import CrispCustomizer from './crisp-customizer';

declare global {
  interface Window {
    $crisp?: any[];
    CRISP_WEBSITE_ID?: string;
  }
}

interface LiveChatClientProps {
  userEmail?: string;
  userName?: string;
}

export default function LiveChatClient({
  userEmail,
  userName
}: LiveChatClientProps) {
  const t = useTranslations('BettingHomePage.menu.liveChatSupport');
  const { data: session } = useSession();
  const user = session?.user || { email: userEmail, name: userName };

  useEffect(() => {
    // Function to check if Crisp is ready and open chat
    const openChatWhenReady = () => {
      if (typeof window === 'undefined' || !window.$crisp) {
        return false;
      }

      try {
        // Check if Crisp widget is loaded by looking for various possible selectors
        const crispWidget =
          document.querySelector('[data-crisp-widget]') ||
          document.querySelector('#crisp-chatbox') ||
          document.querySelector('.crisp-client') ||
          document.querySelector('[class*="crisp"]');

        // Also check if Crisp API is fully initialized
        // Crisp is ready when widget exists OR when we can successfully call the API
        if (crispWidget || (window.$crisp && Array.isArray(window.$crisp))) {
          // Crisp is ready, open chat
          window.$crisp.push(['do', 'chat:open']);
          return true;
        }
        return false;
      } catch (error) {
        console.error('Error opening Crisp chat:', error);
        return false;
      }
    };

    // Wait for Crisp to load - check multiple times with increasing delays
    const checkInterval = setInterval(() => {
      if (openChatWhenReady()) {
        clearInterval(checkInterval);
      }
    }, 500);

    // Also try after longer delays
    const timeout1 = setTimeout(() => {
      if (openChatWhenReady()) {
        clearInterval(checkInterval);
      }
    }, 2000);

    const timeout2 = setTimeout(() => {
      if (openChatWhenReady()) {
        clearInterval(checkInterval);
      }
    }, 5000);

    // Use MutationObserver to watch for Crisp widget loading
    if (typeof document !== 'undefined') {
      const observer = new MutationObserver(() => {
        if (openChatWhenReady()) {
          clearInterval(checkInterval);
          clearTimeout(timeout1);
          clearTimeout(timeout2);
          observer.disconnect();
        }
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true
      });

      return () => {
        clearInterval(checkInterval);
        clearTimeout(timeout1);
        clearTimeout(timeout2);
        observer.disconnect();
      };
    }

    return () => {
      clearInterval(checkInterval);
      clearTimeout(timeout1);
      clearTimeout(timeout2);
    };
  }, []);

  return (
    <>
      <CrispCustomizer
        userEmail={user?.email || undefined}
        userName={user?.name || undefined}
      />

      <div className='relative flex h-[calc(100vh-56px)] flex-col items-center justify-center overflow-hidden bg-[#01100b] px-4 py-12'>
        {/* Background gradient effects */}
        <div className='absolute inset-0 bg-linear-to-b from-emerald-500/10 via-transparent to-transparent' />
        <div className='absolute inset-0 bg-linear-to-r from-transparent via-emerald-500/5 to-transparent' />

        {/* Main content - centered and minimal */}
        <div className='relative z-10 flex w-full max-w-md flex-col items-center justify-center space-y-6 text-center'>
          {/* Icon container with animation */}
          <div className='relative'>
            <div className='absolute inset-0 animate-ping rounded-full bg-emerald-500/20' />
            <div className='relative flex h-20 w-20 items-center justify-center rounded-full border border-emerald-400/30 bg-linear-to-br from-emerald-500/20 to-cyan-500/20 shadow-lg backdrop-blur-lg'>
              <IoChatbubblesOutline className='h-10 w-10 text-emerald-300' />
            </div>
          </div>

          {/* Title */}
          <div className='space-y-2'>
            <h1 className='bg-linear-to-r from-white via-emerald-200 to-emerald-300 bg-clip-text text-3xl font-bold text-transparent md:text-4xl'>
              {t('pageTitle')}
            </h1>
            <p className='text-base text-emerald-200/80 md:text-lg'>
              {t('pageSubtitle')}
            </p>
          </div>

          {/* Minimal description */}
          <p className='max-w-sm text-sm text-gray-300'>
            {t('pageDescription')}
          </p>
        </div>
      </div>
    </>
  );
}
