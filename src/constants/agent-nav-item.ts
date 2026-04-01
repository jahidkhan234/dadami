import {
  IconBell,
  IconDashboard,
  IconSettings,
  IconUser
} from '@tabler/icons-react';
import { LiaApplePay } from 'react-icons/lia';

import { FaMoneyBillTransfer } from 'react-icons/fa6';
import { GiTakeMyMoney } from 'react-icons/gi';
import { PiHandDepositThin, PiHandWithdrawThin } from 'react-icons/pi';
import { RiFileList3Fill } from 'react-icons/ri';

export const getNavigationItems = (isActive: boolean) => {
  const allItems = [
    { name: 'Dashboard', href: '/agent/dashboard', icon: IconDashboard },
    {
      name: 'Deposits',
      href: '/agent/deposits',
      icon: PiHandWithdrawThin,
      restricted: true
    },
    {
      name: 'Withdrawals',
      href: '/agent/withdrawals',
      icon: PiHandDepositThin,
      restricted: true
    },
    {
      name: 'Transactions',
      href: '/agent/transactions',
      icon: FaMoneyBillTransfer
    },
    {
      name: 'Top-up',
      href: '/agent/topup',
      icon: GiTakeMyMoney,
      restricted: true
    },
    {
      name: 'Top-up History',
      href: '/agent/topup-history',
      icon: RiFileList3Fill
    },
    {
      name: 'Payout Accounts',
      href: '/agent/payout-number',
      icon: LiaApplePay,
      restricted: true
    },
    { name: 'Notifications', href: '/agent/notifications', icon: IconBell },
    { name: 'Profile', href: '/agent/profile', icon: IconUser },
    { name: 'Settings', href: '/agent/settings', icon: IconSettings }
  ];

  return isActive ? allItems : allItems.filter((item) => !item.restricted);
};
