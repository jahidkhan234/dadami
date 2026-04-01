'use client';

import CasinoGameCard, {
  type CasinoGameCardData
} from '@/app/(web)/(home)/_components/casino-game-card';
import type { GameItem } from '@/app/(web)/casino/_components/game.types';
import { useGameLauncher } from '@/hooks/use-game-launcher';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';

type FavoriteGamesClientProps = {
  sessionUserId: string;
  initialFavorites: GameItem[];
  initialFavoriteIds: string[];
  initialRecentGames: GameItem[];
};

export function mapGameToCardData(game: GameItem): CasinoGameCardData {
  return {
    id: game.uuid,
    uuid: game.uuid,
    title: game.name,
    image: game.images?.[0]?.url ?? game.image ?? '/game-placeholder.png',
    provider: game.provider ?? undefined
  };
}

export default function FavoriteGamesClient({
  sessionUserId,
  initialFavorites,
  initialFavoriteIds,
  initialRecentGames
}: FavoriteGamesClientProps) {
  const [favorites, setFavorites] = useState<GameItem[]>(initialFavorites);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(
    () => new Set(initialFavoriteIds)
  );
  const [recentGames, setRecentGames] =
    useState<GameItem[]>(initialRecentGames);
  const [isProcessing, setIsProcessing] = useState(false);

  const hasFavorites = favorites.length > 0;
  const hasRecents = recentGames.length > 0;

  const { launchGame } = useGameLauncher(sessionUserId, 'BDT');

  const handlePlay = useCallback(
    (game: GameItem) => {
      launchGame(game);
      setRecentGames((prev) => {
        const filtered = prev.filter((item) => item.uuid !== game.uuid);
        return [game, ...filtered].slice(0, 12);
      });
    },
    [launchGame]
  );

  const toggleFavorite = useCallback(
    async (game: GameItem, nextValue: boolean) => {
      if (!game.uuid) return;

      try {
        setIsProcessing(true);
        const response = await fetch(`/api/v1/games/${game.uuid}/favorite`, {
          method: nextValue ? 'POST' : 'DELETE'
        });

        if (!response.ok) {
          const payload = await response.json().catch(() => null);
          throw new Error(payload?.error ?? 'Favorite update failed');
        }

        setFavoriteIds((prev) => {
          const next = new Set(prev);
          if (nextValue) {
            next.add(game.uuid!);
          } else {
            next.delete(game.uuid!);
          }
          return next;
        });

        setFavorites((prev) => {
          if (nextValue) {
            if (prev.find((item) => item.uuid === game.uuid)) {
              return prev;
            }
            return [game, ...prev];
          }
          return prev.filter((item) => item.uuid !== game.uuid);
        });

        toast.success(
          nextValue
            ? `${game.name} added to favorites`
            : `${game.name} removed from favorites`
        );
      } catch (error) {
        console.error('toggle favorite failed', error);
        toast.error('Unable to update favorites. Please try again.');
      } finally {
        setIsProcessing(false);
      }
    },
    []
  );

  const renderFavoritesGrid = useMemo(() => {
    if (!hasFavorites) {
      return (
        <div className='rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-white/70'>
          <h2 className='text-xl font-semibold text-white'>No favorites yet</h2>
          <p className='mt-2 text-sm text-white/60'>
            Tap the ⭐ on any game to add it here for faster launches.
          </p>
          <Link
            href='/casino'
            className='mt-6 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 px-6 py-2 text-sm font-semibold text-black transition hover:opacity-90'
          >
            Browse games
          </Link>
        </div>
      );
    }

    return (
      <div className='grid grid-cols-2 gap-3 sm:grid-cols-3'>
        {favorites.map((game) => (
          <CasinoGameCard
            key={game.uuid}
            game={mapGameToCardData(game)}
            onAction={() => handlePlay(game)}
            isFavorite={favoriteIds.has(game.uuid)}
            onFavoriteToggle={(_, nextValue) => toggleFavorite(game, nextValue)}
          />
        ))}
      </div>
    );
  }, [favorites, favoriteIds, handlePlay, hasFavorites, toggleFavorite]);

  return (
    <div className='space-y-10'>
      <section className=''>
        <div className='flex items-center justify-between'>
          {isProcessing && (
            <span className='inline-flex items-center gap-2 text-xs text-white/60'>
              <Loader2 className='h-3.5 w-3.5 animate-spin text-emerald-300' />
              Updating…
            </span>
          )}
        </div>
        {renderFavoritesGrid}
      </section>

      {hasRecents && (
        <section className='space-y-3'>
          <div className='flex items-center justify-between'>
            <div>
              <h3 className='text-lg font-semibold text-white'>
                Recently played
              </h3>
              <p className='text-xs text-white/50'>
                Based on your latest launches
              </p>
            </div>
            <Link
              href='/casino'
              className='text-xs font-semibold text-emerald-300 underline underline-offset-4'
            >
              View all games
            </Link>
          </div>
          <div className='flex gap-3 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
            {recentGames.map((game) => (
              <div
                key={`recent-${game.uuid}`}
                className='min-w-[100px] shrink-0'
              >
                <CasinoGameCard
                  game={mapGameToCardData(game)}
                  onAction={() => handlePlay(game)}
                  isFavorite={favoriteIds.has(game.uuid)}
                  onFavoriteToggle={(_, nextValue) =>
                    toggleFavorite(game, nextValue)
                  }
                />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
