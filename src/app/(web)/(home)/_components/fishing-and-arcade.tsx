import { auth } from 'auth';
import { Session } from 'next-auth';
import { getTranslations } from 'next-intl/server';
import { GiFishingHook } from 'react-icons/gi';

import { getFishingAndArcadeGames } from '@/lib/actions/cash-game.actions';
import CasinoGamesWidget from './widgets/casino-games-widget';

export default async function FishingAndArcade() {
  const session = await auth();
  const t = await getTranslations('BettingHomePage');
  const { games, total } = await getFishingAndArcadeGames();

  return (
    <section
      id='fishing-and-arcade'
      title={t('homePage.fishingAndArcade')}
      // className='sm:mt-1'
    >
      <CasinoGamesWidget
        icon={<GiFishingHook className='h-6 w-6 text-[#818f89]' />}
        games={games}
        title={t('homePage.fishingAndArcade')}
        subtitle={t('gameComponents.subtitles.fishingAndArcade')}
        buttonText={t('gameComponents.buttonTexts.explore')}
        buttonHref='/casino?type=fishing'
        session={session as Session}
        gridRows='grid-rows-1'
        total={total}
      />
    </section>
  );
}
