import { getPendingWithdrawals } from '@/lib/actions/agent.actions';
import { Suspense } from 'react';
import AgentWithdrawalListing from './_components/agent-withdrawal-listing';
import {
  WithdrawalListSkeleton,
  WithdrawalStatCardsSkeleton
} from './_components/withdrawal-skeleton';
import { WithdrawalStatCards } from './_components/withdrawal-stat-cards';

export const dynamic = 'force-dynamic';

async function StatCardsSection() {
  const { withdrawals } = await getPendingWithdrawals();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let todayAssigned = 0;
  let todayAssignedAmount = 0;
  let todayCompleted = 0;
  let todayCompletedAmount = 0;
  let pendingCount = 0;
  let pendingAmount = 0;

  withdrawals.forEach((withdrawal: any) => {
    // Safely parse assignedAt and normalize to local date (midnight)
    const assignedAtRaw = withdrawal?.updatedAt;
    const assignedDate = assignedAtRaw ? new Date(assignedAtRaw) : null;
    if (assignedDate) {
      assignedDate.setHours(0, 0, 0, 0);
    }

    const amount = Number(withdrawal?.amount) || 0;

    if (assignedDate && assignedDate.getTime() === today.getTime()) {
      if (withdrawal.status === 'ASSIGNED') {
        todayAssigned++;
        todayAssignedAmount += amount;
      } else if (withdrawal.status === 'COMPLETED') {
        todayCompleted++;
        todayCompletedAmount += amount;
      }
    }

    if (withdrawal.status === 'ASSIGNED') {
      pendingCount++;
      pendingAmount += amount;
    }
  });

  console.log('Calculated Stats:', {
    todayAssigned,
    todayAssignedAmount,
    todayCompleted,
    todayCompletedAmount,
    pendingCount,
    pendingAmount
  });

  return (
    <WithdrawalStatCards
      todayAssigned={todayAssigned}
      todayAssignedAmount={todayAssignedAmount}
      todayCompleted={todayCompleted}
      todayCompletedAmount={todayCompletedAmount}
      pendingCount={pendingCount}
      pendingAmount={pendingAmount}
      currency='BDT'
    />
  );
}

async function WithdrawalListSection() {
  const result = await getPendingWithdrawals();
  const transformedWithdrawals = result.withdrawals.filter(
    (withdrawal: any) => withdrawal.status !== 'COMPLETED'
  );
  return <AgentWithdrawalListing withdrawals={transformedWithdrawals} />;
}

export default function WithdrawalsPage() {
  return (
    <main className='bg-background min-h-screen'>
      {/* Header */}
      <div className='bg-background border-border sticky top-0 z-40 border-b px-3 py-2'>
        <h1 className='text-foreground text-xl font-bold'>Withdrawals</h1>
        <p className='text-muted-foreground mt-0.5 text-xs'>
          Manage and process withdrawal requests
        </p>
      </div>

      {/* Stat Cards Section with Suspense */}
      <Suspense fallback={<WithdrawalStatCardsSkeleton />}>
        <StatCardsSection />
      </Suspense>

      {/* Withdrawal List Section with Suspense */}
      <Suspense fallback={<WithdrawalListSkeleton />}>
        <WithdrawalListSection />
      </Suspense>
    </main>
  );
}
