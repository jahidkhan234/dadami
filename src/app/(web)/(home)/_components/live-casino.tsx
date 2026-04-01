import { auth } from 'auth';
import { Session } from 'next-auth';
import { getTranslations } from 'next-intl/server';
import { CiStreamOn } from 'react-icons/ci';

import { getLiveCasinoGames } from '@/lib/actions/cash-game.actions';
import CasinoGamesWidget from './widgets/casino-games-widget';

export default async function LiveCasino() {
  const session = await auth();
  const t = await getTranslations('BettingHomePage');
  const { games, total } = await getLiveCasinoGames();

  return (
    <section
      id='live-casino'
      title={t('homePage.liveCasino')}
      // className='sm:mt-1'
    >
      <CasinoGamesWidget
        icon={<CiStreamOn className='h-6 w-6 text-[#818f89]' />}
        games={games}
        title={t('homePage.liveCasino')}
        buttonText={t('gameComponents.buttonTexts.viewAll')}
        buttonHref='/casino?type=live'
        session={session as Session}
        gridRows='grid-rows-1'
        total={total}
      />
    </section>
  );
}
