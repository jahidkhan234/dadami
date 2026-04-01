import { auth } from 'auth';
import { Session } from 'next-auth';
import { getTranslations } from 'next-intl/server';
import { GiDragonHead } from 'react-icons/gi';

import { getDragonTigerAndDiceGames } from '@/lib/actions/cash-game.actions';
import CasinoGamesWidget from './widgets/casino-games-widget';

export default async function DragonTigerAndDice() {
  const session = await auth();
  const t = await getTranslations('BettingHomePage');
  const { games, total } = await getDragonTigerAndDiceGames();

  return (
    <section
      id='dragon-tiger-and-dice'
      title={t('homePage.dragonTigerAndDice')}
      // className='sm:mt-1'
    >
      <CasinoGamesWidget
        icon={<GiDragonHead className='h-6 w-6 text-[#818f89]' />}
        games={games}
        title={t('homePage.dragonTigerAndDice')}
        subtitle={t('gameComponents.subtitles.dragonTigerAndDice')}
        buttonText={t('gameComponents.buttonTexts.explore')}
        buttonHref='/casino?type=dragon_tiger'
        session={session as Session}
        gridRows='grid-rows-1'
        total={total}
      />
    </section>
  );
}
