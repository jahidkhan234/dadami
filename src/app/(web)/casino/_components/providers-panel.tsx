'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CASINO_CATEGORY_OPTIONS } from '@/constants/icon-bar-images';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { FcAlphabeticalSortingAz } from 'react-icons/fc';
import CasinoSearch from './casino-search';

interface ProvidersPanelProps {
  children: React.ReactNode;
}

interface ProvidersResponse {
  providers: { name: string; logoUrl?: string; count: number }[];
}

export default function ProvidersPanel({ children }: ProvidersPanelProps) {
  const t = useTranslations('BettingHomePage');
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [isOpen, setIsOpen] = useState(false);
  const [providers, setProviders] = useState<ProvidersResponse['providers']>(
    []
  );
  const [providersStatus, setProvidersStatus] = useState<
    'idle' | 'loading' | 'success' | 'error'
  >('idle');

  const providerPanelRef = useRef<HTMLDivElement>(null);
  const activeProvider = searchParams.get('provider');
  const activeCategory = searchParams.get('type');

  // handle category select
  const handleCategorySelect = (value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    const nextValue = value && activeCategory === value ? null : value;
    nextValue ? params.set('type', nextValue) : params.delete('type');
    // params.set('page', '1');
    router.replace(params.toString() ? `${pathname}?${params}` : pathname, {
      scroll: false
    });
  };

  // handle provider select
  const handleProviderSelect = (provider: string) => {
    if (providersStatus === 'loading') return;
    const params = new URLSearchParams(searchParams.toString());
    const nextValue = provider && activeProvider === provider ? null : provider;
    nextValue ? params.set('provider', nextValue) : params.delete('provider');
    // params.set('page', '1');
    router.replace(params.toString() ? `${pathname}?${params}` : pathname, {
      scroll: false
    });
    setIsOpen(false);
  };

  // fetch providers list
  useEffect(() => {
    const fetchProviders = async () => {
      setProvidersStatus('loading');
      try {
        const res = await fetch('/api/v1/slotegrator/games/providers', {
          cache: 'no-store'
        });
        if (!res.ok) throw new Error('Failed to fetch providers');
        const data = (await res.json()) as ProvidersResponse;
        setProviders(data.providers);
        setProvidersStatus('success');
      } catch (err) {
        console.error(err);
        setProvidersStatus('error');
      }
    };
    fetchProviders();
  }, []);

  // 🧠 click outside to close provider panel
  useEffect(() => {
    if (!isOpen) return;

    // Fix: Listen for both MouseEvent and TouchEvent appropriately
    const handleAnyClickOutside = (e: MouseEvent | TouchEvent) => {
      if (
        providerPanelRef.current &&
        !providerPanelRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleAnyClickOutside);
    document.addEventListener('touchstart', handleAnyClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleAnyClickOutside);
      document.removeEventListener('touchstart', handleAnyClickOutside);
    };
  }, [isOpen]);

  return (
    <>
      {/* Top filters */}
      <div className='sticky top-[54px] z-20 bg-transparent pb-1 backdrop-blur-sm'>
        <CasinoSearch />
        <div className='flex items-center gap-2'>
          {/* Providers toggle */}
          <Button
            variant='outline'
            // size='sm'
            onClick={() => setIsOpen((p) => !p)}
            className={cn(
              'z-10 gap-1.5 rounded-full border-dashed border-white/20 bg-white/10 px-2 py-3 text-white/90 hover:bg-white/10 hover:text-yellow-400',
              isOpen && 'border-emerald-400/70 py-1 text-white'
            )}
          >
            {activeProvider ? `${activeProvider}` : t('casinoPage.all')}{' '}
            <FcAlphabeticalSortingAz />
          </Button>

          {/* Category filter pills */}
          <div className='no-scrollbar flex gap-1.5 overflow-x-auto px-1'>
            {CASINO_CATEGORY_OPTIONS.map((category) => {
              const optionValue = category.value;
              const isActive = optionValue
                ? activeCategory === optionValue
                : activeCategory === null;

              // Map category values to translation keys
              const categoryKeyMap: Record<string, string> = {
                popular: 'popular',
                exclusive: 'exclusive',
                virtual: 'virtual',
                live: 'liveCasino',
                slots: 'slots',
                crash: 'crash',
                blackjack: 'blackjack',
                table: 'tableAndCard',
                roulette: 'roulette',
                fishing: 'fishingAndArcade',
                lottery: 'lotteryAndPoker',
                'dragon-tiger': 'dragonTigerAndDice',
                others: 'sicBoAndOthers'
              };

              const translationKey = optionValue
                ? categoryKeyMap[optionValue] || 'popular'
                : 'popular';

              return (
                <Badge
                  asChild
                  key={optionValue ?? '__all__'}
                  variant='outline'
                  className={cn(
                    'rounded-full border border-white/10 px-0 py-0 text-sm text-white/90 transition-all duration-200 ease-out hover:border-white/10 hover:text-white/90 active:scale-95',
                    isActive
                      ? 'border-emerald-400/70 bg-white/10 text-white'
                      : ''
                  )}
                >
                  <button
                    type='button'
                    className='flex items-center gap-1.5 px-2 py-1.5'
                    onClick={() => handleCategorySelect(optionValue)}
                    aria-pressed={isActive}
                  >
                    <Image
                      src={category.image}
                      alt={category.label}
                      width={60}
                      height={50}
                      className='h-6 w-full object-contain'
                    />

                    <span className='text-sm leading-none font-medium'>
                      {t(`casinoPage.categories.${translationKey}`)}
                    </span>
                  </button>
                </Badge>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main layout */}
      <div className='flex gap-1 pb-16'>
        {isOpen && (
          <aside
            ref={providerPanelRef}
            className='sticky top-[145px] h-fit w-[30%] rounded-lg bg-white shadow-md backdrop-blur-md md:w-1/4'
          >
            <div className='no-scrollbar h-[calc(100dvh-210px)] overflow-y-auto pt-2'>
              {/* states */}
              {providersStatus === 'loading' && (
                <div className='rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/70'>
                  {t('casinoPage.loadingProviders')}
                </div>
              )}
              {providersStatus === 'error' && (
                <div className='rounded-md border border-red-400/30 bg-red-400/10 px-3 py-2 text-sm text-red-200'>
                  {t('casinoPage.failedToLoadProviders')}
                </div>
              )}
              {providersStatus === 'success' && providers.length === 0 && (
                <div className='rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/60'>
                  {t('casinoPage.noProvidersAvailable')}
                </div>
              )}

              {/* Render provider list */}
              {providersStatus === 'success' && providers.length > 0 && (
                <ul className='flex flex-col'>
                  {providers.map((provider) => {
                    const isActive = provider.name === activeProvider;
                    return (
                      <li
                        key={provider.name}
                        className={cn(
                          'relative cursor-pointer border-b border-black/50 p-1 transition-all duration-150',
                          isActive
                            ? 'border-emerald-400/60 bg-emerald-400/40'
                            : 'hover:bg-white/5'
                        )}
                      >
                        <div
                          className='my-3'
                          onClick={() => handleProviderSelect(provider.name)}
                        >
                          <Image
                            src={provider.logoUrl || '/JILI_700x172.png'}
                            alt={provider.name}
                            width={100}
                            height={50}
                            className='h-8 w-full object-contain'
                          />
                          {/* <p
                            className={cn(
                              '-mt-2 text-center text-[10px]',
                              isActive
                                ? 'font-semibold text-emerald-400'
                                : 'text-black/90'
                            )}
                          >
                            {provider.name}
                          </p> */}
                          {/* {typeof provider.count === 'number' && (
                            <span className='absolute -top-1 right-0 rounded-full bg-emerald-400/70 px-0.5 text-[8px] font-medium text-white/80'>
                              {provider.count}
                            </span>
                          )} */}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </aside>
        )}
        <div className={cn('w-full', isOpen ? 'w-[70%]' : 'w-full')}>
          {children}
        </div>
      </div>
    </>
  );
}
