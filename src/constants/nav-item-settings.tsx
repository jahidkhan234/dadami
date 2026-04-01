import {
  IconActivity,
  IconCurrencyDollar,
  IconDatabase,
  IconMessage,
  IconNotification,
  IconPalette,
  IconServer,
  IconSettings,
  IconShield,
  IconTool,
  IconUser,
  IconUsers
} from '@tabler/icons-react';

interface NavItem {
  title: string;
  icon: any;
  href: string;
}

export const settingsNavItems: NavItem[] = [
  {
    title: 'Profile',
    icon: IconUser,
    href: '/dashboard/settings/profile'
  },
  {
    title: 'Account',
    icon: IconTool,
    href: '/dashboard/settings/account'
  },
  {
    title: 'Appearance',
    icon: IconPalette,
    href: '/dashboard/settings/appearance'
  },
  {
    title: 'Financial PaymentID',
    icon: IconCurrencyDollar,
    href: '/dashboard/settings/financial'
  },
  {
    title: 'Audit Logs',
    icon: IconActivity,
    href: '/dashboard/settings/audit'
  },
  {
    title: 'Notifications',
    icon: IconNotification,
    href: '/dashboard/settings/notifications'
  },
  {
    title: 'System Config',
    icon: IconSettings,
    href: '/dashboard/settings/system'
  },
  {
    title: 'User Management',
    icon: IconUsers,
    href: '/dashboard/settings/users'
  },

  {
    title: 'Security & Permissions',
    icon: IconShield,
    href: '/dashboard/settings/security'
  },
  {
    title: 'Database Management',
    icon: IconDatabase,
    href: '/dashboard/settings/database'
  },
  {
    title: 'System Monitoring',
    icon: IconServer,
    href: '/dashboard/settings/monitoring'
  },
  {
    title: 'SMS Settings',
    icon: IconMessage,
    href: '/dashboard/settings/sms-logs'
  }
];
