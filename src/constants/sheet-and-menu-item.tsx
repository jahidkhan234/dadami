import {
  IoChatbubblesOutline,
  IoGameControllerOutline,
  IoGiftOutline,
  IoHeartOutline,
  IoHelpCircleOutline,
  IoPeopleOutline,
  IoPersonCircleOutline,
  IoSettingsOutline,
  IoShieldCheckmarkOutline,
  IoStatsChartOutline,
  IoTimeOutline
} from 'react-icons/io5';

export interface MenuItem {
  titleKey: string; // Translation key for title
  route: string; // Actual path
  icon: any; // Icon component
  descriptionKey?: string; // Translation key for description
}

export const menuGroups: MenuItem[] = [
  {
    titleKey: 'menu.profile.title',
    route: '/menu/profile',
    icon: IoPersonCircleOutline,
    descriptionKey: 'menu.profile.description'
  },
  {
    titleKey: 'menu.settings.title',
    route: '/menu/settings',
    icon: IoSettingsOutline,
    descriptionKey: 'menu.settings.description'
  },
  {
    titleKey: 'menu.transactionHistory.title',
    route: '/menu/transaction-history',
    icon: IoTimeOutline,
    descriptionKey: 'menu.transactionHistory.description'
  },
  {
    titleKey: 'menu.betHistory.title',
    route: '/menu/bet-history',
    icon: IoGameControllerOutline,
    descriptionKey: 'menu.betHistory.description'
  },
  {
    titleKey: 'menu.turnover.title',
    route: '/menu/turnover',
    icon: IoStatsChartOutline,
    descriptionKey: 'menu.turnover.description'
  },
  {
    titleKey: 'menu.bonuses.title',
    route: '/menu/bonuses',
    icon: IoGiftOutline,
    descriptionKey: 'menu.bonuses.description'
  },
  {
    titleKey: 'menu.referEarn.title',
    route: '/referral',
    icon: IoPeopleOutline,
    descriptionKey: 'menu.referEarn.description'
  },
  {
    titleKey: 'menu.liveChatSupport.title',
    route: '/live-chat',
    icon: IoChatbubblesOutline,
    descriptionKey: 'menu.liveChatSupport.description'
  },
  {
    titleKey: 'menu.favorites.title',
    route: '/favorites',
    icon: IoHeartOutline,
    descriptionKey: 'menu.favorites.description'
  },
  {
    titleKey: 'menu.responsibleGaming.title',
    route: '/responsible-gaming',
    icon: IoShieldCheckmarkOutline,
    descriptionKey: 'menu.responsibleGaming.description'
  },
  {
    titleKey: 'menu.helpCenter.title',
    route: '/help-center',
    icon: IoHelpCircleOutline,
    descriptionKey: 'menu.helpCenter.description'
  }
];
