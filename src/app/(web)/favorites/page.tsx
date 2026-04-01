import { getFavoriteGameData, getRecentGameItems } from '@/lib/game-tracking';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import Header from '../_components/header';
import FavoriteGamesClient from './_components/favorite-games.client';

const Favorites = async () => {
  const session = await auth();

  if (!session?.user?.id) {
    redirect('/auth/login');
  }

  const userId = session.user.id;
  const favoriteData = await getFavoriteGameData(userId, 60);
  const recentGames = await getRecentGameItems(userId, 12);

  return (
    <section
      className={`min-h-screen bg-[#101d18] text-white ${session.user.id && 'pb-16'}`}
    >
      <Header showNavigation={false} />
      <div className='mx-auto w-full max-w-4xl px-4 pt-4 pb-16'>
        <div className='mb-6 space-y-1'>
          <p className='text-xs font-semibold text-emerald-300 uppercase'>
            My Casino
          </p>
          <h1 className='text-xl font-bold text-white'>Favorite Games</h1>
          <p className='text-sm text-white/60'>
            Launch your saved titles instantly or discover recent picks.
          </p>
        </div>

        <FavoriteGamesClient
          sessionUserId={userId}
          initialFavorites={favoriteData.games}
          initialFavoriteIds={favoriteData.ids}
          initialRecentGames={recentGames}
        />
      </div>
    </section>
  );
};

export default Favorites;
