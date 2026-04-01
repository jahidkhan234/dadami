import { getRequestConfig } from 'next-intl/server';
import { cookies } from 'next/headers';

const DEFAULT_LOCALE = 'en' as const;

const messageLoaders = {
  ar: () => import('../messages/ar.json'),
  bn: () => import('../messages/bn.json'),
  en: () => import('../messages/en.json'),
  hi: () => import('../messages/hi.json'),
  ru: () => import('../messages/ru.json'),
  ne: () => import('../messages/ne.json'),
  si: () => import('../messages/si.json')
} as const;

type SupportedLocale = keyof typeof messageLoaders;

const normalizeLocale = (value?: string): SupportedLocale => {
  if (!value) return DEFAULT_LOCALE;

  const candidate = value.toLowerCase().split('-')[0] as SupportedLocale;
  return candidate in messageLoaders ? candidate : DEFAULT_LOCALE;
};

export default getRequestConfig(async ({ locale }) => {
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get('betheven_locale')?.value;
  const resolvedLocale = normalizeLocale(cookieLocale ?? locale);
  const messages = (await messageLoaders[resolvedLocale]()).default;

  return {
    locale: resolvedLocale,
    messages
  };
});
