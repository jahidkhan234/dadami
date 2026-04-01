import { Channel, MobileBankingType } from '@prisma/client';

type ProviderMeta = {
  label: string;
  gradientClass: string;
  accentClass: string;
  surfaceClass: string;
  ussdCode: string;
};

const providerMetaMap: Record<any, ProviderMeta> = {
  BKASH: {
    label: 'bKash',
    gradientClass: 'from-pink-500 via-pink-500 to-pink-600',
    accentClass: 'bg-pink-500 text-white',
    surfaceClass: 'bg-pink-500/10',
    ussdCode: '*247#'
  },
  NAGAD: {
    label: 'Nagad',
    gradientClass: 'from-red-500 via-red-500 to-red-600',
    accentClass: 'bg-red-500 text-white',
    surfaceClass: 'bg-red-500/10',
    ussdCode: '*167#'
  },
  ROCKET: {
    label: 'Rocket',
    gradientClass: 'from-purple-500 via-purple-500 to-violet-600',
    accentClass: 'bg-purple-500 text-white',
    surfaceClass: 'bg-purple-500/10',
    ussdCode: '*322#'
  },
  UPAY: {
    label: 'Upay',
    gradientClass: 'from-emerald-500 via-emerald-500 to-emerald-600',
    accentClass: 'bg-emerald-500 text-white',
    surfaceClass: 'bg-emerald-500/10',
    ussdCode: '*268#'
  }
};

const typeLabelMap: Record<MobileBankingType, string> = {
  PERSONAL: 'Personal',
  AGENT: 'Agent',
  MERCHANT: 'Merchant'
};

const typeActionMap: Record<MobileBankingType, string> = {
  PERSONAL: 'Send Money',
  AGENT: 'Cash Out',
  MERCHANT: 'Pay Merchant'
};

export function getProviderMeta(provider: Channel): ProviderMeta {
  return (
    providerMetaMap[provider] ?? {
      label: provider,
      gradientClass: 'from-slate-500 via-slate-500 to-slate-600',
      accentClass: 'bg-slate-500 text-white',
      surfaceClass: 'bg-slate-500/10',
      ussdCode: '*000#'
    }
  );
}

export function getProviderLabel(provider: Channel): string {
  return getProviderMeta(provider).label;
}

export function getMobileBankingTypeLabel(type: MobileBankingType): string {
  return typeLabelMap[type] ?? type;
}

export function getMobileBankingActionLabel(type: MobileBankingType): string {
  return typeActionMap[type] ?? 'Send Money';
}

export function getUssdInstruction(provider: Channel): string {
  const meta = getProviderMeta(provider);
  return `${meta.ussdCode} ডায়াল করে আপনার ${meta.label} মোবাইল মেনুতে যান অথবা অ্যাপ চালু করুন`;
}

export function getUnavailableText(
  provider: Channel,
  type: MobileBankingType
): string {
  const providerLabel = getProviderLabel(provider);
  const action = getMobileBankingActionLabel(type);
  return `${providerLabel} ${action} Method Not Available Right Now, Try Another Method!`;
}

export function getBanglaTypeLabel(type: MobileBankingType): string {
  switch (type) {
    case MobileBankingType.AGENT:
      return 'এজেন্ট';
    case MobileBankingType.MERCHANT:
      return 'মার্চেন্ট';
    default:
      return 'পারসোনাল';
  }
}
