import { auth } from 'auth';
import { UserRoundIcon } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import Image from 'next/image';
import Link from 'next/link';
import AuthButtons from './auth-buttons';
import { CurrencyActionButton } from './currency-action-button';
import { MainNavigation } from './MainNavigatio';
import MobileMenuSheet from './mobile-menu-sheet';

interface HeaderProps {
  showNavigation?: boolean;
}

export default async function Header({ showNavigation = true }: HeaderProps) {
  const session = await auth();
  const t = await getTranslations('BettingHomePage');

  return (
    <div className='sticky top-0 z-50 bg-linear-to-t from-[#114337]/95 via-[#114337] to-[#035441]'>
      <header className='relative container mx-auto px-4 py-1'>
        <div className='relative flex h-12 w-full items-center justify-between text-[10px] font-semibold'>
          {/* LEFT SIDE */}
          <div className='flex flex-1'>
            {!session?.user ? (
              <Link
                href='/offers'
                className='rounded-full border border-white/30 px-2.5 py-1.5 text-white md:px-3 md:py-2'
              >
                {t('header.offers')}
              </Link>
            ) : (
              <CurrencyActionButton />
            )}
          </div>

          {/* CENTER LOGO (ALWAYS CENTERED) */}
          <Link
            href='/'
            className='absolute left-1/2 flex -translate-x-1/2 items-center justify-center'
          >
            <Image
              src='/images/logo.png'
              alt='bet365'
              width={150}
              height={150}
              className='h-12 object-contain'
            />
          </Link>

          {/* RIGHT SIDE */}
          <div className='flex flex-1 items-center justify-end gap-2 md:gap-3'>
            {session?.user ? (
              <>
                <Link
                  href='/menu/profile'
                  className='flex items-center justify-center rounded-full bg-[#253831] p-2 text-white transition-colors hover:bg-[#07170a]'
                  aria-label='User profile'
                >
                  <UserRoundIcon className='size-4' />
                </Link>

                <MobileMenuSheet session={session} />
              </>
            ) : (
              <AuthButtons />
            )}
          </div>
        </div>

        {showNavigation && <MainNavigation />}
      </header>
    </div>
  );
}
