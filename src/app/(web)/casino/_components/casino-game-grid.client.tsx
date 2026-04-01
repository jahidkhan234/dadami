'use client';

import { useGameLauncher } from '@/hooks/use-game-launcher';
import { cn } from '@/lib/utils';
import { IconAlertCircle } from '@tabler/icons-react';
import { Loader2, RefreshCw } from 'lucide-react';
import { Session } from 'next-auth';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MdOutlineStar } from 'react-icons/md';
import { VscDebugStart } from 'react-icons/vsc';
import { toast } from 'sonner';
import GameImage from '../../_components/game-image';
import LoginModal from '../../_components/login-modal';
import { GameItem, GamesResponse } from './game.types';

interface CasinoGameGridClientProps {
  initialItems: GameItem[];
  initialPage: number;
  totalCount: number;
  pageCount: number;
  pageSize: number;
  searchQuery: string;
  provider: string | null;
  appliedFilter: string | null;
  requestedFilter: string | null;
  fallbackNotice: string | null;
  initialErrored: boolean;
  session: Session | null;
  favoriteGameIds?: string[];
  initialFavoriteGames?: GameItem[];
  initialRecentGames?: GameItem[];
}

export default function CasinoGameGridClient({
  session,
  initialItems,
  initialPage,
  totalCount,
  pageCount,
  pageSize,
  searchQuery,
  provider,
  appliedFilter,
  fallbackNotice,
  initialErrored,
  favoriteGameIds = [],
  initialFavoriteGames = [],
  initialRecentGames = []
}: CasinoGameGridClientProps) {
  const t = useTranslations('BettingHomePage');
  const [items, setItems] = useState<GameItem[]>(initialItems);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [total, setTotal] = useState(totalCount);
  const [maxPage, setMaxPage] = useState(pageCount);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [favoriteIdsSet, setFavoriteIdsSet] = useState<Set<string>>(
    () => new Set(favoriteGameIds)
  );
  const [favoriteGamesState, setFavoriteGamesState] =
    useState<GameItem[]>(initialFavoriteGames);
  const [recentGamesState, setRecentGamesState] =
    useState<GameItem[]>(initialRecentGames);

  const hasMore = useMemo(() => currentPage < maxPage, [currentPage, maxPage]);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const fetchNextPage = useCallback(async () => {
    if (isLoading || !hasMore) {
      return;
    }

    const nextPage = currentPage + 1;

    setIsLoading(true);
    setLoadError(null);

    try {
      const params = new URLSearchParams({
        limit: pageSize.toString(),
        page: nextPage.toString(),
        expand: 'images'
      });

      if (searchQuery.length) {
        params.set('search', searchQuery);
      }

      if (appliedFilter) {
        params.set('type', appliedFilter);
      }

      if (provider) {
        params.set('provider', provider);
      }

      const response = await fetch(
        `/api/v1/slotegrator/games?${params.toString()}`
      );

      if (!response.ok) {
        throw new Error(t('casinoPage.failedToLoadMoreGames'));
      }

      const data = (await response.json()) as GamesResponse;
      const newItems = data.items ?? [];

      setItems((prev) => [...prev, ...newItems]);
      setCurrentPage(nextPage);

      const meta = data._meta;
      if (meta) {
        if (typeof meta.totalCount === 'number' && meta.totalCount >= 0) {
          setTotal(meta.totalCount);
        }

        if (typeof meta.pageCount === 'number' && meta.pageCount > 0) {
          setMaxPage(meta.pageCount);
        }
      }

      if (!meta || typeof meta.pageCount !== 'number') {
        const estimatedMax = Math.ceil((total + newItems.length) / pageSize);
        setMaxPage((prev) => Math.max(prev, estimatedMax));
      }
    } catch (error) {
      console.error('Error loading more games:', error);
      setLoadError(t('casinoPage.unableToLoadMoreGames'));
    } finally {
      setIsLoading(false);
    }
  }, [
    appliedFilter,
    currentPage,
    hasMore,
    isLoading,
    pageSize,
    provider,
    searchQuery,
    total
  ]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting) {
          void fetchNextPage();
        }
      },
      { rootMargin: '320px 0px 320px 0px', threshold: 0.1 }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [fetchNextPage, hasMore]);

  useEffect(() => {
    setItems(initialItems);
    setCurrentPage(initialPage);
    setTotal(totalCount);
    setMaxPage(pageCount);
    setLoadError(null);
  }, [initialItems, initialPage, pageCount, totalCount]);

  useEffect(() => {
    setFavoriteIdsSet(new Set(favoriteGameIds));
  }, [favoriteGameIds]);

  useEffect(() => {
    setFavoriteGamesState(initialFavoriteGames);
  }, [initialFavoriteGames]);

  useEffect(() => {
    setRecentGamesState(initialRecentGames);
  }, [initialRecentGames]);

  const recordRecentGame = useCallback((game: GameItem) => {
    setRecentGamesState((prev) => {
      const filtered = prev.filter((item) => item.uuid !== game.uuid);
      return [game, ...filtered].slice(0, 12);
    });
  }, []);

  const handleFavoriteToggle = useCallback(
    async (game: GameItem) => {
      if (!game.uuid) {
        toast.error(t('casinoPage.missingGameReference'));
        return;
      }

      const currentlyFavorite = favoriteIdsSet.has(game.uuid);

      try {
        const response = await fetch(`/api/v1/games/${game.uuid}/favorite`, {
          method: currentlyFavorite ? 'DELETE' : 'POST'
        });

        if (!response.ok) {
          const payload = await response.json().catch(() => null);
          throw new Error(payload?.error ?? 'Favorite update failed');
        }

        setFavoriteIdsSet((prev) => {
          const next = new Set(prev);
          if (currentlyFavorite) {
            next.delete(game.uuid);
          } else {
            next.add(game.uuid);
          }
          return next;
        });

        setFavoriteGamesState((prev) => {
          if (currentlyFavorite) {
            return prev.filter((item) => item.uuid !== game.uuid);
          }
          if (prev.find((item) => item.uuid === game.uuid)) {
            return prev;
          }
          return [game, ...prev].slice(0, 24);
        });

        toast.success(
          currentlyFavorite
            ? `${game.name} ${t('casinoPage.removedFromFavorites')}`
            : `${game.name} ${t('casinoPage.addedToFavorites')}`
        );
      } catch (error) {
        console.error('Favorite toggle failed', error);
        toast.error(t('casinoPage.unableToUpdateFavorites'));
      }
    },
    [favoriteIdsSet, t]
  );

  const showingLabel = useMemo(() => {
    const loadedCount = items.length;
    return total > 0
      ? t('casinoPage.showingGames', {
          count: loadedCount.toLocaleString(),
          total: total.toLocaleString()
        })
      : t('casinoPage.showingGamesSimple', {
          count: loadedCount.toLocaleString()
        });
  }, [items.length, total, t]);

  const handleRetry = () => {
    if (!isLoading) {
      void fetchNextPage();
    }
  };

  const { launchGame, isLaunching, launchUrl, setLaunchUrl } = useGameLauncher(
    session?.user?.id,
    'BDT'
  );

  const action = (game: GameItem, intent: 'favorite' | 'play') => {
    if (intent === 'favorite') {
      if (!session?.user) {
        toast.error(t('casinoPage.mustBeLoggedInToAddFavorites'));
        setIsLoginModalOpen(true);
        return;
      }
      void handleFavoriteToggle(game);
      return;
    }

    if (intent === 'play') {
      if (!session?.user) {
        toast.error(t('casinoPage.mustBeLoggedInToPlay'));
        setIsLoginModalOpen(true);
        return;
      }
      recordRecentGame(game);
      void launchGame(game);
    }
  };

  return (
    <div className='text-white'>
      {session?.user && (
        <div className='space-y-3 py-1 pb-2'>
          {favoriteGamesState.length > 0 && (
            <GameRail
              title={t('casinoPage.myFavorites')}
              games={favoriteGamesState}
              action={action}
              favoriteIdsSet={favoriteIdsSet}
            />
          )}
          {recentGamesState.length > 0 && (
            <GameRail
              title={t('casinoPage.recentlyPlayed')}
              games={recentGamesState}
              action={action}
              favoriteIdsSet={favoriteIdsSet}
            />
          )}
        </div>
      )}

      {/* Fallback notice */}
      {fallbackNotice && (
        <div className='rounded-md border border-yellow-400/40 bg-yellow-400/10 px-3 py-2 text-sm text-yellow-200'>
          <span> {fallbackNotice}</span>
        </div>
      )}

      {/* Error message */}
      {initialErrored && (
        <div className='flex items-center gap-3 rounded-md border border-red-500/30 bg-linear-to-r from-red-700/30 via-red-500/10 to-red-700/30 px-4 py-3 text-sm shadow-lg'>
          <span className='flex h-8 w-8 items-center justify-center rounded-full bg-red-500/20 text-xl text-red-300'>
            <IconAlertCircle className='size-6' />
          </span>
          <div>
            <div className='font-semibold text-red-200'>
              {t('casinoPage.couldNotRefreshGamesList')}
            </div>
            <div className='text-xs text-red-200/80'>
              {t('casinoPage.errorOccurred')}
            </div>
          </div>
        </div>
      )}

      <header className='flex items-center justify-between px-2 pb-1'>
        <p className='text-sm font-semibold text-white'>
          {t('casinoPage.games')}
        </p>
        <p className='text-xs font-medium text-white/50'>{showingLabel}</p>
      </header>

      {/* Games Grid */}
      {items.length > 0 ? (
        <div className='mt-1 grid h-full grid-cols-3 gap-1.5 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7'>
          {items.map((game, index) => (
            <CasinoGameCard
              key={game.uuid + index}
              game={game}
              action={action}
              isFavorite={favoriteIdsSet.has(game.uuid)}
            />
          ))}
        </div>
      ) : (
        <div className='flex min-h-[280px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-emerald-300/30 bg-linear-to-br from-emerald-800/20 to-slate-900/40 px-6 py-6 text-center text-white/70 shadow-inner'>
          <div className='mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-400/20 shadow-md'>
            <VscDebugStart className='h-10 w-10 text-emerald-300' />
          </div>
          <h2 className='mb-2 text-xl font-semibold text-white drop-shadow'>
            {initialErrored
              ? t('casinoPage.somethingWentWrong')
              : t('casinoPage.noGamesFound')}
          </h2>
          <p className='max-w-xs text-base text-white/60'>
            {initialErrored
              ? t('casinoPage.unableToLoadGames')
              : t('casinoPage.noGamesMatchFilters')}
          </p>
        </div>
      )}

      {/* Pagination footer */}
      {items.length > 0 && (
        <div className='flex flex-col items-center gap-3 py-6'>
          {loadError ? (
            <button
              onClick={handleRetry}
              className='inline-flex items-center gap-2 rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200 transition hover:border-red-400/60 hover:bg-red-500/20'
            >
              <RefreshCw className='animate-spin-slow h-4 w-4' />
              {loadError}
            </button>
          ) : null}

          {hasMore ? (
            <div
              ref={sentinelRef}
              className='flex h-10 w-full max-w-xs cursor-none items-center justify-center text-xs font-medium tracking-widest text-white/50 transition'
            >
              {isLoading ? (
                <>
                  <Loader2 className='mr-2 h-4 w-4 animate-spin text-emerald-300' />
                  {t('casinoPage.loadingMore')}
                </>
              ) : (
                t('casinoPage.scrollToLoadMore')
              )}
            </div>
          ) : (
            <p className='text-xs font-medium tracking-widest text-emerald-300/70 uppercase'>
              {t('casinoPage.allCaughtUp')}
            </p>
          )}
        </div>
      )}

      {/* login modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onOpenChange={setIsLoginModalOpen}
      />

      {isLaunching && !launchUrl ? (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm'>
          <div className='flex flex-col items-center gap-3 text-center text-white'>
            <Loader2 className='h-10 w-10 animate-spin text-emerald-300' />
            <p className='text-sm text-white/70'>
              {t('casinoPage.launchingGame')}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

type GameRailProps = {
  title: string;
  subtitle?: string;
  games: GameItem[];
  action: (game: GameItem, action: 'favorite' | 'play') => void;
  favoriteIdsSet: Set<string>;
};

function GameRail({
  title,
  subtitle,
  games,
  action,
  favoriteIdsSet
}: GameRailProps) {
  const t = useTranslations('BettingHomePage');
  if (!games.length) return null;

  return (
    <section className='space-y-2'>
      <div className='flex items-center justify-between px-1'>
        <div>
          <h2 className='text-sm font-semibold text-white'>{title}</h2>
          {subtitle && <p className='text-xs text-white/50'>{subtitle}</p>}
        </div>
        <span className='text-[10px] font-semibold text-white/40'>
          {games.length} {t('casinoPage.gamesCount')}
        </span>
      </div>
      <div className='flex gap-2 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
        {games.map((game) => (
          <div
            key={`${title}-${game.uuid}`}
            className='max-w-[140px] min-w-[130px] shrink-0'
          >
            <CasinoGameCard
              game={game}
              action={action}
              isFavorite={favoriteIdsSet.has(game.uuid)}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

const CasinoGameCard = ({
  game,
  action,
  isFavorite = false
}: {
  game: GameItem;
  action: (game: GameItem, action: 'favorite' | 'play') => void;
  isFavorite?: boolean;
}) => {
  // --- Derived Data ---
  const imgSrc = game.images?.[0]?.url || game.image || undefined;
  const displayName = game.name?.trim();

  // --- Card JSX ---
  return (
    <article className='group relative flex flex-col overflow-hidden transition duration-300 hover:border-emerald-400/60'>
      {/* Image + Favorite */}
      <div
        className='relative block overflow-hidden rounded-sm'
        aria-label={game.name}
      >
        {/* Favorite Button */}
        <div
          onClick={(event) => {
            event.stopPropagation();
            action(game, 'favorite');
          }}
          className={cn(
            `absolute top-0 right-0 z-10 flex items-center justify-center rounded-tr-sm rounded-bl-md bg-black/0 p-1.5 group-hover:bg-black/20 group-hover:backdrop-blur-sm`,
            isFavorite ? 'bg-green-400/20 backdrop-blur-sm' : 'bg-black/0'
          )}
        >
          <MdOutlineStar
            className={cn(
              'size-3.5 text-white opacity-0 transition-all duration-300 group-hover:opacity-100',
              isFavorite && 'text-yellow-400 opacity-100'
            )}
          />
        </div>
        {/* Game Image/Fallback */}
        <div className='relative w-full overflow-hidden'>
          <GameImage src={imgSrc || '/game-placeholder.png'} alt={game.name} />
          {/* Bottom gradient for readability */}
          <div className='absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-black/70 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100' />
        </div>
        {/* Play Overlay */}
        <div className='group-hover:backdrop-blur-xs/80 absolute inset-0 flex items-center justify-center overflow-hidden bg-black/0 transition-all duration-300 group-hover:bg-black/50'>
          <div
            className='relative block h-fit w-fit cursor-pointer'
            aria-label={`Play ${displayName}`}
            onClick={() => action(game, 'play')}
          >
            <VscDebugStart className='size-8 scale-75 transform text-white opacity-0 transition-all duration-300 group-hover:scale-100 group-hover:opacity-100' />
          </div>
        </div>
      </div>
      {/* Game Name */}
      <h1
        className='cursor-not-allowed text-center text-xs font-semibold text-white group-hover:text-yellow-400'
        title={game.name}
      >
        {displayName.replace('Mobile', '').trim()}
      </h1>
    </article>
  );
};
