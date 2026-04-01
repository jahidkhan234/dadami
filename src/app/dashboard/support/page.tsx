import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import { AdminChatManagement } from './_components/admin-chat-management';

export const metadata = {
  title: 'Dashboard: Live Chat Support'
};

export default async function SupportPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  // Only allow ADMIN and SUPER_ADMIN to access support
  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  return (
    <PageContainer scrollable={false}>
      <div className='flex flex-1 flex-col gap-4'>
        <div className='flex items-start justify-between'>
          <Heading
            title='Live Chat Support'
            description='Manage and respond to user support conversations'
          />
        </div>
        <AdminChatManagement />
      </div>
    </PageContainer>
  );
}
