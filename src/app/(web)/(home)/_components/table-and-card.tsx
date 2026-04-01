import { getTableAndCardGames } from '@/lib/actions/cash-game.actions';
import { auth } from 'auth';
import { Session } from 'next-auth';
import { getTranslations } from 'next-intl/server';
import { GiCardKingDiamonds } from 'react-icons/gi';
import CasinoGamesWidget from './widgets/casino-games-widget';

export default async function TableAndCard() {
  const session = await auth();
  const t = await getTranslations('BettingHomePage');
  const { games, total } = await getTableAndCardGames();

  return (
    <section
      id='table-and-card'
      title={t('homePage.tableAndCard')}
      // className='sm:mt-1'
    >
      <CasinoGamesWidget
        icon={<GiCardKingDiamonds className='h-6 w-6 text-[#818f89]' />}
        games={games}
        title={t('homePage.tableAndCard')}
        buttonText={t('gameComponents.buttonTexts.explore')}
        buttonHref='/casino?type=table'
        session={session as Session}
        gridRows='grid-rows-1'
        total={total}
      />
    </section>
  );
}
