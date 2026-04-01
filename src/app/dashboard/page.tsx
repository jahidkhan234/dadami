import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { redirect } from 'next/navigation';

export default async function Dashboard() {
  const session = await auth();

  if (!session?.user) {
    return redirect('/auth/login');
  }

  const user = session.user as { role: string };

  // Role-based redirects
  if (hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard/overview');
  } else if (hasRole(user, [UserRole.AGENT])) {
    redirect('/agent/dashboard');
  } else if (hasRole(user, [UserRole.MARKETER])) {
    redirect('/marketing/dashboard');
  } else if (hasRole(user, [UserRole.ACCOUNTANT])) {
    redirect('/finance/dashboard');
  } else {
    // Regular users - redirect to main app
    redirect('/');
  }
}
