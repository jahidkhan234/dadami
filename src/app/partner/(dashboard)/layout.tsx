'use client';

import { LiveChatWidget } from '@/components/live-chat-widget';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { getPartnerNavigationItems } from '@/constants/partner-nav-item';
import { copyToClipboard } from '@/lib/copy';
import { IconLogout, IconMenu2 } from '@tabler/icons-react';
import { signOut, useSession } from 'next-auth/react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface PartnerLayoutProps {
  children: React.ReactNode;
}

export default function PartnerLayout({ children }: PartnerLayoutProps) {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const userRole = session?.user?.role as string | undefined;
  const isManager = userRole === 'AFFILIATE_MANAGER';
  const isAffiliate = userRole === 'AFFILIATE';
  const isAuthorized = isManager || isAffiliate;

  // Redirect if not logged in or not authorized
  useEffect(() => {
    if (status === 'loading') return;

    if (!session) {
      router.push('/partner/login');
      return;
    }

    if (!isAuthorized) {
      router.push('/partner/login');
      return;
    }
  }, [session, status, router, isAuthorized]);

  const handleSignOut = async () => {
    await signOut({
      redirectTo: '/partner/login',
      redirect: true
    });
    window.location.href = '/partner/login';
  };

  const navigation = getPartnerNavigationItems(
    isManager ? 'AFFILIATE_MANAGER' : 'AFFILIATE'
  );

  // Show loading while checking auth
  if (status === 'loading') {
    return (
      <div className='flex min-h-screen items-center justify-center bg-slate-900'>
        <div className='h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent' />
      </div>
    );
  }

  // Don't render if not authorized
  if (!session || !isAuthorized) {
    return null;
  }

  const roleLabel = isManager ? 'Manager' : 'Affiliate';
  const roleColor = isManager
    ? 'bg-purple-100 text-purple-700'
    : 'bg-blue-100 text-blue-700';

  return (
    <div className='min-h-screen bg-slate-50'>
      {/* Mobile sidebar */}
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent
          side='left'
          className='w-64 border-none bg-indigo-950 p-0'
        >
          <div className='flex h-full flex-col text-white'>
            <div className='flex h-16 items-center justify-between border-b border-indigo-800/50 px-4'>
              <Link
                href='/partner/dashboard'
                className='flex items-center gap-2'
              >
                <Image
                  src='/images/logo.png'
                  alt='BetHeven'
                  width={36}
                  height={36}
                  className='rounded-md object-contain'
                />
                <div className='flex flex-col gap-0'>
                  <h5 className='text-sm font-bold text-white'>
                    Partner Portal
                  </h5>
                  <p className='text-xs text-indigo-300'>
                    {session?.user?.name}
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
                    className={`group flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-indigo-500/20 text-indigo-300'
                        : 'text-indigo-200 hover:bg-indigo-800/50 hover:text-white'
                    }`}
                  >
                    <item.icon className='mr-3 h-5 w-5' />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
            <div className='border-t border-indigo-800/50 p-4'>
              <Button
                variant='ghost'
                className='w-full justify-start text-red-400 hover:bg-red-500/10 hover:text-red-300'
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
        <div className='flex grow flex-col gap-y-5 overflow-y-auto border-r border-slate-200 bg-white px-6 pb-4'>
          <div className='flex h-16 shrink-0 items-center gap-2'>
            <Image
              src='/images/logo.png'
              alt='BetHeven'
              width={40}
              height={40}
              className='rounded-md object-contain'
            />
            <div>
              <h1 className='text-lg font-bold text-slate-900'>
                Partner Portal
              </h1>
              <p className='text-xs text-slate-500'>{roleLabel} Dashboard</p>
            </div>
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
                          className={`group flex gap-x-3 rounded-lg p-2.5 text-sm font-medium transition-all ${
                            isActive
                              ? 'bg-indigo-50 text-indigo-700'
                              : 'text-slate-700 hover:bg-slate-50 hover:text-indigo-700'
                          }`}
                        >
                          <item.icon className='h-5 w-5 shrink-0' />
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
        <div className='sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-slate-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8'>
          <Button
            variant='ghost'
            className='-m-2.5 p-2.5 text-slate-700 lg:hidden'
            onClick={() => setSidebarOpen(true)}
          >
            <IconMenu2 className='h-6 w-6' />
          </Button>

          <div className='flex flex-1 gap-x-4 self-stretch lg:gap-x-6'>
            <div className='flex flex-1 items-center'>
              <ClockAndDate />
            </div>
            <div className='flex items-center gap-x-4 lg:gap-x-6'>
              <div className='hidden lg:block lg:h-6 lg:w-px lg:bg-slate-200' />

              {/* Partner Info Card */}
              <div className='relative flex items-center gap-x-3 rounded-full bg-white px-4 py-2 shadow-sm ring-1 ring-slate-200 transition-all duration-200 hover:ring-indigo-300'>
                <div className='flex flex-col'>
                  <div className='flex items-center gap-2'>
                    <p className='text-sm leading-tight font-semibold text-slate-900'>
                      {session?.user?.name || 'Partner'}
                    </p>
                    <Badge className={`text-xs ${roleColor}`}>
                      {roleLabel}
                    </Badge>
                  </div>
                  <p
                    className='cursor-pointer text-xs tracking-wide text-slate-500'
                    title='Click to copy username'
                    onClick={() =>
                      copyToClipboard(session?.user?.username ?? '')
                    }
                  >
                    @{session?.user?.username}
                  </p>
                </div>
                <Link
                  href='/partner/profile'
                  className='relative flex size-10 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-500 to-indigo-600 shadow-sm ring-2 ring-white transition-transform hover:scale-105'
                >
                  <Avatar className='size-10'>
                    <AvatarFallback className='bg-transparent text-sm font-semibold text-white'>
                      {session?.user?.name?.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <span className='absolute -right-0.5 -bottom-0.5 flex h-3 w-3 items-center justify-center rounded-full bg-indigo-400 ring-2 ring-white' />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className='py-4'>
          <div className='mx-auto px-4 md:px-6 lg:px-8'>{children}</div>
        </main>
        <LiveChatWidget />
      </div>
    </div>
  );
}

function ClockAndDate() {
  const [date, setDate] = useState(new Date());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timerId = setInterval(() => setDate(new Date()), 60000);
    return () => clearInterval(timerId);
  }, []);

  if (!mounted) {
    return (
      <div className='pointer-events-none flex flex-col items-start gap-0 text-sm text-slate-500'>
        <span className='font-semibold text-slate-600'>Loading...</span>
      </div>
    );
  }

  return (
    <div className='pointer-events-none flex flex-col items-start gap-0 text-sm text-slate-500'>
      <span className='font-semibold text-slate-600'>
        {date.toLocaleDateString('en-US', {
          weekday: 'short',
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        })}
      </span>
      <span className='rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600'>
        {date.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
          timeZoneName: 'short'
        })}
      </span>
    </div>
  );
}
