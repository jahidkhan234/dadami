import { LiveChatWidget } from '@/components/live-chat-widget';
import { auth } from 'auth';
import { BottomNavigation } from './_components/layout/bottom-navigation';
import { Providers } from './providers';

interface WebLayoutProps {
  children: React.ReactNode;
}

export default async function WebLayout({ children }: WebLayoutProps) {
  const session = await auth();
  return (
    <div className='bg-[#01100b]'>
      <Providers>
        {children}
        {session?.user && <BottomNavigation />}
        <LiveChatWidget />
      </Providers>
    </div>
  );
}
