import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { prisma } from '@/lib/db';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import { SelfValidateRunner } from './_components/self-validate-runner';

export const metadata = {
  title: 'Dashboard: Slotegrator Self-Validation',
  description:
    'Run Slotegrator integrator self-validation after launching a game session.'
};

type RecentSessionInfo = {
  sessionId: string;
  gameUuid: string;
  currency: string;
  createdAt: string;
  gameName?: string | null;
  provider?: string | null;
};

export default async function SelfValidationPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  const now = Date.now();

  const recentSession = await prisma.gameSession.findFirst({
    where: {
      status: 'active',
      createdAt: {
        gte: new Date(now - 15 * 60 * 1000)
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  let recentSessionInfo: RecentSessionInfo | null = null;

  if (recentSession) {
    const game = await prisma.game.findUnique({
      where: { uuid: recentSession.gameUuid },
      select: { name: true, provider: true }
    });

    recentSessionInfo = {
      sessionId: recentSession.sessionId,
      gameUuid: recentSession.gameUuid,
      currency: recentSession.currency,
      createdAt: recentSession.createdAt.toISOString(),
      gameName: game?.name ?? null,
      provider: game?.provider ?? null
    };
  }

  return (
    <PageContainer scrollable={false}>
      <div className='flex h-full flex-1 flex-col gap-4'>
        <Heading
          title='Slotegrator Self-Validation'
          description='Start a real game session, then trigger the official self-validation to verify callbacks.'
        />

        <SelfValidateRunner recentSession={recentSessionInfo} />
      </div>
    </PageContainer>
  );
}
