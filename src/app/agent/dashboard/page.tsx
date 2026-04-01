import { getMyProfile } from '@/lib/actions/user.actions';
import { Separator } from '@radix-ui/react-dropdown-menu';
import { Suspense } from 'react';
import { GiCoinsPile } from 'react-icons/gi';
import { PiHandCoinsFill } from 'react-icons/pi';
import BalanceCards from './_components/balance-cards';
import {
  QuickActionsSkeleton,
  WelcomeHeaderSkeleton
} from './_components/dashboard-skeleton';
import QuickActions from './_components/quick-actions';
import WelcomeHeader from './_components/welcome-header';

const AgentDashboardPage = async () => {
  const { user } = await getMyProfile();

  return (
    <div className='space-y-6'>
      <div className='flex flex-1 flex-col gap-4 md:flex-row'>
        <Suspense fallback={<WelcomeHeaderSkeleton />}>
          <WelcomeHeader />
        </Suspense>

        <Suspense
          fallback={
            <div className='grid w-full grid-cols-3 gap-2'>
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className='animate-pulse rounded-xl border-gray-200 bg-gray-50 p-2 shadow-sm'
                >
                  <div className='flex flex-row items-center gap-2'>
                    <div className='h-8 w-8 rounded-full bg-gray-200 p-2'></div>
                    <div className='h-4 w-8 rounded bg-gray-200'></div>
                  </div>
                  <div className='mt-2'>
                    <div className='h-6 w-20 rounded bg-gray-200'></div>
                    <div className='mt-1.5 h-3 w-16 rounded bg-gray-200'></div>
                  </div>
                </div>
              ))}
            </div>
          }
        >
          <BalanceCards agentId={user?.id} />
        </Suspense>
      </div>
      <Separator />
      <Suspense fallback={<QuickActionsSkeleton />}>
        <QuickActions />
      </Suspense>
      <Separator />
      <div className='grid grid-cols-1 gap-2'>
        {/* Deposit Commission Card */}
        <section className='flex flex-col rounded-xl border border-blue-100 bg-blue-50 px-6 py-5 shadow-sm'>
          <header className='mb-3 flex items-center gap-3'>
            <div className='flex h-10 w-10 items-center justify-center rounded-full bg-blue-200 text-blue-700'>
              {/* Deposit icon */}
              <PiHandCoinsFill className='size-6 text-blue-700' />
            </div>
            <div>
              <h3 className='text-base font-semibold text-blue-900'>
                Deposit Commission
              </h3>
              <span className='text-xs text-blue-700'>
                Earned on customer deposits
              </span>
            </div>
          </header>
          <div className='flex flex-1 items-center justify-between'>
            <span className='text-3xl font-bold text-blue-900'>
              {(user?.agentProfile?.depositBps || 0) / 100}%
            </span>
          </div>
        </section>

        {/* Withdrawal Commission Card */}
        <section className='flex flex-col rounded-xl border border-red-100 bg-red-50 px-6 py-5 shadow-sm'>
          <header className='mb-3 flex items-center gap-3'>
            <div className='flex h-10 w-10 items-center justify-center rounded-full bg-red-200 text-red-700'>
              {/* Withdrawal icon */}
              <GiCoinsPile className='size-6 text-red-700' />
            </div>
            <div>
              <h3 className='text-base font-semibold text-red-900'>
                Withdrawal Commission
              </h3>
              <span className='text-xs text-red-700'>
                Earned on customer withdrawals
              </span>
            </div>
          </header>
          <div className='flex flex-1 items-center justify-between'>
            <span className='text-3xl font-bold text-red-900'>
              {(user?.agentProfile?.withdrawalBps || 0) / 100}%
            </span>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AgentDashboardPage;
