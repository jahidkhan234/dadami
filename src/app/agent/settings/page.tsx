import AgentSettings from '../_components/agent-settings';
import { auth } from 'auth';
import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Agent Settings'
};

export default async function AgentSettingsPage() {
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
      <div>
        <h1 className='text-2xl font-bold text-gray-900'>Settings</h1>
        <p className='text-gray-600'>
          Manage your account settings and preferences
        </p>
      </div>

      <AgentSettings agentId={session.user.id} />
    </div>
  );
}
