'use client';

import { useCallback, useState } from 'react';
import { toast } from 'sonner';

interface CasinoGameCardData {
  id?: string;
  uuid?: string;
  name?: string;
}

interface LaunchGameResponse {
  url?: string;
  sessionId?: string;
}

export function useGameLauncher(userId?: string | null, userCurrency = 'BDT') {
  const [isLaunching, setIsLaunching] = useState(false);
  const [launchUrl, setLaunchUrl] = useState<string | null>(null);

  /**
   * Launch selected game from Slotegrator (REAL session, not demo)
   */
  const launchGame = useCallback(
    async (game: CasinoGameCardData) => {
      if (!userId) {
        toast.error('You must be logged in to launch games.');
        return;
      }

      const gameUuid = game.uuid;
      if (!gameUuid) {
        toast.error('Missing game reference.');
        return;
      }

      try {
        setIsLaunching(true);
        setLaunchUrl(null);

        const isMobileDevice =
          typeof window !== 'undefined'
            ? window.matchMedia('(max-width: 768px)').matches
            : false;

        const deviceType = isMobileDevice ? 'mobile' : 'desktop';

        const payload = {
          gameUuid,
          playerId: userId,
          // Force EUR for Slotegrator staging (staging usually supports EUR)
          currency: 'EUR',
          device: deviceType,
          returnUrl:
            typeof window !== 'undefined' ? window.location.href : undefined,
          language:
            typeof navigator !== 'undefined' ? navigator.language : undefined
        };

        // 🔹 Real launch route
        const res = await fetch('/api/v1/slotegrator/games/init', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => null);
          throw new Error(errData?.error ?? 'Failed to launch game.');
        }

        const data = (await res.json()) as LaunchGameResponse;

        try {
          await fetch('/api/v1/games/play', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              gameUuid,
              device: deviceType
            })
          });
        } catch (error) {
          console.warn('[useGameLauncher] failed to log play', error);
        }

        if (data?.url) {
          window.open(data.url, '_self', 'noopener,noreferrer');
          setLaunchUrl(data.url); // ✅ open inside iframe/modal, not new tab
        } else {
          toast.success(`${game.name ?? 'Game'} is ready.`);
        }
      } catch (err) {
        toast.error(
          err instanceof Error
            ? err.message
            : 'Unable to launch game right now.'
        );
      } finally {
        setIsLaunching(false);
      }
    },
    [userId, userCurrency]
  );

  return { launchGame, isLaunching, launchUrl, setLaunchUrl };
}
