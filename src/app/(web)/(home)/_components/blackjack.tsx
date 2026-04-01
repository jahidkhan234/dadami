import { auth } from 'auth';

import { getBlackjackGames } from '@/lib/actions/cash-game.actions';
import { Session } from 'next-auth';
import { getTranslations } from 'next-intl/server';
import { GiSpades } from 'react-icons/gi';
import CasinoGamesWidget from './widgets/casino-games-widget';

export default async function Blackjack() {
  const session = await auth();
  const t = await getTranslations('BettingHomePage');
  const { games, total } = await getBlackjackGames();

  return (
    <section id='blackjack' title={t('homePage.blackjack')}>
      <CasinoGamesWidget
        icon={<GiSpades className='h-6 w-6 text-[#818f89]' />}
        games={games}
        title={t('homePage.blackjack')}
        subtitle={t('gameComponents.subtitles.blackjack')}
        buttonText={t('gameComponents.buttonTexts.goToBlackjack')}
        buttonHref='/casino?type=blackjack'
        session={session as Session}
        total={total}
        gridRows='grid-rows-1'
      />
    </section>
  );
}
