export interface CasinoCategoryOption {
  label: string;
  value: string | null;
  icon: string;
  image: string;
  type?: string[];
  provider?: string[];
}

export const CASINO_CATEGORY_OPTIONS: CasinoCategoryOption[] = [
  {
    label: 'Popular',
    value: 'popular',
    icon: '',
    image: '/images/icon-bar/Populer.png',
    type: ['isPopular', 'isNew', 'isHot']
  },
  {
    label: 'Betheven Exclusive',
    value: 'exclusive',
    icon: '',
    image: '/images/icon-bar/betheven-exclusive.png',
    type: ['isPromoted', 'isExclusive']
  },
  {
    label: 'Live Casino',
    value: 'live',
    icon: '',
    image: '/images/icon-bar/Live.png',
    type: ['live dealer', 'video poker'],
    provider: ['Evolution Gaming', 'PragmaticPlayLive']
  },
  {
    label: 'Slots',
    value: 'slots',
    icon: '',
    image: '/images/icon-bar/Slots.png',
    type: ['slots']
  },
  {
    label: 'Virtual Games',
    value: 'virtual',
    icon: '',
    image: '/images/icon-bar/virtual-games.png',
    type: ['virtual sport']
  },
  {
    label: 'Crash',
    value: 'crash',
    icon: '',
    image: '/images/icon-bar/Crash.png',
    type: ['crash']
  },
  {
    label: 'Blackjack',
    value: 'blackjack',
    icon: '',
    image: '/images/icon-bar/Blackjack.png',
    type: ['blackjack']
  },
  {
    label: 'Table & Card',
    value: 'table',
    icon: '',
    image: '/images/icon-bar/table-amd-card.png',
    type: [
      'table',
      'Table Game',
      'card',
      'scratch card',
      'rng-topcard',
      'teen patti'
    ]
  },
  {
    label: 'Roulette',
    value: 'roulette',
    icon: '',
    image: '/images/icon-bar/Roulette.png',
    type: ['roulette', 'american roulette']
  },
  {
    label: 'Fishing & Arcade',
    value: 'fishing',
    icon: '',
    image: '/images/icon-bar/Fishing.png',
    type: ['fishing', 'arcade']
  },
  {
    label: 'Lottery & Poker',
    value: 'lottery',
    icon: '',
    image: '/images/icon-bar/poker-and-teen-patti.png',
    type: ['lottery', 'Lottery Style Game', 'poker']
  },
  {
    label: 'Dragon Tiger & Dice',
    value: 'dragon-tiger',
    icon: '',
    image: '/images/icon-bar/dragon-tiger-and-dice.png',
    type: [
      'dragon tiger',
      'dragontiger',
      'dragon tiger ',
      'dice',
      'dice slot',
      'Dice'
    ]
  },
  {
    label: 'Sic Bo & Others',
    value: 'others',
    icon: '',
    image: '/images/icon-bar/sic-bo-and-others.png',
    type: ['other', 'wheel of fortune', 'sic bo']
  }
];
