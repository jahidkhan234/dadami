'use client';

import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { IoChatbubblesOutline } from 'react-icons/io5';
import TawkCustomizer from './tawk-customizer';

declare global {
  interface Window {
    Tawk_API?: {
      onLoad?: () => void;
      setAttributes?: (
        attributes: { name?: string; email?: string },
        callback?: (error?: unknown) => void
      ) => void;
      maximize?: () => void;
    };
    Tawk_LoadStart?: Date;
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
    if (typeof window === 'undefined') return;

    window.Tawk_API = window.Tawk_API || {};

    const applyUserAndOpen = () => {
      const api = window.Tawk_API;
      if (!api) return false;

      try {
        if (api.setAttributes && (user?.email || user?.name)) {
          api.setAttributes(
            {
              name: user?.name || undefined,
              email: user?.email || undefined
            },
            (error?: unknown) => {
              if (error) {
                console.error('Error setting Tawk visitor:', error);
              }
            }
          );
        }

        api.maximize?.();
        return true;
      } catch (error) {
        console.error('Error configuring Tawk chat:', error);
        return false;
      }
    };

    const attachOnLoad = () => {
      if (!window.Tawk_API) return;
      const previousOnLoad = window.Tawk_API.onLoad;
      window.Tawk_API.onLoad = () => {
        previousOnLoad?.();
        applyUserAndOpen();
      };
    };

    attachOnLoad();

    const checkInterval = setInterval(() => {
      if (applyUserAndOpen()) {
        clearInterval(checkInterval);
        clearTimeout(timeout1);
        clearTimeout(timeout2);
      }
    }, 500);

    const timeout1 = setTimeout(() => {
      applyUserAndOpen();
    }, 2000);

    const timeout2 = setTimeout(() => {
      applyUserAndOpen();
    }, 5000);

    return () => {
      clearInterval(checkInterval);
      clearTimeout(timeout1);
      clearTimeout(timeout2);
    };
  }, [user?.email, user?.name]);

  return (
    <>
      <TawkCustomizer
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
