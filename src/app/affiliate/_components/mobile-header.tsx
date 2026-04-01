'use client';
import { copyToClipboard } from '@/lib/copy';
import { Copy } from 'lucide-react';
import Link from 'next/link';

export default function MobileHeader() {
  return (
    <div className='sticky top-0 right-0 left-0 z-50 flex items-center justify-between rounded-b-xl bg-amber-200 px-4 py-3'>
      {/* Logo */}
      <div className='flex items-center gap-2'>
        <img
          src='/Bet Heven logo final 3-03.png'
          alt='Betheven Logo'
          className='h-7 w-7'
        />
      </div>

      {/* Refer link copy */}
      <div className='flex items-center gap-2'>
        <span className='text-muted-foreground font-mono text-xs'>
          {/* Replace with real refer link */}
          betheven.com/?ref=ABC123
        </span>
        <button
          onClick={() =>
            copyToClipboard(
              'betheven.com/auth/register/?ref=ABC123',
              'Referral link copied',
              'Copy failed'
            )
          }
          className='hover:bg-accent rounded-md p-1'
          aria-label='Copy referral link'
          type='button'
        >
          <Copy className='text-primary h-4 w-4' />
        </button>
      </div>

      {/* User profile icon */}
      <Link href='/affiliate/settings' className='ml-4 flex items-center'>
        {/* Replace with real user avatar */}
        <div className='bg-primary/20 flex h-8 w-8 items-center justify-center rounded-full'>
          <span className='text-sm font-bold text-white'>U</span>
        </div>
      </Link>
    </div>
  );
}
