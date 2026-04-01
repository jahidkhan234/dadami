'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useMemo } from 'react';

import {
  ResponsiveModal,
  ResponsiveModalContent,
  ResponsiveModalTrigger
} from '@/components/ui/responsive-modal';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

import type { GameProvider } from '@prisma/client';

type ProvidersModalProps = {
  providers: GameProvider[];
};

const FALLBACK_LOGO = '/Bet Heven logo final 3-09.png';

const SECTION_KEYS = [
  '0-9',
  'A',
  'B',
  'C',
  'D',
  'E',
  'F',
  'G',
  'H',
  'I',
  'J',
  'K',
  'L',
  'M',
  'N',
  'O',
  'P',
  'Q',
  'R',
  'S',
  'T',
  'U',
  'V',
  'W',
  'X',
  'Y',
  'Z'
] as const;

type SectionKey = (typeof SECTION_KEYS)[number];

const getSectionKey = (name: string): SectionKey => {
  const firstChar = name.trim().charAt(0).toUpperCase();
  if (!firstChar) return '0-9';
  if (/[0-9]/.test(firstChar)) return '0-9';
  if (/[A-Z]/.test(firstChar)) return firstChar as SectionKey;
  return '0-9';
};

export default function ProvidersModal({ providers }: ProvidersModalProps) {
  const t = useTranslations('BettingHomePage');
  const orderedProviders = useMemo(() => {
    return [...providers].sort((a, b) => {
      if (b.sortOrder === a.sortOrder) {
        return a.name.localeCompare(b.name);
      }
      return b.sortOrder - a.sortOrder;
    });
  }, [providers]);

  const groupedSections = useMemo(() => {
    const groups = SECTION_KEYS.reduce(
      (acc, key) => {
        acc[key] = [];
        return acc;
      },
      {} as Record<SectionKey, GameProvider[]>
    );

    orderedProviders.forEach((provider) => {
      const key = getSectionKey(provider.name);
      groups[key].push(provider);
    });

    return SECTION_KEYS.filter((key) => groups[key].length > 0).map((key) => ({
      key,
      providers: groups[key]
    }));
  }, [orderedProviders]);

  const availableSectionKeys = useMemo(
    () => new Set(groupedSections.map((section) => section.key)),
    [groupedSections]
  );

  const handleSectionJump = useCallback((key: SectionKey) => {
    if (typeof window === 'undefined') return;
    const section = document.getElementById(`providers-section-${key}`);
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <ResponsiveModal>
      <ResponsiveModalTrigger asChild>
        <button
          type='button'
          className='inline-flex items-center gap-2 rounded-full border border-yellow-300/40 bg-yellow-400/5 px-3 py-1.5 text-xs font-semibold text-yellow-200 uppercase transition hover:border-yellow-300/70 hover:bg-yellow-300/10 focus-visible:ring-2 focus-visible:ring-yellow-300/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#04100d] focus-visible:outline-none'
        >
          <span>{t('gamesProvider.viewAll')}</span>
          <span className='rounded-full bg-yellow-300/20 px-2 py-0.5 text-[0.65rem] font-bold text-yellow-50'>
            {providers.length}
          </span>
        </button>
      </ResponsiveModalTrigger>

      <ResponsiveModalContent
        side='bottom'
        className='flex min-h-[82vh] w-full items-center border-none bg-[#04100d]/5 px-2 backdrop-blur-lg sm:min-w-4xl'
      >
        {/* <ResponsiveModalHeader className='space-y-3 text-left'>
            <ResponsiveModalTitle className='flex items-center gap-2 text-lg font-semibold text-white md:text-xl'>
              <Sparkles
                className='h-5 w-5 text-emerald-300'
                aria-hidden='true'
              />
              All Providers
            </ResponsiveModalTitle>
            <ResponsiveModalDescription className='text-sm text-white/70'>
              Browse every game studio on Bet Heaven. Sections are grouped by
              the first character of the provider name from 0-9 and A-Z.
            </ResponsiveModalDescription>
          </ResponsiveModalHeader> */}
        <ScrollArea className='h-[80vh] pb-12'>
          <div className='flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2'>
            {SECTION_KEYS.map((key, index) => {
              const isActive = availableSectionKeys.has(key);
              return (
                <button
                  key={key}
                  type='button'
                  onClick={() => isActive && handleSectionJump(key)}
                  disabled={!isActive}
                  className={cn(
                    'flex h-7 flex-wrap items-center justify-center rounded-full border text-sm font-semibold uppercase',
                    isActive
                      ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-100 hover:border-emerald-300/70 hover:bg-emerald-400/20 hover:text-emerald-50'
                      : 'cursor-not-allowed border-white/10 text-white/30',
                    index === 0 ? 'px-2' : 'aspect-square'
                  )}
                  aria-pressed={false}
                >
                  <span>{key}</span>
                </button>
              );
            })}
          </div>
          <div className='pt-2'>
            {groupedSections.length === 0 ? (
              <div className='flex h-48 items-center justify-center rounded-xl border border-white/10 bg-white/5 px-6 text-sm text-white/60'>
                {t('gamesProvider.noProvidersAvailable')}
              </div>
            ) : (
              <div className='space-y-6'>
                {groupedSections.map((section) => (
                  <section
                    key={`section-${section.key}`}
                    id={`providers-section-${section.key}`}
                    className='space-y-3'
                  >
                    <div className='flex items-center gap-3'>
                      <span className='flex aspect-square h-9 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-400/10 text-sm font-semibold text-emerald-100 uppercase'>
                        <span>{section.key}</span>
                      </span>
                      <span className='text-xs font-medium text-white/60'>
                        {section.providers.length}{' '}
                        {section.providers.length > 1
                          ? t('gamesProvider.providers')
                          : t('gamesProvider.provider')}
                      </span>
                    </div>
                    <div className='flex flex-wrap gap-2'>
                      {section.providers.map((provider, index) => (
                        <Link
                          key={`${section.key}-${provider.name}-${provider.id ?? index}`}
                          href={`/casino?provider=${encodeURIComponent(provider.name)}`}
                          className='group relative flex flex-col justify-between gap-1 overflow-hidden rounded-xl border border-white/10 bg-white p-2 text-left transition hover:border-emerald-300/70 hover:bg-emerald-400/10'
                        >
                          <div className='relative flex items-center justify-center overflow-hidden'>
                            <Image
                              src={provider.logoUrl || FALLBACK_LOGO}
                              alt={provider.name}
                              width={100}
                              height={64}
                              className='h-11 object-contain transition-transform duration-300 group-hover:scale-105'
                              priority={false}
                            />
                          </div>
                          <p className='text-center text-[10px] tracking-wide text-black/80'>
                            {provider.name}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            )}
          </div>
          <ScrollBar orientation='vertical' />
        </ScrollArea>
      </ResponsiveModalContent>
    </ResponsiveModal>
  );
}
