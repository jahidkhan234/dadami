import { LiveChatWidget } from '@/components/live-chat-widget';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import MobileHeader from './_components/mobile-header';
import { MobileNav } from './_components/mobile-nav';

export const metadata: Metadata = {
  title: 'Affiliate Dashboard',
  description: 'Manage your affiliate referrals, earnings, and withdrawals'
};

export default async function AffiliateLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }
  if (session.user.role !== UserRole.MARKETER) {
    redirect('/');
  }

  return (
    <div className='bg-background mx-auto flex h-screen flex-col md:max-w-lg'>
      <MobileHeader />
      <main className='h-[calc(100dvh-120px)] flex-1 overflow-y-auto'>
        <div className='py-4 md:px-4'>{children}</div>
      </main>
      <MobileNav />
      <LiveChatWidget />
    </div>
  );
}
