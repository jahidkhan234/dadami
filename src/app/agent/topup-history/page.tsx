import { getAgentTopUpHistory } from '@/lib/actions/agent.actions';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { TopUpListing } from './_components/topup-listing';
import { TopUpStatCards } from './_components/topup-stat-cards';

async function StatCardsSection() {
  const { topUps } = await getAgentTopUpHistory();

  const totalRequests = topUps?.length || 0;
  const pendingCount =
    topUps?.filter((t) => t.status === 'PENDING').length || 0;
  const approvedCount =
    topUps?.filter((t) => t.status === 'APPROVED').length || 0;
  const rejectedCount =
    topUps?.filter((t) => t.status === 'REJECTED').length || 0;

  const totalAmount =
    topUps?.reduce((total, topUp) => {
      if (topUp.status === 'APPROVED') {
        return total + Number(topUp.amount);
      }
      return total;
    }, 0) || 0;

  return (
    <TopUpStatCards
      totalRequests={totalRequests}
      pendingCount={pendingCount}
      approvedCount={approvedCount}
      rejectedCount={rejectedCount}
      totalAmount={totalAmount}
      currency='USD'
    />
  );
}

async function TopUpListSection() {
  const { topUps } = await getAgentTopUpHistory();
  return <TopUpListing topUps={topUps || []} />;
}

export const metadata = {
  title: 'Agent Top-up History'
};

export default async function AgentTopUpHistoryPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  if (user.role !== 'AGENT') {
    redirect('/dashboard');
  }

  return (
    <main className='bg-background min-h-screen'>
      {/* Header */}
      <div className='bg-background border-border sticky top-0 z-40 border-b px-3 py-2'>
        <h1 className='text-foreground text-xl font-bold'>Top-up History</h1>
        <p className='text-muted-foreground mt-0.5 text-xs'>
          View all your top-up requests and their current status
        </p>
      </div>

      {/* Stat Cards Section with Suspense */}
      <Suspense
        fallback={
          <div className='my-2 grid grid-cols-2 gap-1'>
            <div className='h-20 animate-pulse rounded-lg border bg-gray-100 p-2'></div>
            <div className='h-20 animate-pulse rounded-lg border bg-gray-100 p-2'></div>
            <div className='h-20 animate-pulse rounded-lg border bg-gray-100 p-2'></div>
            <div className='h-20 animate-pulse rounded-lg border bg-gray-100 p-2'></div>
          </div>
        }
      >
        <StatCardsSection />
      </Suspense>

      {/* Top-up List Section with Suspense */}
      <Suspense
        fallback={
          <div className='space-y-3 p-3'>
            <div className='h-20 animate-pulse rounded-lg border bg-gray-100 p-4'></div>
            <div className='h-20 animate-pulse rounded-lg border bg-gray-100 p-4'></div>
          </div>
        }
      >
        <TopUpListSection />
      </Suspense>
    </main>
  );
}
