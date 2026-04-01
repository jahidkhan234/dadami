import { getBethevenExclusiveGames } from '@/lib/actions/cash-game.actions';
import { auth } from 'auth';
import { Session } from 'next-auth';
import { getTranslations } from 'next-intl/server';
import { FaCrown } from 'react-icons/fa6';
import CasinoGamesWidget from './widgets/casino-games-widget';

export default async function BethevenExclusive() {
  const session = await auth();
  const t = await getTranslations('BettingHomePage');
  const { games, total } = await getBethevenExclusiveGames();

  return (
    <section
      id='betheven-exclusive'
      title={t('homePage.bethevenExclusive')}
      // className='sm:mt-1'
    >
      <CasinoGamesWidget
        icon={<FaCrown className='h-6 w-6 text-[#818f89]' />}
        games={games}
        title={t('homePage.bethevenExclusive')}
        total={total}
        buttonText={t('gameComponents.buttonTexts.more')}
        buttonHref='/casino?type=exclusive'
        session={session as Session}
        gridRows='grid-rows-1'
      />
    </section>
  );
}
