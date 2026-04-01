import { getUserBetHistory } from '@/lib/actions/bet-history.actions';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import Header from '../../_components/header';
import BetHistoryClient from './_components/bet-history-client';

const BetHistoryPage = async () => {
  const session = await auth();

  if (!session?.user) {
    redirect('/auth/login');
  }

  const historyResponse = await getUserBetHistory({ limit: 50 });

  const bets = historyResponse.success ? historyResponse.bets : [];
  const initialError = historyResponse.success
    ? undefined
    : historyResponse.error;

  return (
    <section
      className={`min-h-screen bg-[#101d18] text-white ${session.user.id && 'pb-16'}`}
    >
      <Header showNavigation={false} />
      <div className='mx-auto w-full max-w-2xl space-y-6 px-4 pt-4 pb-16'>
        <BetHistoryClient initialBets={bets} initialError={initialError} />
      </div>
    </section>
  );
};

export default BetHistoryPage;
