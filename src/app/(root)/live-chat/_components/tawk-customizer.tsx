'use client';

import { useEffect } from 'react';

interface TawkCustomizerProps {
  userEmail?: string;
  userName?: string;
}

/**
 * Tawk.to customizer
 *
 * Helps hydrate the widget with visitor data and tagging once it loads.
 */
export default function TawkCustomizer({
  userEmail,
  userName
}: TawkCustomizerProps) {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    window.Tawk_API = window.Tawk_API || {};

    const tagConversation = () => {
      try {
        (window.Tawk_API as any)?.addTags?.(['live-support']);
      } catch (error) {
        console.error('Error tagging Tawk conversation:', error);
      }
    };

    const setVisitor = () => {
      const api = window.Tawk_API;
      if (!api || typeof api.setAttributes !== 'function') return false;

      try {
        api.setAttributes(
          {
            name: userName || undefined,
            email: userEmail || undefined
          },
          (error?: unknown) => {
            if (error) {
              console.error('Error setting Tawk visitor:', error);
            }
          }
        );
        tagConversation();
        return true;
      } catch (error) {
        console.error('Error updating Tawk visitor:', error);
        return false;
      }
    };

    const attachOnLoad = () => {
      const api = window.Tawk_API;
      if (!api) return;
      const previousOnLoad = api.onLoad;
      api.onLoad = () => {
        previousOnLoad?.();
        setVisitor();
      };
    };

    attachOnLoad();

    const interval = setInterval(() => {
      if (setVisitor()) {
        clearInterval(interval);
        clearTimeout(timeout);
      }
    }, 800);

    const timeout = setTimeout(() => {
      setVisitor();
    }, 4000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [userEmail, userName]);

  return null;
}
