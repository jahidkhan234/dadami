import { auth } from 'auth';
import { signOut } from 'next-auth/react';
import { redirect } from 'next/navigation';
import { toast } from 'sonner';

export default async function AgentPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }
  const user = session.user as { role: string };
  if (user.role !== 'AGENT') {
    toast.error('You are not authorized to access this page');
    await signOut({
      redirectTo: '/auth/login',
      redirect: true
    });
    return redirect('/auth/login');
  }

  return redirect('/agent/dashboard');
}
