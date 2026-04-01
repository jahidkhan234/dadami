'use client';

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText
} from '@/components/ui/input-group';
import { useGameLauncher } from '@/hooks/use-game-launcher';
import { ArrowRightIcon, Loader2, SearchIcon, XIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FaBasketball } from 'react-icons/fa6';
import { GiAk47U, GiRollingDices, GiSpades } from 'react-icons/gi';
import { IoFootballSharp } from 'react-icons/io5';
import { MdSportsCricket } from 'react-icons/md';
import CasinoGameCard, {
  type CasinoGameCardData
} from '../(home)/_components/casino-game-card';

const popularProviders = [
  {
    name: 'Cricket',
    link: '/sports?sportsBookPath=/cricket',
    icon: <MdSportsCricket className='size-6' />
  },
  {
    name: 'Football',
    link: '/sports?sportsBookPath=/football',
    icon: <IoFootballSharp className='size-6' />
  },
  {
    name: 'Blackjack',
    link: '/casino?type=blackjack',
    icon: <GiSpades className='size-6' />
  },
  {
    name: 'Basketball',
    link: '/sportsBookPath=/volleyball',
    icon: <FaBasketball className='size-6' />
  },
  {
    name: 'ESports',
    link: '/sports?sportsBookPath=/csgo',
    icon: <GiAk47U className='size-6' />
  },
  {
    name: 'Slots',
    link: '/casino?type=slots',
    icon: <GiRollingDices className='size-6' />
  }
];

const popularCategories = [
  { name: 'Golden Race', link: '/casino?provider=GoldenRace' },
  { name: 'Pragmatic Play', link: '/casino?provider=PragmaticPlay' },
  { name: 'Evolution', link: '/casino?provider=Evolution' },
  { name: 'Playtech', link: '/casino?provider=Playtech' },
  { name: 'NetEnt', link: '/casino?provider=NetEnt' },
  { name: 'Microgaming', link: '/casino?provider=Microgaming' },
  { name: 'PlaynGo', link: '/casino?provider=PlaynGo' },
  { name: 'Red Tiger', link: '/casino?provider=Red Tiger' },
  { name: 'Yggdrasil', link: '/casino?provider=Yggdrasil' }
];
interface CasinoSearchProps {
  userId?: string;
}

type GameSearchResult = {
  uuid: string;
  slug?: string | null;
  name: string;
  imageUrl?: string | null;
  provider?: string | null;
  type?: string | null;
};

type RecentGameApiItem = {
  uuid?: string | null;
  name?: string | null;
  image?: string | null;
  provider?: string | null;
  type?: string | null;
  images?: { url?: string | null }[] | null;
};

type RecentGamesResponse = {
  games?: RecentGameApiItem[];
};

