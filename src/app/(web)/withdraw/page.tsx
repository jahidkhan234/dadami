import { getTurnoverSummaryByUserId } from '@/lib/turnover';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import Header from '../_components/header';
import WithdrawForm from './_components/withdraw-form';

const WithdrawPage = async () => {
  const session = await auth();

  if (!session?.user) {
    redirect('/auth/login');
  }

  const turnoverSummary = await getTurnoverSummaryByUserId(session.user.id);

  return (
    <section className={` ${session.user.id && 'pb-16'}`}>
      <Header showNavigation={false} />
      <WithdrawForm turnoverSummary={turnoverSummary} />
    </section>
  );
};

export default WithdrawPage;
