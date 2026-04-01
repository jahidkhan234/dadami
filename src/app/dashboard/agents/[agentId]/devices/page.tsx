import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { getAgentById } from '@/lib/actions/agent.actions';
import { getAgentDevicesForAdmin } from '@/lib/actions/payout.actions';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { IconArrowLeft } from '@tabler/icons-react';
import { auth } from 'auth';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AdminDevicesManagement } from './_components/admin-devices-management';

type AgentDevicesPageProps = {
  params: Promise<{
    agentId: string;
  }>;
};

export const metadata = {
  title: 'Dashboard: Agent Devices Management',
  description: 'Manage agent devices and payout accounts'
};

export default async function AgentDevicesPage({
  params
}: AgentDevicesPageProps) {
  const { agentId } = await params;

  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string; id: string };

  // Only allow ADMIN and SUPER_ADMIN
  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  // Get agent info
  const agentResult = await getAgentById(agentId);
  if (!agentResult.success || !agentResult.agent) {
    redirect('/dashboard/agents');
  }

  const agent = agentResult.agent;
  const agentProfileId = agent.agentProfile?.id;

  if (!agentProfileId) {
    redirect('/dashboard/agents');
  }

  // Get devices
  const devicesResult = await getAgentDevicesForAdmin(agentProfileId);

  return (
    <PageContainer>
      <div className='flex flex-1 flex-col space-y-6'>
        {/* Header */}
        <div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
          <div className='flex-1 space-y-2'>
            <div className='flex items-center gap-3'>
              <Link
                href='/dashboard/agents'
                className='text-muted-foreground hover:text-foreground shrink-0 rounded-full border p-2 transition-colors'
              >
                <IconArrowLeft className='h-5 w-5' />
              </Link>
              <div className='min-w-0 flex-1'>
                <Heading
                  title='Agent Devices & Numbers'
                  description={`Manage devices and payout accounts for ${agent.name}`}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Devices Management Component */}
        <AdminDevicesManagement
          agentId={agentProfileId}
          agentUserId={agentId}
          agentName={agent.name}
          agentUsername={agent.username}
          adminId={user.id}
          initialDevices={devicesResult.devices || []}
        />
      </div>
    </PageContainer>
  );
}
