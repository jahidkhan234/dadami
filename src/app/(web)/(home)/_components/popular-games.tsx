import { getPopularGames } from '@/lib/actions/cash-game.actions';
import { auth } from 'auth';
import { Session } from 'next-auth';
import { getTranslations } from 'next-intl/server';
import { PiShootingStarFill } from 'react-icons/pi';
import CasinoGamesWidget from './widgets/casino-games-widget';

export default async function PopularGames() {
  const session = await auth();
  const t = await getTranslations('BettingHomePage');
  const { games, total } = await getPopularGames();

  return (
    <section
      id='popular-games'
      title={t('homePage.popularGames')}
      // className='sm:mt-1'
    >
      <CasinoGamesWidget
        icon={<PiShootingStarFill className='h-6 w-6 text-[#818f89]' />}
        games={games}
        title={t('homePage.popularGames')}
        total={total}
        buttonText={t('gameComponents.buttonTexts.more')}
        buttonHref='/casino?type=popular'
        session={session as Session}
      />
    </section>
  );
}
