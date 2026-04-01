import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import { TLChatManagement } from './_components/tl-chat-management';

export const metadata = {
  title: 'TL Dashboard: Live Chat Support'
};

export default async function TLSupportPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/tl/login');
  }

  const user = session.user as { role: string };

  // Only allow AFFILIATE_TL to access support
  if (!hasRole(user, [UserRole.AFFILIATE_TL])) {
    redirect('/tl/dashboard');
  }

  return (
    <PageContainer scrollable={false}>
      <div className='flex flex-1 flex-col gap-4'>
        <div className='flex items-start justify-between'>
          <Heading
            title='Live Chat Support'
            description='Manage and respond to assigned user support conversations'
          />
        </div>
        <TLChatManagement />
      </div>
    </PageContainer>
  );
}
