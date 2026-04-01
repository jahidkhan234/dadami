'use client';

import { LiveChatWidget } from '@/components/live-chat-widget';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { getNavigationItems } from '@/constants/agent-nav-item';
import { useAgentStatus } from '@/hooks/use-agent-status';
import { copyToClipboard } from '@/lib/copy';
import { IconLogout, IconMenu2 } from '@tabler/icons-react';
import { signOut, useSession } from 'next-auth/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { AgentStatusBanner } from './_components/agent-status-banner';

interface AgentLayoutProps {
  children: React.ReactNode;
}

export default function AgentLayout({ children }: AgentLayoutProps) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const { isActive, loading } = useAgentStatus();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut({
      redirectTo: '/auth/login',
      redirect: true
    });
    window.location.href = '/auth/login';
  };

  const navigation = getNavigationItems(isActive);

  return (
    <div className='min-h-screen bg-gray-50'>
      {/* Mobile sidebar */}
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent
          side='left'
          className='w-64 border-none bg-transparent p-0 backdrop-blur-md'
        >
          <div className='flex h-full flex-col text-white'>
            <div className='flex h-16 items-center justify-between border-b border-white/10 px-4'>
              <Link
                href='/agent/dashboard'
                className='flex items-center gap-1.5'
              >
                <img
                  src='/Bet Heven logo final 3-02.png'
                  alt='Company Logo'
                  className='size-10 rounded-full border border-amber-400'
                />
                <div className='flex flex-col gap-0'>
                  <h5 className='text-sm font-bold'>
                    <span>BetHeven</span>
                  </h5>
                  <p className='text-xs' title='Agent Portal'>
                    <span>Welcome </span>
                    <span className='font-bold'>{session?.user?.name}</span>
                  </p>
                </div>
              </Link>
            </div>
            <nav className='flex-1 space-y-1 px-2 py-4'>
              {navigation.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`group flex items-center rounded-md px-2 py-2 text-sm font-medium backdrop-blur-2xl transition-colors active:scale-95 active:bg-white/10 ${
                      isActive
                        ? 'border-r-2 border-green-700 bg-white/10 text-white'
                        : 'text-white hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <item.icon className='mr-3 h-5 w-5' />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
            <div className='border-t border-white/10 p-4'>
              <Button
                variant='ghost'
                className='w-full justify-start rounded-full bg-transparent text-red-400 hover:bg-white/10 hover:text-white active:scale-95'
                onClick={handleSignOut}
              >
                <IconLogout className='mr-3 h-5 w-5' />
                Sign Out
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Desktop sidebar */}
      <div className='hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-64 lg:flex-col'>
        <div className='flex grow flex-col gap-y-5 overflow-y-auto border-r border-gray-200 bg-white px-6 pb-4'>
          <div className='flex h-16 shrink-0 items-center'>
            <h1 className='text-xl font-bold text-gray-900'>Agent Portal</h1>
          </div>
          <nav className='flex flex-1 flex-col'>
            <ul role='list' className='flex flex-1 flex-col gap-y-7'>
              <li>
                <ul role='list' className='-mx-2 space-y-1'>
                  {navigation.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                      <li key={item.name}>
                        <Link
                          href={item.href}
                          className={`group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold transition-colors ${
                            isActive
                              ? 'bg-blue-100 text-blue-700'
                              : 'text-gray-700 hover:bg-gray-50 hover:text-blue-700'
                          }`}
                        >
                          <item.icon className='h-6 w-6 shrink-0' />
                          {item.name}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </li>
              <li className='mt-auto'>
                <Button
                  variant='ghost'
                  className='w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700'
                  onClick={handleSignOut}
                >
                  <IconLogout className='mr-3 h-5 w-5' />
                  Sign Out
                </Button>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      {/* Main content */}
      <div className='lg:pl-64'>
        {/* Top header */}
        <div className='sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8'>
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant='ghost'
                className='-m-2.5 p-2.5 text-gray-700 lg:hidden'
                onClick={() => setSidebarOpen(true)}
              >
                <IconMenu2 className='h-6 w-6' />
              </Button>
            </SheetTrigger>
          </Sheet>

          <div className='flex flex-1 gap-x-4 self-stretch lg:gap-x-6'>
            {/*
              Digital Clock and Date display in the header
            */}
            <div className='flex flex-1 items-center'>
              <ClockAndDate />
            </div>
            <div className='flex items-center gap-x-4 lg:gap-x-6'>
              {/* Divider for large screens */}
              <div className='hidden lg:block lg:h-6 lg:w-px lg:bg-gray-200' />

              {/* Agent Info Card */}
              <div className='relative flex items-center gap-x-2 rounded-full bg-white px-3 py-1.5 shadow-sm ring-1 ring-gray-200 transition-all duration-200 hover:ring-blue-300'>
                {/* Agent Name and Role */}
                <div className='flex flex-col'>
                  <p className='text-sm leading-tight font-semibold text-gray-900'>
                    {session?.user?.name || 'Agent Name'}
                  </p>
                  <p
                    className='text-xs tracking-wide text-gray-500'
                    title='Username'
                    onClick={() =>
                      copyToClipboard(session?.user?.username ?? '')
                    }
                  >
                    @{session?.user?.username}
                  </p>
                </div>
                {/* Avatar */}
                <Link
                  href='/agent/profile'
                  className='relative flex size-9 items-center justify-center rounded-full bg-gradient-to-tr from-blue-500 to-blue-700 shadow-sm ring-2 ring-white transition-transform hover:scale-105'
                >
                  <Avatar className='size-9'>
                    <AvatarFallback className='bg-transparent text-sm font-semibold text-white'>
                      {session?.user?.name?.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <span className='absolute -right-1 -bottom-1 flex h-3 w-3 items-center justify-center rounded-full bg-green-500 ring-2 ring-white' />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className='py-2'>
          <div className='mx-auto px-4 md:px-6'>
            {!loading && <AgentStatusBanner isActive={isActive} />}
            {children}
          </div>
        </main>
        <LiveChatWidget />
      </div>
    </div>
  );
}

import { useEffect } from 'react';

function ClockAndDate() {
  const [date, setDate] = useState(new Date());

  useEffect(() => {
    const timerId = setInterval(() => setDate(new Date()), 60000);
    return () => clearInterval(timerId);
  }, []);

  return (
    <div className='pointer-events-none flex flex-col items-start gap-0 text-sm text-gray-500'>
      <span className='font-semibold text-gray-500'>
        {date.toLocaleDateString(undefined, {
          weekday: 'short',
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        })}
      </span>
      <span className='rounded-full bg-gray-100 px-2 py-1 font-bold text-gray-500'>
        {date.toLocaleTimeString(undefined, {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
          timeZoneName: 'short',
          hourCycle: 'h12'
        })}
      </span>
    </div>
  );
}
