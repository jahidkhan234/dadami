import { auth } from 'auth';
import { Session } from 'next-auth';
import { getTranslations } from 'next-intl/server';
import { GiPerspectiveDiceSixFacesRandom } from 'react-icons/gi';

import { getRouletteGames } from '@/lib/actions/cash-game.actions';
import CasinoGamesWidget from './widgets/casino-games-widget';

export default async function Roulette() {
  const session = await auth();
  const t = await getTranslations('BettingHomePage');
  const { games, total } = await getRouletteGames();

  return (
    <section id='roulette' title={t('homePage.roulette')}>
      <CasinoGamesWidget
        icon={
          <GiPerspectiveDiceSixFacesRandom className='h-6 w-6 text-[#818f89]' />
        }
        games={games}
        title={t('homePage.roulette')}
        subtitle={t('gameComponents.subtitles.roulette')}
        buttonText={t('gameComponents.buttonTexts.explore')}
        buttonHref='/casino?type=roulette'
        session={session as Session}
        gridRows='grid-rows-1'
        total={total}
      />
    </section>
  );
}
