'use client';

import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BiSolidCricketBall } from 'react-icons/bi';
import { HiOutlineTicket } from 'react-icons/hi2';
import { RiHomeLine } from 'react-icons/ri';
import { SiBungie } from 'react-icons/si';
import { TbMenu } from 'react-icons/tb';

const navItems = [
  {
    href: '/',
    labelKey: 'bottomNavigation.home',
    icon: RiHomeLine,
    reload: false
  },
  {
    href: '/sports',
    labelKey: 'bottomNavigation.sports',
    icon: BiSolidCricketBall,
    reload: true
  },
  {
    href: '/my-bets',
    labelKey: 'bottomNavigation.myBets',
    icon: HiOutlineTicket,
    reload: false
  },
  {
    href: '/casino',
    labelKey: 'bottomNavigation.casino',
    icon: SiBungie,
    reload: false
  },
  {
    href: '/menu',
    labelKey: 'bottomNavigation.menu',
    icon: TbMenu,
    reload: false
  }
];

export function BottomNavigation() {
  const pathname = usePathname();
  const t = useTranslations();

  return (
    <nav
      className={cn(
        'fixed inset-x-0 bottom-0 z-50',
        'h-16 border-t border-white/5',
        'bg-[#0a1a0a]/90 backdrop-blur-xs',
        'shadow-[0_-8px_24px_rgba(0,0,0,0.45)]'
      )}
      style={{
        paddingBottom: 'env(safe-area-inset-bottom)',
        zIndex: 1000
      }}
      aria-label='Bottom navigation'
    >
      <div className='mx-auto flex h-full max-w-md items-center justify-around px-1'>
        {navItems.map((item) => {
          const isActive =
            item.href === '/'
              ? pathname === '/'
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          const reload = item.reload;
          if (reload) {
            return (
              <span
                key={item.href}
                className='relative flex w-full items-center justify-center'
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  window.location.href = item.href;
                }}
              >
                {/* active pill */}
                {isActive && (
                  <motion.span
                    layoutId='nav-active-pill'
                    className='absolute z-0 h-12 w-14 rounded-3xl bg-yellow-300/10 ring-1 ring-yellow-300/25'
                    transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                  />
                )}

                <div
                  className={cn(
                    'relative z-10 grid place-items-center gap-0.5 px-2',
                    'text-[11px] font-medium tracking-tight',
                    isActive
                      ? 'text-yellow-300'
                      : 'text-white/70 hover:text-yellow-200'
                  )}
                >
                  {Icon && (
                    <Icon
                      className={cn(
                        'h-5 w-5 transition-transform duration-150',
                        isActive ? 'scale-110' : 'group-hover:scale-105'
                      )}
                      aria-hidden='true'
                    />
                  )}
                  <span
                    className={cn(
                      'leading-none',
                      isActive ? 'text-[11px]' : 'text-[10px] text-white/60'
                    )}
                  >
                    {t(item.labelKey)}
                  </span>
                </div>
              </span>
            );
          }
          return (
            <Link
              key={item.href}
              href={item.href}
              className='relative flex w-full items-center justify-center'
              aria-current={isActive ? 'page' : undefined}
            >
              {/* active pill */}
              {isActive && (
                <motion.span
                  layoutId='nav-active-pill'
                  className='absolute z-0 h-12 w-14 rounded-3xl bg-yellow-300/10 ring-1 ring-yellow-300/25'
                  transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                />
              )}

              <div
                className={cn(
                  'relative z-10 grid place-items-center gap-0.5 px-2',
                  'text-[11px] font-medium tracking-tight',
                  isActive
                    ? 'text-yellow-300'
                    : 'text-white/70 hover:text-yellow-200'
                )}
              >
                {Icon && (
                  <Icon
                    className={cn(
                      'h-5 w-5 transition-transform duration-150',
                      isActive ? 'scale-110' : 'group-hover:scale-105'
                    )}
                    aria-hidden='true'
                  />
                )}
                <span
                  className={cn(
                    'leading-none',
                    isActive ? 'text-[11px]' : 'text-[10px] text-white/60'
                  )}
                >
                  {t(item.labelKey)}
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* safe area for iOS */}
      <div className='h-[env(safe-area-inset-bottom)]' />
    </nav>
  );
}
