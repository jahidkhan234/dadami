import { getCrashGames } from '@/lib/actions/cash-game.actions';
import { auth } from 'auth';
import { Session } from 'next-auth';
import { getTranslations } from 'next-intl/server';
import { GiAirplane } from 'react-icons/gi';
import CasinoGamesWidget from './widgets/casino-games-widget';

export default async function Crash() {
  const session = await auth();
  const t = await getTranslations('BettingHomePage');
  const { games, total } = await getCrashGames();

  return (
    <section id='crash' title={t('homePage.crash')}>
      <CasinoGamesWidget
        icon={<GiAirplane className='h-7 w-8 text-[#818f89]' />}
        games={games}
        title={t('homePage.crash')}
        buttonText={t('gameComponents.buttonTexts.explore')}
        buttonHref='/casino?type=crash'
        session={session as Session}
        gridRows='grid-rows-1'
        total={total}
      />
    </section>
  );
}
