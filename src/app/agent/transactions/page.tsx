import { auth } from 'auth';
import { redirect } from 'next/navigation';
import TransactionHistory from './_components/transaction-history';

export const metadata = {
  title: 'Agent Transactions'
};

export default async function AgentTransactionsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  return (
    <div className=''>
      <TransactionHistory />
    </div>
  );
}
