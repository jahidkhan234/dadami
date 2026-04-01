'use client';

import BonusAndReferralBalance from '@/app/(web)/_components/BonusAndReferralBalance';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger
} from '@/components/ui/sheet';
import { useGameLauncher } from '@/hooks/use-game-launcher';
import { copyToClipboard } from '@/lib/copy';
import {
  ChevronRight,
  Copy,
  Languages,
  Loader2,
  Settings,
  Shield
} from 'lucide-react';
import { signOut } from 'next-auth/react';
import { useTranslations } from 'next-intl';
// import { signOut } from 'next-auth/react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { GiAirplane, GiAk47 } from 'react-icons/gi';
import {
  IoChatbubblesOutline,
  IoLogOutOutline,
  IoNotificationsOutline,
  IoPeopleOutline
} from 'react-icons/io5';
import { MdGroupWork, MdSportsCricket } from 'react-icons/md';
import {
  PiGiftFill,
  PiHandDepositFill,
  PiHandWithdrawFill
} from 'react-icons/pi';
import { TbAffiliate, TbMenu } from 'react-icons/tb';

interface MobileMenuSheetProps {
  session: any;
}

export default function MobileMenuSheet({ session }: MobileMenuSheetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { launchGame, isLaunching } = useGameLauncher(session?.user?.id, 'BDT');
  const t = useTranslations('BettingHomePage');

  const mainSections = [
    {
      titleKey: 'mobileMenu.sections.main',
      items: [
        {
          icon: MdSportsCricket,
          labelKey: 'mobileMenu.items.sports',
          href: '/sports',
          badge: null
        },
        {
          icon: MdGroupWork,
          labelKey: 'mobileMenu.items.casino',
          href: '/casino',
          badge: 'Hot'
        }
      ]
    }
  ];

  const menuSections = [
    {
      titleKey: 'mobileMenu.sections.account',
      items: [
        {
          icon: IoPeopleOutline,
          labelKey: 'mobileMenu.items.referEarn',
          href: '/referral',
          badge: null
        },
        {
          icon: IoNotificationsOutline,
          labelKey: 'mobileMenu.items.notifications',
          href: '/notifications',
          badge: '2'
        }
      ]
    }
  ];

  const moreSections = [
    {
      titleKey: 'mobileMenu.sections.more',
      items: [
        {
          icon: IoChatbubblesOutline,
          labelKey: 'mobileMenu.items.chatSupport',
          href: '/live-chat',
          badge: 'Live'
        },
        {
          icon: Shield,
          labelKey: 'mobileMenu.items.responsibleGaming',
          href: '/responsible-gaming',
          badge: null
        },
        {
          icon: Settings,
          labelKey: 'mobileMenu.items.settings',
          href: '/menu/settings',
          badge: null
        },
        {
          icon: TbAffiliate,
          labelKey: 'mobileMenu.items.affiliate',
          href: '/affiliate-program',
          badge: null
        },
        {
          icon: Languages,
          labelKey: 'mobileMenu.items.language',
          href: '/menu/settings/language',
          badge: null
        },
        {
          icon: PiGiftFill,
          labelKey: 'mobileMenu.items.offers',
          href: '/offers',
          badge: '4'
        }
        // {
        //   icon: FaAndroid,
        //   labelKey: 'mobileMenu.items.androidIos',
        //   href: '/app-download',
        //   badge: null
        // }
      ]
    }
  ];

  const handleAviatorClick = () => {
    // 9d9b5b34389337d4e43568b4ba2d56be97de447a is the game id for aviator
    launchGame({
      uuid: '841d0a6789c74dd4abab65133287af9b',
      name: 'Aviator'
    });
  };

  if (isLaunching) {
    return (
      <div className='fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-black/70 backdrop-blur-sm'>
        <Loader2 className='h-10 w-10 animate-spin text-emerald-400' />
        <p className='text-sm font-medium text-white/80'>
          {t('mobileMenu.other.launchingGame')}
        </p>
      </div>
    );
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button
          variant='ghost'
          size='icon'
          className='text-white hover:bg-[#07170a] hover:text-white'
        >
          <TbMenu className='h-6 w-6' />
          <span className='sr-only'>{t('mobileMenu.other.openMenu')}</span>
        </Button>
      </SheetTrigger>
      <SheetContent
        side='right'
        className='flex h-full w-64 flex-col gap-0 space-y-0 overflow-hidden border-none border-green-800/50 bg-transparent p-0 pb-16 backdrop-blur-md'
      >
        {/* Header - Fixed */}
        <SheetHeader className='p-0'>
          <SheetTitle className='sr-only'>
            {t('mobileMenu.other.mobileMenu')}
          </SheetTitle>
          <div className='space-y-2'>
            <div className='flex items-center gap-2 px-2 pt-2 text-left'>
              <Avatar>
                <AvatarImage src={session?.user?.image || ''} />
                <AvatarFallback className='bg-[#01100b] text-sm text-white'>
                  {session?.user?.name?.charAt(0)}
                </AvatarFallback>
              </Avatar>

              <div>
                <h5 className='text-sm font-bold text-white'>
                  {session?.user?.name || t('mobileMenu.other.welcome')}
                </h5>
                <p className='flex items-center text-xs text-gray-300'>
                  <span>
                    {t('mobileMenu.other.id')}{' '}
                    {session?.user?.username || 'N/A'}
                  </span>
                  {/* Copy to clipboard */}
                  <Button
                    variant='ghost'
                    size='icon'
                    className='h-6 w-6 hover:bg-white/10'
                    onClick={() =>
                      copyToClipboard(
                        session?.user?.username || '',
                        'Username copied to clipboard'
                      )
                    }
                  >
                    <Copy className='size-3' />
                  </Button>
                </p>
              </div>
            </div>

            {/* Wallet Balance */}
            <BonusAndReferralBalance />
          </div>
        </SheetHeader>

        {/* Menu Content - Scrollable */}

        <ScrollArea className='mt-2 h-[calc(100dvh-280px)]'>
          <div className='flex-1 space-y-2 px-2'>
            {/* Main Sections */}
            {mainSections.map((section) => {
              return (
                <div key={section.titleKey}>
                  <h3 className='mb-1 text-xs font-semibold tracking-wider text-gray-400 uppercase'>
                    {t(section.titleKey)}
                  </h3>
                  <div className='space-y-0'>
                    {section.items.map((item) => (
                      <MenuItemCard
                        key={item.labelKey}
                        Icon={item.icon}
                        labelKey={item.labelKey}
                        href={item.href}
                        badge={item.badge}
                      />
                    ))}

                    <span
                      onClick={() => handleAviatorClick()}
                      className='group flex items-center justify-between rounded-lg px-3 py-3 text-white/90 transition-all duration-200 hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-400/50 active:scale-[0.98] active:bg-white/20'
                    >
                      <div className='flex items-center space-x-0'>
                        <Image
                          src='/images/aviatorlogo.png'
                          alt='aviator'
                          width={30}
                          height={24}
                          className='w-8 object-contain'
                        />

                        <Image
                          src='/images/aviator.png'
                          alt='aviator'
                          width={100}
                          height={24}
                          className='h-5 object-contain'
                        />
                      </div>
                    </span>
                    <Link
                      href='/casino?type=crash'
                      className='group flex items-center justify-between rounded-lg p-3 text-white/90 transition-all duration-200 hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-400/50 active:scale-[0.98] active:bg-white/20'
                    >
                      <div className='flex items-center space-x-3'>
                        <GiAirplane className='size-6 text-gray-400 group-hover:text-[#6FFF8A]' />
                        <span className='font-medium'>
                          {t('mobileMenu.other.crash')}
                        </span>
                      </div>
                      <div className='flex items-center space-x-2'>
                        <ChevronRight className='h-4 w-4 text-gray-500 group-hover:text-[#6FFF8A]' />
                      </div>
                    </Link>
                    <Link
                      href='/sports?sportsBookPath=/csgo'
                      className='group flex items-center justify-between rounded-lg p-3 text-white/90 transition-all duration-200 hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-400/50 active:scale-[0.98] active:bg-white/20'
                    >
                      <div className='flex items-center space-x-3'>
                        <GiAk47 className='size-6 text-gray-400 group-hover:text-[#6FFF8A]' />
                        <span className='font-medium'>
                          {t('mobileMenu.other.esports')}
                        </span>
                      </div>
                      <div className='flex items-center space-x-2'>
                        <ChevronRight className='h-4 w-4 text-gray-500 group-hover:text-[#6FFF8A]' />
                      </div>
                    </Link>
                  </div>
                </div>
              );
            })}
            {/* Menu Sections */}
            {menuSections.map((section) => {
              return (
                <div key={section.titleKey}>
                  <h3 className='text-xs font-semibold tracking-wider text-gray-400 uppercase'>
                    {t(section.titleKey)}
                  </h3>
                  <div className=''>
                    <div className='flex w-full items-end gap-1 pb-1'>
                      <Link
                        href='/deposit'
                        className='flex w-full items-center gap-1 rounded-md bg-linear-to-br from-emerald-500 to-green-600 px-2.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-emerald-400 hover:to-green-500 active:scale-95'
                      >
                        <PiHandDepositFill className='h-4 w-4' />
                        {t('mobileMenu.other.deposit')}
                      </Link>

                      <Link
                        href='/withdraw'
                        className='flex items-center gap-1 rounded-md bg-linear-to-br from-cyan-500 to-blue-600 px-2.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-cyan-400 hover:to-blue-500 active:scale-95'
                      >
                        <PiHandWithdrawFill className='h-4 w-4' />
                        {t('mobileMenu.other.withdraw')}
                      </Link>
                    </div>
                    {section.items.map((item) => (
                      <MenuItemCard
                        key={item.labelKey}
                        Icon={item.icon}
                        labelKey={item.labelKey}
                        href={item.href}
                        badge={item.badge}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
            {/* More Sections */}
            {moreSections.map((section) => {
              return (
                <div key={section.titleKey}>
                  <h3 className='text-xs font-semibold tracking-wider text-gray-400 uppercase'>
                    {t(section.titleKey)}
                  </h3>
                  <div className='space-y-0'>
                    {section.items.map((item) => (
                      <MenuItemCard
                        key={item.labelKey}
                        Icon={item.icon}
                        labelKey={item.labelKey}
                        href={item.href}
                        badge={item.badge}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>

        {/* Footer - Fixed */}
        <div className='flex h-full flex-col items-center justify-evenly'>
          {/* Quick Stats */}
          <div className='flex w-full justify-evenly'>
            <Link href='/app-download?type=android'>
              <Image
                src='/images/apk-img/android.jpg'
                alt='google-play-store'
                width={1080}
                height={1080}
                className='h-8 w-auto rounded-sm object-contain'
              />
            </Link>
            <Link href='/app-download?type=ios'>
              <Image
                src='/images/apk-img/ios.jpg'
                alt='apple-app-store'
                width={1080}
                height={1080}
                className='h-8 w-auto rounded-sm object-contain'
              />
            </Link>
          </div>

          {/* <Separator className='bg-gray-700' /> */}

          {/* Logout Button */}
          <Button
            variant='ghost'
            className='mt-1 w-full justify-start text-red-400 hover:bg-red-500/10 hover:text-red-300'
            onClick={() =>
              signOut({ redirectTo: '/auth/login', redirect: true })
            }
          >
            <IoLogOutOutline className='mr-3 h-5 w-5' />
            {t('mobileMenu.other.signOut')}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

const MenuItemCard = ({
  Icon,
  labelKey,
  href,
  badge
}: {
  Icon: any;
  labelKey: string;
  href: string;
  badge: string | null;
}) => {
  const t = useTranslations('BettingHomePage');

  return (
    <Link
      key={labelKey}
      href={href}
      className='group flex items-center justify-between rounded-lg p-3 text-white/90 transition-all duration-200 hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-emerald-400/50 active:scale-[0.98] active:bg-white/20'
    >
      <div className='flex items-center space-x-3'>
        <Icon className='size-5 text-gray-400 group-hover:text-[#6FFF8A]' />
        <span className='font-medium'>{t(labelKey)}</span>
      </div>
      <div className='flex items-center space-x-2'>
        {badge && (
          <span
            className={`rounded-full px-1 py-0.5 text-[10px] font-bold ${
              badge === 'Hot'
                ? 'bg-red-500 text-white'
                : badge === 'New'
                  ? 'bg-[#6FFF8A] text-black'
                  : badge === 'Live'
                    ? 'bg-green-500 text-white'
                    : 'bg-blue-500 text-white'
            }`}
          >
            {badge === 'Hot'
              ? t('mobileMenu.badges.hot')
              : badge === 'Live'
                ? t('mobileMenu.badges.live')
                : badge}
          </span>
        )}
        <ChevronRight className='h-4 w-4 text-gray-500 group-hover:text-[#6FFF8A]' />
      </div>
    </Link>
  );
};
