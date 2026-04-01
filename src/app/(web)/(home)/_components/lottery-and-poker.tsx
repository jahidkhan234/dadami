import { auth } from 'auth';
import { Session } from 'next-auth';
import { getTranslations } from 'next-intl/server';
import { GiPokerHand } from 'react-icons/gi';

import { getLotteryAndPokerGames } from '@/lib/actions/cash-game.actions';
import CasinoGamesWidget from './widgets/casino-games-widget';

export default async function LotteryAndPoker() {
  const session = await auth();
  const t = await getTranslations('BettingHomePage');
  const { games, total } = await getLotteryAndPokerGames();

  return (
    <section
      id='lottery-and-poker'
      title={t('homePage.lotteryAndPoker')}
      // className='sm:mt-1'
    >
      <CasinoGamesWidget
        icon={<GiPokerHand className='h-6 w-6 text-[#818f89]' />}
        games={games}
        title={t('homePage.lotteryAndPoker')}
        subtitle={t('gameComponents.subtitles.lotteryAndPoker')}
        buttonText={t('gameComponents.buttonTexts.explore')}
        buttonHref='/casino?type=lottery'
        session={session as Session}
        gridRows='grid-rows-1'
        total={total}
      />
    </section>
  );
}
