import { getSlotsGames } from '@/lib/actions/cash-game.actions';
import { auth } from 'auth';
import { Session } from 'next-auth';
import { getTranslations } from 'next-intl/server';
import { GiRollingDices } from 'react-icons/gi';
import CasinoGamesWidget from './widgets/casino-games-widget';

export default async function Slots() {
  const session = await auth();
  const t = await getTranslations('BettingHomePage');
  const { games, total } = await getSlotsGames();

  return (
    <section id='slots' title={t('homePage.slots')}>
      <CasinoGamesWidget
        total={total}
        session={session as Session}
        icon={<GiRollingDices className='h-6 w-6 text-[#818f89]' />}
        games={games}
        title={t('homePage.slots')}
        buttonText={t('gameComponents.buttonTexts.explore')}
        buttonHref='/casino?type=slots'
        gridRows='grid-rows-1'
      />
    </section>
  );
}
