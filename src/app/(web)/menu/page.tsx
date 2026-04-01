import { menuGroups, MenuItem } from '@/constants/sheet-and-menu-item';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import LogoHeader from '../_components/LogoHeader';
import SignOutButton from '../_components/sign-out';
import Wallet from '../_components/wallet';
import MenuItemCard from './_components/menuItem-card';

const MenuPage = async () => {
  const session = await auth();
  if (!session?.user) redirect('/');

  return (
    <section className={`${session?.user?.id && 'pb-16'} `}>
      <div className='sticky top-0 z-50'>
        <LogoHeader />
        <Wallet />
      </div>
      {/* CONTENT */}
      <div className='container mx-auto space-y-6 p-4'>
        {/* MENU LIST */}
        <div className='space-y-3'>
          {menuGroups.map((item: MenuItem) => (
            <MenuItemCard key={item.route} item={item} />
          ))}
        </div>
        {/* SIGN OUT */}
        <div className='pt-4'>
          <SignOutButton />
        </div>
      </div>
    </section>
  );
};

export default MenuPage;
