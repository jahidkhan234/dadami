import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { Separator } from '@/components/ui/separator';
import { DataTableSkeleton } from '@/components/ui/table/data-table-skeleton';
import DepositAnalytics from '@/features/financial/deposit/components/deposit-analytics';
import DepositListingPage from '@/features/financial/deposit/components/deposit-listing';
import {
  getDepositAgentSummary,
  getDeposits
} from '@/lib/actions/deposit.actions';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { IconArrowDown, IconArrowUp } from '@tabler/icons-react';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

export const metadata = {
  title: 'Dashboard: Deposit Management'
};

function getTodayRangeInDhaka(now = new Date()) {
  // Dhaka is UTC+6 (no DST). We compute Dhaka calendar date via Intl, then convert Dhaka midnight to UTC.
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(now);

  const year = Number(parts.find((p) => p.type === 'year')?.value);
  const month = Number(parts.find((p) => p.type === 'month')?.value);
  const day = Number(parts.find((p) => p.type === 'day')?.value);

  // Dhaka midnight -> UTC time is midnight - 6 hours
  const startUtcMs =
    Date.UTC(year, month - 1, day, 0, 0, 0) - 6 * 60 * 60 * 1000;
  const endUtcMs = startUtcMs + 24 * 60 * 60 * 1000 - 1;

  return {
    dateLabel: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} (BD)`,
    dateFrom: new Date(startUtcMs),
    dateTo: new Date(endUtcMs)
  };
}

export default async function DepositsPage({
  searchParams
}: {
  // Next.js may pass this as a Promise in newer versions (sync dynamic APIs)
  searchParams?:
    | Record<string, string | string[] | undefined>
    | Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolvedSearchParams = await Promise.resolve(searchParams ?? {});
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  // Only allow ADMIN and SUPER_ADMIN to access deposit management
  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  // Get users for bulk operations

  const { statusBreakdown } = await getDeposits({
    limit: 1000
  });

  const agentSummary = await getDepositAgentSummary();

  const successAmount =
    statusBreakdown.find((s) => s.status === 'SUCCESS')?.amount || 0;

  const {
    dateFrom: todayFrom,
    dateTo: todayTo,
    dateLabel
  } = getTodayRangeInDhaka();

  const [todaySuccess, todayNonSuccess] = await Promise.all([
    getDeposits({
      limit: 1,
      dateFrom: todayFrom,
      dateTo: todayTo,
      status: ['SUCCESS']
    }),
    getDeposits({
      limit: 1,
      dateFrom: todayFrom,
      dateTo: todayTo,
      status: ['PENDING', 'FAILED', 'CANCELLED', 'REVERSED']
    })
  ]);

  const todaySuccessAmount = todaySuccess.stats.totalAmount || 0;
  const todayNonSuccessAmount = todayNonSuccess.stats.totalAmount || 0;

  return (
    <PageContainer>
      <div className='flex h-[150vh] flex-1 flex-col space-y-4'>
        <div className='flex items-start justify-between'>
          <Heading
            title='Deposit Management'
            description='View and manage user deposits with advanced analytics'
          />
          {/* <div className='flex gap-2'>
            <BulkDepositForm users={users as unknown as User[]} />
          </div> */}

          {/* today total deposits successful, pending + failed + cancelled + reversed */}
          <div className='flex flex-col items-end gap-1'>
            <div className='text-muted-foreground text-xs'>{dateLabel}</div>
            <div className='flex flex-wrap items-center justify-end gap-2'>
              <div className='rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm font-semibold text-green-700 dark:border-green-800 dark:bg-green-950 dark:text-green-300'>
                Today's Total Deposits: ৳{todaySuccessAmount.toLocaleString()}
              </div>
              <div className='rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300'>
                Today's Total Non-Success Deposits: ৳
                {todayNonSuccessAmount.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
        <Separator />
        {/* Redesigned Stats Cards */}
        <div className='grid gap-4 md:grid-cols-4'>
          {/* Success Card */}
          <div className='group relative rounded-xl border border-green-200 bg-linear-to-br from-green-50 to-green-100 p-6 shadow transition-transform dark:border-green-800 dark:from-green-900 dark:to-green-950'>
            <div className='flex flex-col gap-1'>
              <div className='flex items-center gap-2'>
                <span className='rounded-full bg-green-200/60 p-2 dark:bg-green-900'>
                  <IconArrowUp className='size-5 text-green-600 dark:text-green-300' />
                </span>
                <h3 className='text-lg font-semibold text-green-700 dark:text-green-300'>
                  Successful Deposits
                </h3>
              </div>
              <div className='mt-4 text-3xl font-bold text-green-800 dark:text-green-200'>
                ৳
                {successAmount.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}
              </div>
              <div className='mt-1 flex items-center gap-1'>
                <span className='text-xs text-green-700 dark:text-green-300'>
                  {statusBreakdown.find((s) => s.status === 'SUCCESS')?.count ||
                    0}
                </span>
                <span className='text-muted-foreground text-xs'>
                  transactions
                </span>
              </div>
            </div>
            <div className='pointer-events-none absolute right-2 bottom-2 opacity-10 transition-opacity group-hover:opacity-30'>
              <IconArrowUp className='size-12 text-green-700' />
            </div>
          </div>

          {/* Pending Card */}
          <div className='group relative rounded-xl border border-yellow-200 bg-linear-to-br from-yellow-50 to-yellow-100 p-6 shadow transition-transform dark:border-yellow-800 dark:from-yellow-900 dark:to-yellow-950'>
            <div className='flex flex-col gap-1'>
              <div className='flex items-center gap-2'>
                <span className='rounded-full bg-yellow-200/60 p-2 dark:bg-yellow-900'>
                  <IconArrowDown className='size-5 text-yellow-600 dark:text-yellow-300' />
                </span>
                <h3 className='text-lg font-semibold text-yellow-700 dark:text-yellow-200'>
                  Pending Deposits
                </h3>
              </div>
              <div className='mt-4 text-3xl font-bold text-yellow-800 dark:text-yellow-100'>
                ৳
                {(
                  statusBreakdown.find((s) => s.status === 'PENDING')?.amount ||
                  0
                ).toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}
              </div>
              <div className='mt-1 flex items-center gap-1'>
                <span className='text-xs text-yellow-700 dark:text-yellow-300'>
                  {statusBreakdown.find((s) => s.status === 'PENDING')?.count ||
                    0}
                </span>
                <span className='text-muted-foreground text-xs'>
                  transactions
                </span>
              </div>
            </div>
            <div className='pointer-events-none absolute right-2 bottom-2 opacity-10 transition-opacity group-hover:opacity-30'>
              <IconArrowDown className='size-12 text-yellow-700' />
            </div>
          </div>

          {/* Failed Card */}
          <div className='group relative rounded-xl border border-red-200 bg-linear-to-br from-red-50 to-red-100 p-6 shadow transition-transform dark:border-red-800 dark:from-red-900 dark:to-red-950'>
            <div className='flex flex-col gap-1'>
              <div className='flex items-center gap-2'>
                <span className='rounded-full bg-red-200/60 p-2 dark:bg-red-900'>
                  <IconArrowDown className='size-5 text-red-600 dark:text-red-300' />
                </span>
                <h3 className='text-lg font-semibold text-red-700 dark:text-red-300'>
                  Failed Deposits
                </h3>
              </div>
              <div className='mt-4 text-3xl font-bold text-red-800 dark:text-red-200'>
                ৳
                {(
                  statusBreakdown.find((s) => s.status === 'FAILED')?.amount ||
                  0
                ).toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}
              </div>
              <div className='mt-1 flex items-center gap-1'>
                <span className='text-xs text-red-700 dark:text-red-300'>
                  {statusBreakdown.find((s) => s.status === 'FAILED')?.count ||
                    0}
                </span>
                <span className='text-muted-foreground text-xs'>
                  transactions
                </span>
              </div>
            </div>
            <div className='pointer-events-none absolute right-2 bottom-2 opacity-10 transition-opacity group-hover:opacity-30'>
              <IconArrowDown className='size-12 text-red-700' />
            </div>
          </div>

          {/* Other (Cancelled + Reversed) */}
          <div className='group relative rounded-xl border border-gray-200 bg-linear-to-br from-gray-50 to-gray-100 p-6 shadow transition-transform dark:border-gray-800 dark:from-gray-900 dark:to-gray-950'>
            <div className='flex flex-col gap-1'>
              <div className='flex items-center gap-2'>
                <span className='rounded-full bg-gray-200/60 p-2 dark:bg-gray-900'>
                  <IconArrowDown className='size-5 text-gray-600 dark:text-gray-400' />
                </span>
                <h3 className='text-lg font-semibold text-gray-700 dark:text-gray-300'>
                  Cancelled &amp; Reversed
                </h3>
              </div>
              <div className='mt-4 text-3xl font-bold text-gray-800 dark:text-gray-200'>
                ৳
                {(
                  (statusBreakdown.find((s) => s.status === 'CANCELLED')
                    ?.amount || 0) +
                  (statusBreakdown.find((s) => s.status === 'REVERSED')
                    ?.amount || 0)
                ).toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}
              </div>
              <div className='mt-1 flex items-center gap-1'>
                <span className='text-xs text-gray-600 dark:text-gray-400'>
                  {(statusBreakdown.find((s) => s.status === 'CANCELLED')
                    ?.count || 0) +
                    (statusBreakdown.find((s) => s.status === 'REVERSED')
                      ?.count || 0)}
                </span>
                <span className='text-muted-foreground text-xs'>
                  transactions
                </span>
              </div>
            </div>
            <div className='pointer-events-none absolute right-2 bottom-2 opacity-10 transition-opacity group-hover:opacity-30'>
              <IconArrowDown className='size-12 text-gray-600' />
            </div>
          </div>
        </div>

        {/* Agent summary */}

        {/* 30 day graphs */}
        <div className='bg-card grid grid-cols-2 gap-4 rounded-lg'>
          {agentSummary?.success && (
            <div className='bg-card rounded-lg border p-4'>
              <div className='mb-4 flex items-center justify-between'>
                <h3 className='text-lg font-medium'>Agent Deposits Summary</h3>
                <div className='text-muted-foreground text-sm'>
                  Total agents: {agentSummary.totalAgents}
                </div>
              </div>
              <div className='overflow-x-auto'>
                <table className='w-full text-sm'>
                  <thead>
                    <tr className='border-b'>
                      <th className='py-2 text-left'>Agent</th>
                      <th className='py-2 text-right'>Success</th>
                      <th className='py-2 text-right'>Failed Amount</th>
                      <th className='py-2 text-right'>Success</th>
                      <th className='py-2 text-right'>Failed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {agentSummary?.rows?.map((row: any) => (
                      <tr key={row.agentId} className='border-b'>
                        <td className='py-2'>
                          <div className='flex flex-col'>
                            <span className='font-medium'>
                              {row.agentUser?.name || 'Unknown'}
                            </span>
                            <span className='text-muted-foreground text-xs'>
                              @{row.agentUser?.username || 'n/a'}{' '}
                              {row.agentUser?.email
                                ? `• ${row.agentUser.email}`
                                : ''}
                            </span>
                          </div>
                        </td>
                        <td className='py-2 text-right'>
                          ৳{row.successAmount.toLocaleString()}
                        </td>
                        <td className='py-2 text-right'>
                          ৳{(row.failedAmount ?? 0).toLocaleString()}
                        </td>
                        <td className='py-2 text-right'>{row.successCount}</td>
                        <td className='py-2 text-right'>
                          {row.failedCount ?? 0}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <DepositAnalytics />
        </div>

        {/* Deposit Listing */}

        <Suspense
          fallback={
            <DataTableSkeleton columnCount={8} rowCount={10} filterCount={5} />
          }
        >
          <DepositListingPage searchParams={resolvedSearchParams as any} />
        </Suspense>
      </div>
    </PageContainer>
  );
}
