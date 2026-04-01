'use client';

import { cn } from '@/lib/utils';
import { Home, UserPlus, Users, Wallet } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/affiliate/dashboard', label: 'Home', icon: Home },
  { href: '/affiliate/users', label: 'Users', icon: Users },
  { href: '/affiliate/referrals', label: 'Referrals', icon: UserPlus },
  { href: '/affiliate/withdraw', label: 'Withdraw', icon: Wallet }
];

export function AffiliateBottomNav() {
  const pathname = usePathname();

  return (
    <nav className='bg-background/95 supports-[backdrop-filter]:bg-background/60 fixed right-0 bottom-0 left-0 z-40 grid grid-cols-4 gap-1 border-t p-2 backdrop-blur md:hidden'>
      {navItems.map((item) => {
        const isActive = pathname === item.href;
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex flex-col items-center gap-1 rounded-lg py-2 text-xs transition-colors',
              isActive
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-muted'
            )}
          >
            <Icon className='h-4 w-4' />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
