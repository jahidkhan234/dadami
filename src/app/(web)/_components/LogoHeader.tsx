'use client';

import Image from 'next/image';
import Link from 'next/link';
import { MainNavigation } from './MainNavigatio';

export default function LogoHeader({
  showNavigation = true
}: {
  showNavigation?: boolean;
}) {
  return (
    <div className='sticky top-0 z-50 bg-gradient-to-t from-[#114337]/95 via-[#114337] to-[#035441]'>
      <header className='relative container mx-auto px-4 py-1'>
        <div className='relative flex h-12 w-full items-center justify-between'>
          {/* CENTER LOGO */}
          <Link
            href='/'
            className='absolute left-1/2 flex -translate-x-1/2 items-center justify-center'
          >
            <Image
              src='/images/logo.png'
              alt='Logo'
              width={150}
              height={150}
              className='h-12 object-contain'
            />
          </Link>
        </div>
      </header>
      {showNavigation && <MainNavigation />}
    </div>
  );
}
