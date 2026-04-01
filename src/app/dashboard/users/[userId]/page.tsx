import { TransactionHistoryTable } from '@/app/dashboard/users/_component/transaction-history-table';
import { UserProfileHeader } from '@/app/dashboard/users/_component/user-profile-header';
import {
  TransactionStatusBreakdown,
  TransactionTypeBreakdown,
  UserStatsCards
} from '@/app/dashboard/users/_component/user-stats-cards';
import { UserTurnoverSection } from '@/app/dashboard/users/_component/user-turnover-section';
import { EmptyMuted } from '@/components/empty';
import PageContainer from '@/components/layout/page-container';
import { getUserDetailsWithTransactions } from '@/lib/actions/user.actions';
import { UserAccountInfo } from '../_component/user-account-info';
import { UserWalletInfo } from '../_component/user-wallet-info';

interface UserDetailsPageProps {
  params: Promise<{
    userId: string;
  }>;
  searchParams: Promise<{
    page?: string;
    perPage?: string;
  }>;
}

const UserDetailsPage = async ({
  params,
  searchParams
}: UserDetailsPageProps) => {
  const { userId } = await params;
  const sp = await searchParams;

  const page = sp.page ? Number(sp.page) || 1 : 1;
  // Show more transactions per page so admin can see a fuller history
  const limit = sp.perPage ? Number(sp.perPage) || 50 : 50;

  const result = await getUserDetailsWithTransactions(userId, {
    page,
    limit
  });

  if (!result.success) {
    return <EmptyMuted title='User not found' description='User not found' />;
  }

  const {
    user,
    transactions,
    stats,
    typeBreakdown,
    statusBreakdown,
    transactionsMeta
  } = result as any;

  const safeStats = stats || { totalAmount: 0, totalTransactions: 0 };
  const safeTypeBreakdown = typeBreakdown || [];
  const safeStatusBreakdown = statusBreakdown || [];

  return (
    <PageContainer>
      <div className='w-full space-y-6'>
        <UserProfileHeader user={user} wallet={user?.wallet} />
        <UserStatsCards
          stats={safeStats}
          typeBreakdown={safeTypeBreakdown.map((item: any) => ({
            ...item,
            type: item.type?.toString()
          }))}
          statusBreakdown={safeStatusBreakdown.map((item: any) => ({
            ...item,
            status: item.status?.toString()
          }))}
          currency={user?.wallet?.currency?.toString() || 'BDT'}
        />

        {/* Breakdown Cards */}
        <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
          <TransactionTypeBreakdown
            typeBreakdown={safeTypeBreakdown.map((item: any) => ({
              ...item,
              type: item.type?.toString()
            }))}
            currency={user?.wallet?.currency?.toString() || 'BDT'}
          />
          <TransactionStatusBreakdown
            statusBreakdown={safeStatusBreakdown.map((item: any) => ({
              ...item,
              status: item.status?.toString()
            }))}
            currency={user?.wallet?.currency?.toString() || 'BDT'}
          />
        </div>

        {/* Transaction History */}
        {transactionsMeta && (
          <TransactionHistoryTable
            transactions={transactions as any}
            currency={user?.wallet?.currency?.toString() || 'BDT'}
            page={transactionsMeta.page}
            limit={transactionsMeta.limit}
            totalItems={transactionsMeta.total}
          />
        )}

        {/* User Turnover */}
        {user && <UserTurnoverSection userId={user.id} />}

        {/* Account & Wallet Info */}
        <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
          {/* Account Information */}
          <UserAccountInfo user={user as any} />

          {/* Wallet Information */}
          {user?.wallet && <UserWalletInfo wallet={user?.wallet} />}
        </div>
      </div>
    </PageContainer>
  );
};

export default UserDetailsPage;
