import AgentProfileForm from '../_components/agent-profile-form';
import { auth } from 'auth';
import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Agent Profile'
};

export default async function AgentProfilePage() {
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
        <h1 className='text-2xl font-bold text-gray-900'>Agent Profile</h1>
        <p className='text-gray-600'>
          Update your profile information and complete KYC verification
        </p>
      </div>

      <AgentProfileForm agentId={session.user.id} />
    </div>
  );
}