export default function CasinoSearch({ userId }: CasinoSearchProps) {
  const t = useTranslations('BettingHomePage');
  const [recentGamesState, setRecentGamesState] = useState<GameSearchResult[]>(
    []
  );
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [results, setResults] = useState<GameSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [highlighted, setHighlighted] = useState<number>(-1);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const panelInteractionRef = useRef(false);
  const blurTimeoutRef = useRef<number | null>(null);

  const trimmedQuery = query.trim();
  const showInitial = isFocused && trimmedQuery.length === 0;
  const showResults =
    isFocused && trimmedQuery.length > 0 && (results.length || loading);

  const { launchGame, isLaunching } = useGameLauncher(userId, 'BDT');
  // debounce search
  useEffect(() => {
    if (!trimmedQuery) {
      setResults([]);
      setLoading(false);
      setHighlighted(-1);
      return;
    }

    const controller = new AbortController();

    const timeoutId = setTimeout(async () => {
      try {
        setLoading(true);
        const res = await fetch(
          `/api/v1/slotegrator/games/search?q=${encodeURIComponent(
            trimmedQuery
          )}`,
          { signal: controller.signal }
        );
        if (!res.ok) throw new Error('Search failed');
        const data = (await res.json()) as { games: GameSearchResult[] };
        setResults(data.games ?? []);
        setHighlighted(data.games.length ? 0 : -1);
      } catch (err) {
        if ((err as any).name !== 'AbortError') {
          console.error('Search error:', err);
        }
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      controller.abort();
      clearTimeout(timeoutId);
    };
  }, [trimmedQuery]);

  const handleResultClick = (game: GameSearchResult) => {
    launchGame(game);
    setIsFocused(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showResults || (!results.length && !loading)) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlighted((prev) =>
        prev < results.length - 1 ? prev + 1 : results.length - 1
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlighted((prev) => (prev > 0 ? prev - 1 : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (highlighted >= 0 && highlighted < results.length) {
        handleResultClick(results[highlighted]);
      }
    } else if (e.key === 'Escape') {
      setIsFocused(false);
      (e.target as HTMLInputElement).blur();
    }
  };

  useEffect(() => {
    const handlePointerUp = () => {
      panelInteractionRef.current = false;
    };

    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointerup', handlePointerUp);
      if (blurTimeoutRef.current) {
        window.clearTimeout(blurTimeoutRef.current);
      }
    };
  }, []);

  const hasPopular =
    popularProviders.length > 0 || popularCategories.length > 0;

  const popularProvidersLimited = useMemo(
    () => popularProviders.slice(0, 6),
    [popularProviders]
  );
  const popularCategoriesLimited = useMemo(
    () => popularCategories.slice(0, 8),
    [popularCategories]
  );

  useEffect(() => {
    if (!userId) {
      setRecentGamesState([]);
      return;
    }

    const controller = new AbortController();
    let isCancelled = false;

    const fetchRecents = async () => {
      try {
        const res = await fetch(`/api/v1/games/recent?limit=5`, {
          method: 'GET',
          cache: 'no-store',
          signal: controller.signal
        });
        if (!res.ok) {
          throw new Error('Failed to fetch recent games');
        }
        const data = (await res.json()) as RecentGamesResponse;
        const normalized: GameSearchResult[] = [];

        data.games?.forEach((game) => {
          const uuid = game.uuid?.trim();
          const name = game.name?.trim();
          if (!uuid || !name) {
            return;
          }
          normalized.push({
            uuid,
            name,
            imageUrl: game.images?.[0]?.url ?? game.image ?? undefined,
            provider: game.provider ?? null,
            type: game.type ?? null
          });
        });

        if (!isCancelled) {
          setRecentGamesState(normalized);
        }
      } catch (error) {
        if ((error as any).name === 'AbortError' || isCancelled) {
          return;
        }
        console.error('[casino-search] recent games fetch failed', error);
        setRecentGamesState([]);
      }
    };

    fetchRecents();

    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [userId]);

  const hasRecents = recentGamesState.length > 0;
  const showInitialContent = showInitial && (hasPopular || hasRecents);

  const mapToCardData = (game: GameSearchResult): CasinoGameCardData => ({
    id: game.uuid,
    uuid: game.uuid,
    title: game.name,
    image: game.imageUrl ?? '/game-placeholder.png',
    provider: game.provider
  });

  const handleInputBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    const nextFocus = event.relatedTarget as Node | null;
    const focusInsidePopover =
      !!nextFocus && !!popoverRef.current?.contains(nextFocus);
    if (panelInteractionRef.current || focusInsidePopover) {
      return;
    }

    if (blurTimeoutRef.current) {
      window.clearTimeout(blurTimeoutRef.current);
    }
    blurTimeoutRef.current = window.setTimeout(() => {
      setIsFocused(false);
      blurTimeoutRef.current = null;
    }, 120);
  };

  return (
    <div className='relative mx-auto max-w-xl'>
      <InputGroup className='focus-within: h-auto w-full max-w-3xl items-center gap-0 rounded-full border border-transparent bg-[#0f2a24]/70 px-2 py-0 shadow-xs backdrop-blur-md transition-[border,box-shadow] focus-within:border-yellow-400 focus-within:shadow-sm'>
        <InputGroupAddon className='text-muted-foreground/90 pr-2 pl-4'>
          <SearchIcon className='size-4' aria-hidden='true' />
          <InputGroupText className='text-muted-foreground/60 hidden text-[0.625rem] font-semibold uppercase sm:inline'>
            {t('casinoSearch.search')}
          </InputGroupText>
        </InputGroupAddon>
        <InputGroupInput
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={handleInputBlur}
          onKeyDown={handleKeyDown}
          placeholder={t('casinoSearch.placeholder')}
          inputMode='search'
          className='placeholder:text-muted-foreground/60 h-11 rounded-full border-0 bg-transparent px-2 text-sm font-medium tracking-tight text-white focus-visible:ring-0'
        />
        <InputGroupAddon align='inline-end' className='pr-1'>
          {query ? (
            <InputGroupButton
              type='button'
              size='sm'
              variant='ghost'
              className='h-8 w-8 rounded-full px-0 text-sm font-semibold text-yellow-200 transition-transform hover:-translate-y-px hover:bg-transparent hover:text-yellow-100 focus-visible:ring-yellow-400/40 active:translate-y-px'
              onClick={() => setQuery('')}
              disabled={loading}
            >
              <span className='sr-only'>{t('casinoSearch.clearSearch')}</span>
              <XIcon className='size-4' aria-hidden='true' />
            </InputGroupButton>
          ) : null}
          <InputGroupButton
            type='submit'
            size='sm'
            variant='ghost'
            className='h-8 w-8 rounded-full bg-yellow-300 px-4 text-sm font-semibold text-gray-900 shadow-sm transition-transform hover:-translate-y-px hover:bg-yellow-400 focus-visible:ring-yellow-400/40 active:translate-y-px'
          >
            {loading ? (
              <Loader2 className='h-3.5 w-3.5 animate-spin' />
            ) : (
              <ArrowRightIcon className='size-4' aria-hidden='true' />
            )}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>

      {(showInitialContent || showResults) && (
        <div
          ref={popoverRef}
          onPointerDownCapture={() => {
            panelInteractionRef.current = true;
          }}
          className='absolute top-full right-0 left-0 z-30 mt-2 overflow-hidden rounded-2xl border border-white/10 bg-[#111F1A]/50 text-white shadow-2xl backdrop-blur-sm'
        >
          {/* INITIAL STATE */}
          {showInitialContent && (
            <div className='space-y-4 p-4'>
              {hasPopular && popularProvidersLimited.length > 0 && (
                <div>
                  <h4 className='mb-2 text-sm font-semibold text-white/70'>
                    {t('casinoSearch.popularNow')}
                  </h4>
                  <div className='flex gap-3 overflow-x-auto pb-1'>
                    {popularProvidersLimited.map((p) => (
                      <div
                        key={p.name}
                        className='flex w-16 flex-col items-center gap-1'
                      >
                        <Link
                          href={p.link}
                          className='flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-white/10 text-lg'
                        >
                          {p.icon}
                        </Link>
                        <span className='line-clamp-2 text-center text-[11px] text-white/80'>
                          {p.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {hasRecents && (
                <section className='space-y-3'>
                  <div className='flex items-center justify-between'>
                    <div>
                      <h3 className='text-sm font-semibold text-white'>
                        {t('casinoSearch.recentlyPlayed')}
                      </h3>
                    </div>
                    <Link
                      href='/favorites'
                      className='text-xs font-semibold text-emerald-300 underline underline-offset-4'
                    >
                      {t('casinoSearch.viewAllGames')}
                    </Link>
                  </div>
                  <div className='flex gap-2 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
                    {recentGamesState.map((game) => (
                      <div
                        key={`recent-${game.uuid}`}
                        className='min-w-[100px] shrink-0'
                      >
                        <CasinoGameCard
                          game={mapToCardData(game)}
                          onAction={() => handleResultClick(game)}
                        />
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {hasPopular && popularCategoriesLimited.length > 0 && (
                <div>
                  <h4 className='mb-2 text-sm font-semibold text-white/70'>
                    {t('casinoSearch.popularCategories')}
                  </h4>
                  <div className='flex flex-wrap gap-2'>
                    {popularCategoriesLimited.map((c) => (
                      <Link
                        href={c.link}
                        key={c.name}
                        type='button'
                        className='flex items-center gap-1 rounded-full border border-white/20 px-3 py-1 text-xs text-white/90 hover:bg-white/10'
                      >
                        {c.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SEARCH RESULTS STATE */}
          {showResults && (
            <div className='no-scrollbar max-h-[360px] overflow-y-auto py-1'>
              {(loading && !results.length) || isLaunching ? (
                <div className='flex flex-col items-center justify-center gap-3 px-4 py-8'>
                  <Loader2
                    className='animate-spin text-emerald-400'
                    size={32}
                  />
                  <span className='text-sm text-white/80'>
                    {isLaunching
                      ? t('casinoSearch.launchingGame')
                      : t('casinoSearch.searching')}
                  </span>
                </div>
              ) : results.length ? (
                results.map((game, index) => (
                  <button
                    key={game.uuid}
                    type='button'
                    onMouseDown={(e) => {
                      e.preventDefault(); // prevent input blur before click
                      handleResultClick(game);
                    }}
                    className={`flex w-full items-center gap-3 px-4 py-2 text-left text-sm hover:bg-white/10 ${
                      index === highlighted ? 'bg-white/10' : ''
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={game.imageUrl || '/game-placeholder.png'}
                      alt={game.name}
                      className='h-9 rounded-xs object-contain'
                    />
                    <div className='flex-1'>
                      <p className='truncate text-sm font-medium'>
                        {/* last mobile word omit */}
                        {game.name.replace(/ Mobile$/i, '').trim()}
                      </p>
                      <p className='text-xs text-white/60'>
                        {game.provider || t('casinoSearch.unknownProvider')}
                      </p>
                    </div>
                    {game.type && (
                      <span className='rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-white/70'>
                        {game.type}
                      </span>
                    )}
                  </button>
                ))
              ) : (
                <div className='px-4 py-6 text-sm text-white/60'>
                  {t('casinoSearch.noGamesFound')} "{trimmedQuery}"
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
