import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { Separator } from '@/components/ui/separator';
import AgentForm from '@/features/agent/components/formd/agent-form';
import { getAgentById } from '@/lib/actions/agent.actions';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { redirect } from 'next/navigation';

interface EditAgentPageProps {
  params: {
    agentId: string;
  };
}

export default async function EditAgentPage({ params }: EditAgentPageProps) {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  // Only allow ADMIN and SUPER_ADMIN to edit agents
  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  const result = await getAgentById(params?.agentId);
  if (!result.success) {
    redirect('/dashboard/agents');
  }
  const agent = result.agent;

  return (
    <PageContainer scrollable={false}>
      <div className='flex flex-1 flex-col space-y-4'>
        <div className='flex items-start justify-between'>
          <Heading
            title={`Edit Agent: ${agent?.name}`}
            description={`@${agent?.username} - ${agent?.email}`}
          />
        </div>
        <Separator />
        <AgentForm initialData={agent} isEdit={true} />
      </div>
    </PageContainer>
  );
}
