'use client';

import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';
import { MdOutlineStar } from 'react-icons/md';
import { VscDebugStart } from 'react-icons/vsc';
import { toast } from 'sonner';
import GameImage from '../../_components/game-image';

export type CasinoGameCardData = {
  id: string;
  uuid?: string;
  title: string;
  subtitle?: string;
  image: string;
  href?: string;
  provider?: string | null;
};

type CasinoGameCardProps = {
  game: CasinoGameCardData;
  onAction: (game: CasinoGameCardData) => void;
  isFavorite?: boolean;
  onFavoriteToggle?: (game: CasinoGameCardData, nextValue: boolean) => void;
};

export default function CasinoGameCard({
  game,
  onAction,
  isFavorite = false,
  onFavoriteToggle
}: CasinoGameCardProps) {
  const [localFavorite, setLocalFavorite] = useState(isFavorite);

  useEffect(() => {
    setLocalFavorite(isFavorite);
  }, [isFavorite]);

  const favoriteActive = onFavoriteToggle ? isFavorite : localFavorite;

  const handleFavorite = () => {
    const nextValue = !favoriteActive;
    if (onFavoriteToggle) {
      onFavoriteToggle(game, nextValue);
      return;
    }
    setLocalFavorite(nextValue);
    toast.success(
      nextValue
        ? `${game.title} added to favorites`
        : `${game.title} removed from favorites`
    );
  };

  const CardBody = (
    <div
      className='relative w-full overflow-hidden'
      style={{ aspectRatio: '3 / 2' }}
    >
      <GameImage src={game.image || '/game-placeholder.png'} alt={game.title} />
      <div className='group-hover:backdrop-blur-xs/80 absolute inset-0 flex items-center justify-center overflow-hidden bg-black/0 transition-all duration-300 group-hover:bg-black/50'>
        <div
          className='relative block h-fit w-fit cursor-pointer'
          aria-label={`Play ${game.title}`}
          onClick={() => onAction(game)}
        >
          <VscDebugStart className='size-8 scale-75 transform text-white opacity-0 transition-all duration-300 group-hover:scale-100 group-hover:opacity-100' />
        </div>
      </div>
    </div>
  );

  return (
    <article className='group flex w-[142px] flex-col overflow-hidden shadow-sm active:scale-[98%] sm:w-60'>
      <div
        className='relative block overflow-hidden rounded-sm'
        aria-label={game.title}
      >
        <div
          onClick={(event) => {
            event.stopPropagation();
            handleFavorite();
          }}
          className={cn(
            'pointer-events-auto absolute right-0 z-10 flex items-center justify-center rounded-tr-sm rounded-bl-md bg-black/0 p-1.5 group-hover:bg-green-400/20 group-hover:backdrop-blur-sm',
            favoriteActive && 'bg-green-400/20 backdrop-blur-sm'
          )}
        >
          <MdOutlineStar
            className={cn(
              'size-3.5 scale-95 text-white opacity-0 transition-all duration-300 group-hover:opacity-100',
              favoriteActive && 'text-yellow-400 opacity-100'
            )}
          />
        </div>
        {CardBody}
      </div>
      <h1
        className='cursor-not-allowed text-center text-xs font-semibold text-white group-hover:text-yellow-400'
        title={game.title}
      >
        {/* game title last "Mobile" omit */}
        {game.title.replace('Mobile', '').trim()}
      </h1>
      {/* Future action buttons / tags can be rendered here */}
    </article>
  );
}
