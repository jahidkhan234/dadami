import { NavItem } from '@/types';

export const userNavItems: NavItem[] = [
  {
    title: 'My Bets',
    url: '#', // Placeholder as there is no direct link for the parent
    // icon: 'billing',
    isActive: true,
    items: [
      {
        title: 'Active Bets',
        url: '/dashboard/active-bets',
        icon: 'profileSettingIcon',
        shortcut: ['a', 'b']
      },
      {
        title: 'Settled Bets',
        shortcut: ['c', 'p'],
        url: '/dashboard/settled-bets',
        icon: 'changePasswordIcon'
      },
      {
        title: 'Bet History',
        shortcut: ['c', 'p'],
        url: '/dashboard/bet-history',
        icon: 'changePasswordIcon'
      }
    ]
  },
  {
    title: 'Wallet',
    url: '#', // Placeholder as there is no direct link for the parent
    // icon: 'billing',
    isActive: true,
    items: [
      {
        title: 'Deposit',
        url: '/dashboard/deposit',
        icon: 'profileSettingIcon',
        shortcut: ['d', 'w']
      },
      {
        title: 'Withdraw',
        shortcut: ['c', 'p'],
        url: '/dashboard/withdraw',
        icon: 'changePasswordIcon'
      },
      {
        title: 'Transaction History',
        url: '/dashboard/transaction-history',
        icon: 'transactionHistoryIcon',
        shortcut: ['t', 'h']
      },
      {
        title: 'Bonuses Claimed',
        url: '/dashboard/bonuses-claimed',
        icon: 'referralProgramIcon',
        shortcut: ['r', 'p']
      }
    ]
  },
  {
    title: 'Promotions',
    url: '/dashboard/promotions',
    icon: 'promotionsIcon',
    shortcut: ['p', 'm'],
    isActive: false,
    items: [
      {
        title: 'Available Offers',
        url: '/dashboard/available-offers',
        icon: 'referralProgramIcon',
        shortcut: ['r', 'p']
      },
      {
        title: 'Bonus Status',
        url: '/dashboard/bonus-status',
        icon: 'referralProgramIcon',
        shortcut: ['r', 'p']
      }
    ]
  }
];

