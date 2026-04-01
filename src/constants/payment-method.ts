import { Channel } from '@prisma/client';

export const withdrawalPaymentMethods = [
  {
    value: 'BKASH' as const,
    label: 'bKash',
    subtitle: 'Mobile Banking',
    imageSrc: '/images/payment-methods/bKash.png',
    isPopular: true,
    channelType: 'MFS_TYPE' as const,
    channelName: Channel.BKASH
  },
  {
    value: 'NAGAD' as const,
    label: 'Nagad',
    subtitle: 'Mobile Banking',
    imageSrc: '/images/payment-methods/nagad.png',
    isPopular: true,
    channelType: 'MFS_TYPE' as const,
    channelName: Channel.NAGAD
  },
  {
    value: 'ROCKET' as const,
    label: 'Rocket',
    subtitle: 'Mobile Banking',
    imageSrc: '/images/payment-methods/rocket.png',
    channelType: 'MFS_TYPE' as const,
    channelName: Channel.ROCKET
  },
  {
    value: 'UPAY' as const,
    label: 'Upay',
    subtitle: 'Digital Wallet',
    imageSrc: '/images/payment-methods/upay.png',
    channelType: 'MFS_TYPE' as const,
    channelName: Channel.UPAY
  },
  {
    value: 'BANK' as const,
    label: 'Bank Trns',
    subtitle: 'Bank Account',
    imageSrc: '/images/payment-methods/pay1.png',
    channelType: 'BANK_TYPE' as const,
    channelName: Channel.BANK
  },
  {
    value: 'OK_WALLET' as const,
    label: 'Ok Wallet',
    subtitle: 'Digital Wallet',
    imageSrc: '/images/payment-methods/pay7.png',
    channelType: 'MFS_TYPE' as const,
    channelName: Channel.OK_WALLET
  },
  {
    value: 'SURE_CASH' as const,
    label: 'Sure Cash',
    subtitle: 'Mobile Banking',
    imageSrc: '/images/payment-methods/pay8.png',
    channelType: 'MFS_TYPE' as const,
    channelName: Channel.SURE_CASH
  },
  {
    value: 'BINANCE' as const,
    label: 'Binance Pay',
    subtitle: 'Crypto Wallet',
    imageSrc: '/images/payment-methods/binance.png',
    channelType: 'CRYPTO_TYPE' as const,
    channelName: Channel.BINANCE
  },
  {
    value: 'BTC' as const,
    label: 'Bitcoin',
    subtitle: 'Crypto Wallet',
    imageSrc: '/images/payment-methods/btc.png',
    channelType: 'CRYPTO_TYPE' as const,
    channelName: Channel.CRYPTO
  },
  {
    value: 'ETH' as const,
    label: 'Ethereum',
    subtitle: 'Crypto Wallet',
    imageSrc: '/images/payment-methods/ethereum.png',
    channelType: 'CRYPTO_TYPE' as const,
    channelName: Channel.CRYPTO
  },
  {
    value: 'USDT' as const,
    label: 'USDT',
    subtitle: 'Crypto Wallet',
    imageSrc: '/images/payment-methods/usdt.png',
    channelType: 'CRYPTO_TYPE' as const,
    channelName: Channel.CRYPTO
  },
  {
    value: 'BNB' as const,
    label: 'BNB',
    subtitle: 'Crypto Wallet',
    imageSrc: '/images/payment-methods/bnb.png',
    channelType: 'CRYPTO_TYPE' as const,
    channelName: Channel.CRYPTO
  }
];
