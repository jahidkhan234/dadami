import { getVirtualGames } from '@/lib/actions/cash-game.actions';
import { auth } from 'auth';
import { Session } from 'next-auth';
import { getTranslations } from 'next-intl/server';
import { BsRobot } from 'react-icons/bs';
import CasinoGamesWidget from './widgets/casino-games-widget';

export default async function VirtualGames() {
  const session = await auth();
  const t = await getTranslations('BettingHomePage');
  const { games, total } = await getVirtualGames();

  return (
    <section
      id='virtual-games'
      title={t('homePage.virtualGames')}
      // className='sm:mt-1'
    >
      <CasinoGamesWidget
        icon={<BsRobot className='h-6 w-6 text-[#818f89]' />}
        games={games}
        title={t('homePage.virtualGames')}
        total={total}
        buttonText={t('gameComponents.buttonTexts.more')}
        buttonHref='/casino?type=virtual'
        session={session as Session}
        gridRows='grid-rows-1'
      />
    </section>
  );
}