export const adminNavItems: NavItem[] = [
  {
    title: 'Overview',
    url: '/dashboard/overview',
    icon: 'dashboard',
    isActive: false,
    shortcut: ['o', 'v'],
    roles: ['ADMIN', 'SUPER_ADMIN'],
    items: []
  },
  {
    title: 'User Management',
    url: '/dashboard/users',
    icon: 'users',
    isActive: true,
    shortcut: ['u', 'm'],
    roles: ['ADMIN', 'SUPER_ADMIN'],
    items: [
      {
        title: 'All Users',
        url: '/dashboard/users',
        icon: 'users',
        shortcut: ['a', 'u'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      },
      {
        title: 'Create User',
        url: '/dashboard/users/create',
        icon: 'userPlus',
        shortcut: ['c', 'u'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      }
    ]
  },
  {
    title: 'Agent Management',
    url: '/dashboard/agents',
    icon: 'users',
    isActive: true,
    shortcut: ['a', 'g'],
    roles: ['ADMIN', 'SUPER_ADMIN'],
    items: [
      {
        title: 'All Agents',
        url: '/dashboard/agents',
        icon: 'users',
        shortcut: ['a', 'a'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      },
      {
        title: 'Create Agent',
        url: '/dashboard/agents/create',
        icon: 'userPlus',
        shortcut: ['c', 'a'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      },
      {
        title: 'Top-up Requests',
        url: '/dashboard/agents/top-ups',
        icon: 'creditCard',
        shortcut: ['t', 'u'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      },
      {
        title: 'Agent Devices',
        url: '/dashboard/agents/devices',
        icon: 'deviceMobile',
        isActive: true,
        shortcut: ['a', 'd'],
        roles: ['ADMIN', 'SUPER_ADMIN'],
        items: []
      }
    ]
  },
  {
    title: 'Device & Numbers',
    url: '/dashboard/devices',
    icon: 'deviceMobile',
    isActive: false,
    shortcut: ['d', 'm'],
    roles: ['ADMIN', 'SUPER_ADMIN'],
    items: [
      {
        title: 'All Devices',
        url: '/dashboard/devices',
        icon: 'deviceMobile',
        shortcut: ['a', 'd'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      },
      {
        title: 'Create Device',
        url: '/dashboard/devices/create',
        icon: 'userPlus',
        shortcut: ['c', 'd'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      },
      {
        title: 'All Numbers',
        url: '/dashboard/devices/numbers',
        icon: 'deviceMobile',
        shortcut: ['a', 'n'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      }
    ]
  },
  {
    title: 'Financial Management',
    url: '#',
    icon: 'creditCard',
    isActive: true,
    shortcut: ['f', 'm'],
    roles: ['ADMIN', 'SUPER_ADMIN'],
    items: [
      {
        title: 'Deposit Management',
        url: '/dashboard/deposits',
        icon: 'creditCard',
        shortcut: ['d', 'm'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      },
      {
        title: 'Withdrawal Management',
        url: '/dashboard/withdrawals',
        icon: 'wallet',
        shortcut: ['w', 'm'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      },
      {
        title: 'Transaction History',
        url: '/dashboard/transactions',
        icon: 'fileText',
        shortcut: ['t', 'h'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      },
      {
        title: 'Bonus Management',
        url: '/dashboard/bonuses',
        icon: 'gift',
        shortcut: ['b', 'm'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      },
      {
        title: 'Turnover Management',
        url: '/dashboard/turnover',
        icon: 'refresh',
        shortcut: ['t', 'o'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      },
      {
        title: 'Affiliate Management',
        url: '/dashboard/affiliates',
        icon: 'users',
        shortcut: ['a', 'f'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      }
    ]
  },
  {
    title: 'Reports & Analytics',
    url: '/dashboard/reports',
    icon: 'barChart3',
    isActive: false,
    shortcut: ['r', 'a'],
    roles: ['ADMIN', 'SUPER_ADMIN'],
    items: [
      {
        title: 'System Reports',
        url: '/dashboard/reports',
        icon: 'barChart3',
        shortcut: ['s', 'r'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      },
      {
        title: 'Audit Logs',
        url: '/dashboard/audit',
        icon: 'shield',
        shortcut: ['a', 'l'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      },
      {
        title: 'Export Data',
        url: '/dashboard/reports/export',
        icon: 'download',
        shortcut: ['e', 'd'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      }
    ]
  },
  {
    title: 'Support Management',
    url: '/dashboard/support',
    icon: 'messageSquare',
    isActive: false,
    shortcut: ['s', 'm'],
    roles: ['ADMIN', 'SUPER_ADMIN'],
    items: [
      {
        title: 'All Tickets',
        url: '/dashboard/support',
        icon: 'messageSquare',
        shortcut: ['a', 't'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      },
      {
        title: 'Create Ticket',
        url: '/dashboard/support/create',
        icon: 'plus',
        shortcut: ['c', 't'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      }
    ]
  },
  {
    title: 'Admin Management',
    url: '/dashboard/admins',
    icon: 'shield',
    isActive: false,
    shortcut: ['a', 'm'],
    roles: ['SUPER_ADMIN'],
    items: [
      {
        title: 'All Admins',
        url: '/dashboard/admins',
        icon: 'shield',
        shortcut: ['a', 'a'],
        roles: ['SUPER_ADMIN']
      },
      {
        title: 'Create Admin',
        url: '/dashboard/admins/create',
        icon: 'shieldPlus',
        shortcut: ['c', 'a'],
        roles: ['SUPER_ADMIN']
      }
    ]
  },
  {
    title: 'Game Control',
    url: '/dashboard/games',
    icon: 'games',
    isActive: false,
    shortcut: ['g', 'c'],
    roles: ['ADMIN', 'SUPER_ADMIN'],
    items: [
      {
        title: 'Game Library',
        url: '/dashboard/games/library',
        icon: 'games',
        shortcut: ['g', 'l'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      },
      {
        title: 'Game Providers',
        url: '/dashboard/games/providers',
        shortcut: ['g', 'p'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      },
      {
        title: 'Game Analytics',
        url: '/dashboard/games/analytics',
        icon: 'barChart3',
        shortcut: ['g', 'a'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      },
      {
        title: 'Freespin Campaigns',
        url: '/dashboard/games/freespins',
        icon: 'gift',
        shortcut: ['f', 's'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      },
      {
        title: 'Freevoucher Campaigns',
        url: '/dashboard/games/freevouchers',
        icon: 'gift',
        shortcut: ['f', 'v'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      },
      {
        title: 'Game Sessions',
        url: '/dashboard/games/sessions',
        icon: 'clock',
        shortcut: ['g', 's'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      },
      {
        title: 'Jackpots & Limits',
        url: '/dashboard/games/jackpots',
        icon: 'trophy',
        shortcut: ['j', 'l'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      },

      {
        title: 'Game Sync',
        url: '/dashboard/games/sync',
        icon: 'refresh',
        shortcut: ['g', 's'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      }
    ]
  },
  {
    title: 'UI Management',
    url: '/dashboard/ui',
    icon: 'settings',
    isActive: false,
    shortcut: ['u', 'i'],
    roles: ['ADMIN', 'SUPER_ADMIN'],
    items: [
      {
        title: 'Casino Carousel',
        url: '/dashboard/ui/casino-carousel',
        icon: 'promotionsIcon',
        shortcut: ['c', 'c'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      },
      {
        title: 'Offers & Announcements',
        url: '/dashboard/ui/offers',
        icon: 'promotionsIcon',
        shortcut: ['o', 'o'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      },
      {
        title: 'Offers Carousel',
        url: '/dashboard/ui/offers-carousel',
        icon: 'promotionsIcon',
        shortcut: ['o', 'c'],
        roles: ['ADMIN', 'SUPER_ADMIN']
      }
    ]
  },
  {
    title: 'Settings',
    url: '/dashboard/settings/profile',
    icon: 'settings',
    isActive: false,
    shortcut: ['s', 's'],
    roles: ['ADMIN', 'SUPER_ADMIN']
  }
];
