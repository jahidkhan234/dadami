import { auth } from 'auth';
import { Session } from 'next-auth';
import { getTranslations } from 'next-intl/server';
import { BiLogoSlackOld } from 'react-icons/bi';

import { getOtherGames } from '@/lib/actions/cash-game.actions';
import CasinoGamesWidget from './widgets/casino-games-widget';

export default async function OtherGames() {
  const session = await auth();
  const t = await getTranslations('BettingHomePage');
  const { games, total } = await getOtherGames();

  return (
    <section
      id='others'
      title={t('homePage.sicBoAndOthers')}
      // className='sm:mt-1'
    >
      <CasinoGamesWidget
        icon={<BiLogoSlackOld className='h-6 w-6 text-[#818f89]' />}
        games={games}
        title={t('homePage.sicBoAndOthers')}
        buttonText={t('gameComponents.buttonTexts.explore')}
        buttonHref='/casino?type=others'
        session={session as Session}
        total={total}
      />
    </section>
  );
}
