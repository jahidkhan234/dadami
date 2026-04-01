import { Channel } from '@prisma/client';

export enum MobileBankingType {
  PERSONAL = 'PERSONAL',
  AGENT = 'AGENT',
  MERCHANT = 'MERCHANT'
}

export const PROVIDER_TYPE_MAP: Record<any, MobileBankingType[]> = {
  [Channel.BKASH]: [
    MobileBankingType.PERSONAL,
    MobileBankingType.AGENT,
    MobileBankingType.MERCHANT
  ],
  [Channel.NAGAD]: [
    MobileBankingType.PERSONAL,
    MobileBankingType.AGENT,
    MobileBankingType.MERCHANT
  ],
  [Channel.ROCKET]: [MobileBankingType.PERSONAL, MobileBankingType.AGENT],
  [Channel.UPAY]: [MobileBankingType.PERSONAL, MobileBankingType.AGENT]
};

export const PROVIDER_LABELS: Record<any, string> = {
  [Channel.BKASH]: 'bKash',
  [Channel.NAGAD]: 'Nagad',
  [Channel.ROCKET]: 'Rocket',
  [Channel.UPAY]: 'Upay'
};

export const BANKING_TYPE_LABELS: Record<MobileBankingType, string> = {
  [MobileBankingType.PERSONAL]: 'PERSONAL',
  [MobileBankingType.AGENT]: 'AGENT',
  [MobileBankingType.MERCHANT]: 'MERCHANT'
};

export const PROVIDER_LOGOS: Record<any, string> = {
  [Channel.BKASH]: '/assets/bKash.png',
  [Channel.NAGAD]: '/assets/nagad.png',
  [Channel.ROCKET]: '/assets/rocket.png',
  [Channel.UPAY]: '/assets/upay.png'
};

export const PROVIDER_THEMES: Record<
  any,
  { color: string; bg: string; border: string; lightBg: string }
> = {
  [Channel.BKASH]: {
    color: 'text-[#E2136E]',
    bg: 'bg-[#E2136E]',
    border: 'border-[#E2136E]',
    lightBg: 'bg-[#E2136E]/10'
  },
  [Channel.NAGAD]: {
    color: 'text-[#EC1D25]',
    bg: 'bg-[#EC1D25]',
    border: 'border-[#EC1D25]',
    lightBg: 'bg-[#EC1D25]/10'
  },
  [Channel.ROCKET]: {
    color: 'text-[#8C3494]',
    bg: 'bg-[#8C3494]',
    border: 'border-[#8C3494]',
    lightBg: 'bg-[#8C3494]/10'
  },
  [Channel.UPAY]: {
    color: 'text-[#0081C8]',
    bg: 'bg-[#0081C8]',
    border: 'border-[#0081C8]',
    lightBg: 'bg-[#0081C8]/10'
  }
};

export interface Transaction {
  id: string;
  amount: number;
  provider: Channel;
  mobileBankingType: MobileBankingType;
  agentNumber: string;
  status: 'PENDING' | 'VERIFIED' | 'FAILED';
  userPhone?: string;
  trxId?: string;
  createdAt: Date;
}
