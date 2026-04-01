'use client';

import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { ChevronRight, Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import NextLink from 'next/link';
import { useEffect, useMemo, useState } from 'react';

import LoginModal from '@/app/(web)/_components/login-modal';
import { useGameLauncher } from '@/hooks/use-game-launcher';
import type { Session } from 'next-auth';
import { toast } from 'sonner';
import CasinoGameCard, { type CasinoGameCardData } from '../casino-game-card';

const PLACEHOLDER_IMAGE = '/images/placeholders/game-card.jpg';

type CasinoGameSource = {
  id?: number | string | null;
  uuid?: string | null;
  name?: string | null;
  title?: string | null;
  gameName?: string | null;
  fullName?: string | null;
  provider?: string | null;
  vendorName?: string | null;
  category?: string | null;
  type?: string | null;
  image?: string | null;
  imageUrl?: string | null;
  gameIcon?: string | null;
  href?: string | null;
};

type CasinoGamesWidgetProps = {
  games: CasinoGameSource[];
  title?: string;
  subtitle?: string;
  total?: number;
  icon?: React.ReactNode;
  buttonText?: string;
  buttonHref?: string;
  onButtonClick?: () => void;
  className?: string;
  session: Session;
  gridRows?: string;
};

const CasinoGamesWidget = ({
  games,
  total = 0,
  title = 'Casino Games',
  subtitle,
  icon,
  buttonText = 'See All',
  buttonHref = '/casino',
  onButtonClick,
  session,
  className,
  gridRows
}: CasinoGamesWidgetProps) => {
  const t = useTranslations('BettingHomePage');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [pendingGame, setPendingGame] = useState<CasinoGameCardData | null>(
    null
  );
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() => new Set());
  const [isFavLoading, setIsFavLoading] = useState(false);
  const userId = session?.user?.id ?? null;
  const userCurrency = 'BDT';

  const normalizedGames = useMemo<CasinoGameCardData[]>(() => {
    return games
      .map((game, index) => {
        const resolvedTitle =
          game.name ??
          game.title ??
          game.gameName ??
          game.fullName ??
          'Untitled game';

        const subtitle = [
          game.type,
          game.provider ?? game.vendorName,
          game.category
        ]
          .filter(Boolean)
          .join(' • ');

        const image =
          game.imageUrl ?? game.image ?? game.gameIcon ?? PLACEHOLDER_IMAGE;

        const href =
          game.href ??
          (game.uuid ? `/casino/${game.uuid}` : undefined) ??
          (game.id !== null && game.id !== undefined
            ? `/casino/${game.id}`
            : undefined);

        return {
          id: String(game.uuid ?? game.id ?? index),
          uuid: game.uuid ?? undefined,
          title: resolvedTitle,
          subtitle: subtitle.length ? subtitle : undefined,
          image,
          href,
          provider: game.provider ?? null
        } as CasinoGameCardData;
      })
      .filter((game) => Boolean(game.title));
  }, [games]);

  const { launchGame, isLaunching, launchUrl, setLaunchUrl } = useGameLauncher(
    userId,
    userCurrency
  );

  useEffect(() => {
    if (!userId) {
      setFavoriteIds(new Set());
      return;
    }

    let cancelled = false;
    const loadFavorites = async () => {
      try {
        setIsFavLoading(true);
        const response = await fetch('/api/v1/games/favorites');
        if (!response.ok) {
          throw new Error('Failed to load favorites');
        }
        const data = await response.json();
        if (!cancelled) {
          setFavoriteIds(new Set((data?.ids as string[]) ?? []));
        }
      } catch (error) {
        console.error('Failed to fetch favorites', error);
      } finally {
        if (!cancelled) {
          setIsFavLoading(false);
        }
      }
    };

    void loadFavorites();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const handleFavoriteToggle = async (
    game: CasinoGameCardData,
    nextValue: boolean
  ) => {
    if (!userId) {
      setPendingGame(game);
      setIsLoginModalOpen(true);
      toast.info(t('gameComponents.messages.pleaseLoginToManageFavorites'));
      return;
    }

    if (!game.uuid) {
      toast.error(t('gameComponents.messages.unableToFavorite'));
      return;
    }

    try {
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

      toast.success(
        nextValue
          ? `${game.title} ${t('gameComponents.messages.addedToFavorites')}`
          : `${game.title} ${t('gameComponents.messages.removedFromFavorites')}`
      );
    } catch (error) {
      console.error('Favorite toggle failed', error);
      toast.error(t('gameComponents.messages.unableToUpdateFavorites'));
    }
  };

  const onAction = (game: CasinoGameCardData) => {
    if (isLaunching) return;
    if (!userId) {
      setPendingGame(game);
      setIsLoginModalOpen(true);
      toast.info(t('gameComponents.messages.pleaseLoginToPlay'));
      return;
    }
    launchGame(game);
  };

  return (
    <section
      className={cn(
        'rounded-none bg-[#01100b] p-3 sm:rounded-lg sm:p-5',
        className
      )}
    >
      <div className='container mx-auto space-y-1 rounded-sm bg-[#111E19] px-1.5 py-2 pr-0'>
        <header className='flex flex-wrap items-center justify-between pr-2'>
          <div className='mt-1'>
            <div className='flex items-center gap-2'>
              {icon}
              <h2 className='text-sm font-semibold text-white sm:text-base'>
                {title}
              </h2>
            </div>
            {/* {subtitle && (
              <p className='text-xs text-gray-300 sm:text-sm'>{subtitle}</p>
            )} */}
          </div>
          <div className='flex items-end gap-2'>
            {buttonHref || onButtonClick ? (
              <NextLink
                href={buttonHref ?? '#'}
                onClick={onButtonClick}
                className='group inline-flex items-center gap-0.5 text-sm font-medium text-yellow-300 transition-colors duration-150 active:scale-95 active:text-yellow-400'
              >
                <span>
                  {buttonText} {total > 0 ? `(${total})` : ''}
                </span>
                <ChevronRight className='size-4 transition-transform duration-150 group-hover:translate-x-0.5' />
                <span className='sr-only'>{buttonText}</span>
              </NextLink>
            ) : null}
          </div>
        </header>
        <ScrollArea className='w-full rounded-md pt-1.5'>
          <div
            className={cn(
              'grid w-max grid-flow-col grid-rows-2 gap-1.5',
              gridRows
            )}
          >
            {normalizedGames?.map((game) => (
              <CasinoGameCard
                key={game.id}
                game={game}
                onAction={onAction}
                isFavorite={game.uuid ? favoriteIds.has(game.uuid) : false}
                onFavoriteToggle={
                  game.uuid
                    ? (_, nextValue) => handleFavoriteToggle(game, nextValue)
                    : undefined
                }
              />
            ))}
          </div>

          <ScrollBar
            className='sr-only cursor-pointer md:not-sr-only md:h-2'
            orientation='horizontal'
          />
        </ScrollArea>
      </div>

      <LoginModal
        isOpen={isLoginModalOpen}
        onOpenChange={(open) => {
          setIsLoginModalOpen(open);
          if (!open) {
            setPendingGame(null);
          }
        }}
      />
      {isLaunching && !launchUrl ? (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm'>
          <div className='flex flex-col items-center gap-3 text-center text-white'>
            <Loader2 className='size-8 animate-spin text-emerald-400' />
            <p className='text-sm font-medium text-white/80'>
              {t('gameComponents.messages.launchingGame')}
            </p>
          </div>
        </div>
      ) : null}

      {isFavLoading && userId && (
        <div className='mt-2 text-right text-[10px] text-white/40 uppercase'>
          {t('gameComponents.messages.syncingFavorites')}
        </div>
      )}
    </section>
  );
};

export default CasinoGamesWidget;
