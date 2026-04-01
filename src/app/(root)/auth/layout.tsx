import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { redirect } from 'next/navigation';

interface WebLayoutProps {
  children: React.ReactNode;
}

export default async function WebLayout({ children }: WebLayoutProps) {
  const session = await auth();
  if (session?.user) {
    switch (session.user.role) {
      case UserRole.AGENT:
        return redirect('/agent/dashboard');
      case UserRole.ADMIN:
      case UserRole.SUPER_ADMIN:
        return redirect('/dashboard');
      case UserRole.MARKETER:
        return redirect('/marketing/dashboard');
      case UserRole.ACCOUNTANT:
        return redirect('/finance/dashboard');
      case UserRole.CALL_SUPPORT:
        return redirect('/support/dashboard');
      case UserRole.AFFILIATE:
      case UserRole.AFFILIATE_MANAGER:
        return redirect('/partner/dashboard');
      case UserRole.AFFILIATE_TL:
        return redirect('/tl/dashboard');
      case UserRole.USER:
        return redirect('/');
      default:
        break;
    }
  }
  return (
    <main className='bg-[#01100b]'>
      {children}
      {/* <Footer /> */}
    </main>
  );
}
