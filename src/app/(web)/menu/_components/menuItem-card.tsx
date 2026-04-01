import { MenuItem } from '@/constants/sheet-and-menu-item';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { IoChevronForward } from 'react-icons/io5';

export default function MenuItemCard({ item }: { item: MenuItem }) {
  const t = useTranslations('BettingHomePage');

  return (
    <Link
      href={item.route}
      className='group flex items-center justify-between rounded-2xl border border-white/5 bg-white/5 p-4 shadow-xl backdrop-blur-xl transition-all hover:bg-white/10 active:scale-[0.98]'
    >
      <div className='flex items-center space-x-3'>
        <div className='flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-400/10 text-emerald-400 transition group-hover:from-emerald-500/25 group-hover:to-emerald-400/20'>
          <item.icon className='h-6 w-6' />
        </div>

        <div className='flex flex-col'>
          <p className='text-[15px] font-medium text-white'>
            {t(item.titleKey)}
          </p>
          {item.descriptionKey && (
            <p className='text-[12px] text-gray-400'>
              {t(item.descriptionKey)}
            </p>
          )}
        </div>
      </div>

      <IoChevronForward className='h-6 w-6 text-gray-500 transition group-hover:text-gray-300' />
    </Link>
  );
}
