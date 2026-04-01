import AgentNotificationsComponent from '../_components/agent-notifications';
import { auth } from 'auth';
import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Agent Notifications'
};

export default async function AgentNotificationsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  if (user.role !== 'AGENT') {
    redirect('/dashboard');
  }

  return (
    <div className='space-y-6'>
      <div className='mb-2'>
        <h1 className='mb-2 text-3xl font-bold text-gray-900'>Notifications</h1>
        <p className='text-gray-600'>
          Stay updated with important alerts and system notifications
        </p>
      </div>

      <AgentNotificationsComponent />
    </div>
  );
}
