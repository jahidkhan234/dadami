import {
  IconCash,
  IconChartBar,
  IconDashboard,
  IconHeadset,
  IconLink,
  IconSettings,
  IconTicket,
  IconUser,
  IconUserCheck,
  IconUserPlus,
  IconUsers
} from '@tabler/icons-react';

export const getTLNavigationItems = () => {
  return [
    {
      name: 'Dashboard',
      href: '/tl/dashboard',
      icon: IconDashboard,
      description: 'Overview of team performance'
    },
    {
      name: 'Managers',
      href: '/tl/managers',
      icon: IconUsers,
      description: 'Manage your affiliate managers'
    },
    {
      name: 'Affiliates',
      href: '/tl/affiliates',
      icon: IconUserPlus,
      description: 'View all affiliates in your team'
    },
    {
      name: 'Users',
      href: '/tl/users',
      icon: IconUserCheck,
      description: 'View and manage referred users'
    },
    {
      name: 'Applications',
      href: '/tl/applications',
      icon: IconTicket,
      description: 'Review manager applications'
    },
    {
      name: 'Referrals',
      href: '/tl/referrals',
      icon: IconLink,
      description: 'Your direct referrals'
    },
    {
      name: 'Reports',
      href: '/tl/reports',
      icon: IconChartBar,
      description: 'Team statistics and analytics'
    },
    {
      name: 'Commissions',
      href: '/tl/commissions',
      icon: IconCash,
      description: 'Commission earnings and payouts'
    },
    {
      name: 'Live Support',
      href: '/tl/support',
      icon: IconHeadset,
      description: 'Manage assigned user support chats'
    },
    {
      name: 'Profile',
      href: '/tl/profile',
      icon: IconUser,
      description: 'Your account settings'
    },
    {
      name: 'Settings',
      href: '/tl/settings',
      icon: IconSettings,
      description: 'Portal preferences'
    }
  ];
};
