import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { GameProvider } from '@prisma/client';
import { GamepadIcon } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import Image from 'next/image';
import Link from 'next/link';

import ProvidersModal from './providers-modal';

const GamesProvider = async () => {
  const t = await getTranslations('BettingHomePage');
  let gameProviders: GameProvider[] = [];

  try {
    const providers = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL}/api/v1/slotegrator/games/providers`,
      {
        next: {
          revalidate: 60 * 60 * 24 // 24 hours
        }
      }
    );

    if (providers.ok) {
      const data = (await providers.json()) as { providers: GameProvider[] };
      gameProviders = data.providers;
    }
  } catch (error) {
    console.error('Failed to fetch game providers:', error);
    // Return empty array on error
  }

  // Don't render the section if there are no providers
  if (gameProviders.length === 0) {
    return null;
  }

  return (
    <section id='games-provider' className='container mx-auto space-y-2 py-4'>
      <div className='flex items-center justify-between px-4'>
        <h3 className='flex items-center gap-1 text-base font-semibold tracking-wide text-white/90'>
          <GamepadIcon className='size-5 text-gray-300' />
          <span>{t('gamesProvider.title')}</span>
        </h3>
        <ProvidersModal providers={gameProviders} />
      </div>

      <ScrollArea className='w-full overflow-hidden'>
        <div className='flex w-max gap-3'>
          {gameProviders.slice(0, 20).map((provider: GameProvider) => (
            <Link
              href={`/casino?provider=${provider.name}`}
              key={provider.name}
              aria-label={provider.name}
              className='group relative flex min-w-[100px] flex-col items-center justify-center overflow-hidden rounded-md border border-white/5 bg-white px-2.5 py-1.5 text-center transition-all duration-300 hover:border-emerald-400 hover:shadow-[0_0_12px_2px_rgba(16,185,129,0.6)] md:min-w-[180px]'
            >
              {/* Neon gradient ring */}
              <div className='absolute inset-0 overflow-hidden rounded-md bg-linear-to-r from-emerald-400 via-green-300 to-lime-400 opacity-10 blur-md transition-opacity duration-300' />

              <div className='relative flex w-full items-center justify-center'>
                <Image
                  src={
                    provider.logoUrl?.trim()
                      ? provider.logoUrl
                      : '/Bet Heven logo final 3-09.png'
                  }
                  alt={provider.name}
                  width={160}
                  height={64}
                  className='h-10 w-full max-w-[100px] object-contain transition active:scale-95 md:h-12'
                  priority
                />
              </div>
              <span className='sr-only text-xs'>{provider.name}</span>
            </Link>
          ))}
        </div>
        <ScrollBar
          orientation='horizontal'
          className='sr-only md:not-sr-only'
        />
      </ScrollArea>
    </section>
  );
};

export default GamesProvider;
