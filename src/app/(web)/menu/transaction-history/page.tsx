import { getUserTransactionHistory } from '@/lib/actions/wallet-actions';
import { TransactionType } from '@prisma/client';
import { auth } from 'auth';
import Header from '../../_components/header';
import TransactionHistoryClient from './_components/transaction-history.client';

export default async function TransactionHistory() {
  const session = await auth();
  const historyResponse = await getUserTransactionHistory({
    limit: 30,
    restrictToTypes: [
      TransactionType.DEPOSIT,
      TransactionType.WITHDRAWAL,
      TransactionType.BONUS
    ],
    withinDays: 7
  });

  const transactions = historyResponse.success
    ? historyResponse.transactions
    : [];
  const initialError = historyResponse.success
    ? undefined
    : historyResponse.error;

  return (
    <section
      className={`min-h-screen bg-[#101d18] text-white ${session?.user?.id && 'pb-16'}`}
    >
      <Header showNavigation={false} />
      <div className='mx-auto w-full max-w-2xl px-4 pt-4 pb-16'>
        {/* <div className='mb-6 space-y-1'>
          <h1 className='text-2xl font-semibold'>Transaction history</h1>
          <p className='text-sm text-white/60'>
            Track your deposits, monitor statuses, and copy trx IDs instantly.
          </p>
        </div> */}
        <TransactionHistoryClient
          initialTransactions={transactions}
          initialError={initialError}
          defaultType={TransactionType.DEPOSIT}
        />
      </div>
    </section>
  );
}
