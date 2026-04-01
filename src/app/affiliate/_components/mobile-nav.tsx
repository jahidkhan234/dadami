'use client';

import { cn } from '@/lib/utils';
import {
  DollarSign,
  LayoutDashboard,
  Settings,
  UserPlus,
  Users,
  Wallet
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { label: 'Home', href: '/affiliate/dashboard', icon: LayoutDashboard },
  { label: 'Users', href: '/affiliate/users', icon: Users },
  { label: 'Referrals', href: '/affiliate/referrals', icon: UserPlus },
  { label: 'Withdraw', href: '/affiliate/withdraw', icon: Wallet },
  { label: 'Settings', href: '/affiliate/settings', icon: Settings }
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav
      className='sticky right-0 bottom-0 left-0 z-50 rounded-t-4xl bg-amber-400 shadow-sm'
      role='navigation'
      aria-label='Main navigation'
    >
      <div className='mx-auto flex items-center justify-around px-2 py-2'>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center gap-0.5 rounded-lg px-3 py-1.5 text-center transition-colors',
                isActive
                  ? 'rounded-full bg-amber-500/50 text-white'
                  : 'text-white'
              )}
            >
              <item.icon
                className={cn('h-5 w-5', isActive && 'stroke-[2.5]')}
              />
              <span className='font-sans text-[10px] font-medium'>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
