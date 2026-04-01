import { auth } from 'auth';
import { redirect } from 'next/navigation';
import CurrencyExchangeRate from './_components/currency-exchange-rate';
import TopUpForm from './_components/top-up-form';

export const metadata = {
  title: 'Agent Top-up'
};

export default async function AgentTopUpPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  if (user.role !== 'AGENT') {
    redirect('/');
  }

  return (
    <div className='space-y-1'>
      <CurrencyExchangeRate />
      <TopUpForm />
    </div>
  );
}
