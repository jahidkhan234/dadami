import {
  IconDashboard,
  IconSettings,
  IconUser,
  IconUsers,
  IconUserPlus,
  IconChartBar,
  IconCash,
  IconLink,
  IconWallet
} from '@tabler/icons-react';

export type PartnerRole = 'AFFILIATE_MANAGER' | 'AFFILIATE';

export const getPartnerNavigationItems = (role: PartnerRole) => {
  const baseItems = [
    {
      name: 'Dashboard',
      href: '/partner/dashboard',
      icon: IconDashboard,
      description: 'Overview of your performance'
    },
    {
      name: 'Referrals',
      href: '/partner/referrals',
      icon: IconLink,
      description: 'Your direct referrals'
    },
    {
      name: 'Reports',
      href: '/partner/reports',
      icon: IconChartBar,
      description: 'Statistics and analytics'
    },
    {
      name: 'Commissions',
      href: '/partner/commissions',
      icon: IconCash,
      description: 'Commission earnings'
    },
    {
      name: 'Withdraw',
      href: '/partner/withdraw',
      icon: IconWallet,
      description: 'Withdraw your earnings'
    },
    {
      name: 'Profile',
      href: '/partner/profile',
      icon: IconUser,
      description: 'Your account settings'
    },
    {
      name: 'Settings',
      href: '/partner/settings',
      icon: IconSettings,
      description: 'Portal preferences'
    }
  ];

  // Manager-only items
  const managerItems = [
    {
      name: 'My Affiliates',
      href: '/partner/affiliates',
      icon: IconUserPlus,
      description: 'Manage your affiliates'
    }
  ];

  if (role === 'AFFILIATE_MANAGER') {
    // Insert manager items after Dashboard
    return [
      baseItems[0], // Dashboard
      ...managerItems,
      ...baseItems.slice(1)
    ];
  }

  return baseItems;
};
