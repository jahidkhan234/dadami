import PageContainer from '@/components/layout/page-container';
import { getAgentById } from '@/lib/actions/agent.actions';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import { AgentStatistics } from './_components/agent-statistics';
import { AgentTransactionsTable } from './_components/agent-transactions-table';
import { TopUpTransactionsTable } from './_components/topup-transactions-table';
import { WalletBalanceManager } from './_components/wallet-balance-manager';

export const metadata = {
  title: 'Agent Wallet Management'
};

export default async function AgentWalletPage({
  params
}: {
  params: Promise<{ agentId: string }>;
}) {
  const { agentId } = await params;
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  // Only allow ADMIN and SUPER_ADMIN to access agent wallet management
  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  const result = await getAgentById(agentId);

  if (!result.success || !result.agent) {
    redirect('/dashboard/agents');
  }

  const agent = result.agent;
  const currentBalance = {
    principal: agent.agentProfile?.agentWallet?.principalBalance || 0,
    commission: agent.agentProfile?.agentWallet?.commissionBalance || 0
  };
  const walletStatus = agent.agentProfile?.agentWallet?.status || 'ACTIVE';

  return (
    <PageContainer scrollable={true}>
      <div className='w-full space-y-6'>
        {/* Statistics */}
        <AgentStatistics agent={agent} agentId={agentId} />

        {/* Wallet Balance Manager */}
        <WalletBalanceManager
          agentId={agentId}
          adminId={session.user.id}
          currentBalance={currentBalance}
          walletStatus={walletStatus}
        />

        <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
          {/* Top-up Transactions */}
          <TopUpTransactionsTable agentId={agentId} adminId={session.user.id} />

          {/* Agent Transactions */}
          <AgentTransactionsTable agentId={agentId} />
        </div>
      </div>
    </PageContainer>
  );
}
