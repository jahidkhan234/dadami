import { auth } from 'auth';
import { redirect } from 'next/navigation';
import { BetsHistoryWidget } from '../(home)/_components/widgets/bets-history-widget';
import Header from '../_components/header';

const MyBetsPage = async () => {
  const session = await auth();

  // if user is not logged in, redirect to login page
  if (!session?.user?.id) {
    redirect('/auth/login');
  }

  return (
    <section
      className={`relative bg-[#101d18] ${session?.user?.id && 'pb-16'}`}
    >
      <Header showNavigation={false} />
      <BetsHistoryWidget token={session?.user?.id} />
    </section>
  );
};

export default MyBetsPage;
