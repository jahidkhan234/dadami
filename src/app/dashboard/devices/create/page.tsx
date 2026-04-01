import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { prisma } from '@/lib/db';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import { CreateDeviceDialog } from './_components/create-device-dialog';
import { DevicesTable } from './_components/devices-table';

export default async function DevicesPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { id: string; role: string };

  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  const [devices, agents] = await Promise.all([
    prisma.device.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        agent: {
          select: {
            id: true,
            userId: true,
            user: {
              select: {
                id: true,
                name: true,
                username: true,
                email: true
              }
            }
          }
        },
        payoutAccounts: {
          orderBy: { createdAt: 'desc' }
        }
      }
    }),
    prisma.agentProfile.findMany({
      where: { isActive: true },
      select: {
        id: true,
        fullName: true
      }
    })
  ]);

  const agentOptions = agents
    .filter((agent) => Boolean(agent.id))
    .map((agent) => ({
      id: agent.id ?? '',
      name: agent.fullName ?? 'Unnamed agent'
    }));

  return (
    <PageContainer scrollable={false}>
      <div className='flex w-full flex-col'>
        <div className='flex items-start justify-between'>
          <Heading title='Agent Devices' description='Manage agent devices' />
          <CreateDeviceDialog agents={agentOptions} />
        </div>
        <DevicesTable data={devices} adminId={user.id} />
      </div>
    </PageContainer>
  );
}
