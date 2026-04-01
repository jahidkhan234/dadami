import { Suspense } from 'react';
import CasinoSearch from '../_components/casino-search';
import Header from '../_components/header';
import ScrollTabNavigation from '../_components/scroll-tab-navigation';

import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  generateMetadata as generateSEOMetadata,
  generateStructuredData
} from '@/lib/utils/seo';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { getLocale, getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import BethevenExclusive from './_components/betheven-exclusive ';
import Blackjack from './_components/blackjack';
import Crash from './_components/crash';
import DragonTigerAndDice from './_components/dragon-tiger-and-dice';
import FallbackButton from './_components/fallback-button';
import FishingAndArcade from './_components/fishing-and-arcade';
import GamesProvider from './_components/games-provider';
import LiveCasino from './_components/live-casino';
import LotteryAndPoker from './_components/lottery-and-poker';
import OtherGames from './_components/other-games';
import PopularGames from './_components/popular-games';
import Roulette from './_components/roulette';
import Slots from './_components/slots';
import TableAndCard from './_components/table-and-card';
import VirtualGames from './_components/virtual-game';
import LiveEventsWidget from './_components/widgets/live-events-widget';
import { TopEventsWidget } from './_components/widgets/top-events-widget';

export async function generateMetadata() {
  // const t = await getTranslations('BettingHomePage');
  return generateSEOMetadata({
    title: 'BetHeven - Premier Online Betting & Casino Platform',
    description:
      'Experience the best online betting and casino games at BetHeven. Sports betting, live casino, slots, blackjack, roulette, and more. Secure, licensed, and trusted platform.',
    keywords: [
      'online betting',
      'casino games',
      'sports betting',
      'live casino',
      'slots',
      'blackjack',
      'roulette',
      'online gambling',
      'betting platform',
      'casino platform',
      'live betting',
      'sportsbook'
    ],
    url: '/',
    type: 'website'
  });
}

export default async function BettingHomePage() {
  const session = await auth();
  const role = session?.user?.role as UserRole | undefined;

  // USER ছাড়া অন্য role login থাকলে "/" (public home) এ থাকতে পারবে না
  if (session?.user && role && role !== UserRole.USER) {
    const ROLE_HOME: Record<UserRole, string> = {
      USER: '/',
      AGENT: '/agent/dashboard',
      MARKETER: '/affiliate/dashboard',
      ACCOUNTANT: '/finance/dashboard',
      CALL_SUPPORT: '/support/dashboard',
      ADMIN: '/dashboard',
      SUPER_ADMIN: '/dashboard'
    };
    redirect(ROLE_HOME[role] ?? '/');
  }

  const t = await getTranslations('BettingHomePage');
  const language = await getLocale();
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.betheven.com';

  const structuredData = generateStructuredData('WebSite', {
    url: baseUrl
  });

  return (
    <>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className='bg-[#101D18] text-gray-200'>
        <Header />
        {/* <Search /> */}
        <div className='bg-linear-to-t from-[#101d18] via-[#114337]/50 to-[#114337]/98 px-4 py-0.5'>
          <CasinoSearch userId={session?.user?.id} />
        </div>

        <ScrollTabNavigation />
        <main className='relative container mx-auto space-y-2 px-0 pb-4'>
          <LiveEventsWidget language={language} />
          <TopEventsWidget language={language} />

          {/* Casinos START */}
          <Suspense fallback={<Fallback title='Betheven Exclusive' />}>
            <BethevenExclusive />
          </Suspense>
          <Suspense fallback={<Fallback title={t('homePage.popularGames')} />}>
            <PopularGames />
          </Suspense>
          <Suspense fallback={<Fallback title={t('homePage.liveCasino')} />}>
            <LiveCasino />
          </Suspense>
          <Suspense
            fallback={
              <div className='flex flex-wrap gap-2 space-y-2 overflow-hidden'>
                <Skeleton className='h-10 w-16' />
                <Skeleton className='h-10 w-16' />
                <Skeleton className='h-10 w-16' />
              </div>
            }
          >
            <GamesProvider />
          </Suspense>
          <Suspense fallback={<Fallback title={t('homePage.slots')} />}>
            <Slots />
          </Suspense>
          <Suspense fallback={<Fallback title='Virtual Games' />}>
            <VirtualGames />
          </Suspense>
          <Suspense fallback={<Fallback title={t('homePage.crash')} />}>
            <Crash />
          </Suspense>
          <Suspense fallback={<Fallback title={t('homePage.tableAndCard')} />}>
            <TableAndCard />
          </Suspense>
          {/* Blackjack */}
          <Suspense fallback={<Fallback title={t('homePage.blackjack')} />}>
            <Blackjack />
          </Suspense>
          {/* Roulette */}
          <Suspense fallback={<Fallback title={t('homePage.roulette')} />}>
            <Roulette />
          </Suspense>
          {/* Fishing & Arcade */}
          <Suspense
            fallback={<Fallback title={t('homePage.fishingAndArcade')} />}
          >
            <FishingAndArcade />
          </Suspense>
          {/* Lottery & Poker */}
          <Suspense
            fallback={<Fallback title={t('homePage.lotteryAndPoker')} />}
          >
            <LotteryAndPoker />
          </Suspense>
          {/* Dragon Tiger & Dice */}
          <Suspense
            fallback={<Fallback title={t('homePage.dragonTigerAndDice')} />}
          >
            <DragonTigerAndDice />
          </Suspense>
          {/* Sic Bo & Others */}
          <Suspense
            fallback={<Fallback title={t('homePage.sicBoAndOthers')} />}
          >
            <OtherGames />
          </Suspense>
          {/* Casinos END */}
        </main>
      </div>
    </>
  );
}

export function Fallback({ title }: { title: string }) {
  return <FallbackClient title={title} />;
}

function FallbackClient({ title }: { title: string }) {
  return (
    <div
      id='top-events'
      className='h-[336px] w-full rounded-2xl bg-[#01100b] p-4 max-md:h-[308px] sm:p-6'
    >
      <div className='h-full rounded-sm bg-[#111E19] p-2'>
        {/* Header */}
        <div className='mb-2 flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <Skeleton className='size-6' />
            <span className='text-sm font-semibold text-white'>{title}</span>
          </div>
          <div>
            <FallbackButton />
          </div>
        </div>

        {/* Sports icons */}
        <div className='flex flex-wrap gap-3'>
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton
              key={i}
              className={`rounded-full border ${i === 0 ? 'h-9 w-20' : 'size-9'} bg-gray-700`}
            />
          ))}
        </div>

        {/* Cards */}
        <div className='scrollbar-none mt-3.5 flex gap-4 overflow-x-auto scroll-smooth'>
          {Array.from({ length: 3 }).map((_, i) => (
            <Card
              key={i}
              className='min-w-[240px] rounded-sm border border-gray-700 bg-gray-700 py-4'
            >
              <CardContent className='flex flex-col gap-3 p-4'>
                <Skeleton className='h-4 w-40' />
                <Skeleton className='h-4 w-28' />
                <Skeleton className='h-4 w-20' />
                <div className='flex items-center gap-2'>
                  <Skeleton className='h-4 w-16' />
                  <Skeleton className='h-4 w-20' />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
