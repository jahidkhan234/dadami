'use client';

import { CheckCircle2, Globe } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

const languages = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    flag: '🇺🇸',
    description: 'English language'
  },
  {
    code: 'bn',
    name: 'Bangla',
    nativeName: 'বাংলা',
    flag: '🇧🇩',
    description: 'বাংলা ভাষা'
  },
  {
    code: 'ru',
    name: 'Russian',
    nativeName: 'Русский',
    flag: '🇷🇺',
    description: 'Russian language'
  },
  {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिंदी',
    flag: '🇮🇳',
    description: 'Hindi language'
  },
  {
    code: 'ne',
    name: 'Nepali',
    nativeName: 'नेपाली',
    flag: '🇳🇵',
    description: 'Nepali language'
  },
  {
    code: 'ar',
    name: 'Arabic',
    nativeName: 'العربية',
    flag: '🇸🇦',
    description: 'Arabic language'
  },
  {
    code: 'si',
    name: 'Sinhala',
    nativeName: 'සිංහල',
    flag: '🇱🇰',
    description: 'Sinhala language'
  }
];

export default function LanguageSelectionClient() {
  const t = useTranslations('BettingHomePage');
  const router = useRouter();
  const [currentLocale, setCurrentLocale] = useState<string>('en');
  const [isChanging, setIsChanging] = useState(false);

  useEffect(() => {
    const cookieLocale = document.cookie
      .split('; ')
      .find((row) => row.startsWith('betheven_locale='))
      ?.split('=')[1];

    if (cookieLocale) {
      setCurrentLocale(cookieLocale);
    } else {
      const browserLocale = navigator.language.slice(0, 2);
      const supportedLocales = languages.map((lang) => lang.code);
      const locale = supportedLocales.includes(browserLocale)
        ? browserLocale
        : 'en';
      setCurrentLocale(locale);
    }
  }, []);

  const handleLanguageChange = async (locale: string) => {
    if (locale === currentLocale || isChanging) return;

    setIsChanging(true);
    setCurrentLocale(locale);
    document.cookie = `betheven_locale=${locale}; path=/; max-age=31536000`;

    // Small delay to show the change
    setTimeout(() => {
      router.refresh();
      setIsChanging(false);
    }, 300);
  };

  return (
    <section className='space-y-3'>
      <p className='text-sm font-semibold text-white/70'>
        {t('language.selectLanguage')}
      </p>
      <div className='space-y-2 rounded-xl border border-cyan-500/20 bg-linear-to-br from-cyan-500/10 to-blue-500/5 p-3 shadow-lg backdrop-blur-xl'>
        {languages.map((language) => {
          const isActive = currentLocale === language.code;

          return (
            <button
              key={language.code}
              type='button'
              onClick={() => handleLanguageChange(language.code)}
              disabled={isChanging}
              className={`w-full rounded-lg border-0 bg-transparent px-3 py-3 transition-all ${
                isActive
                  ? 'bg-cyan-500/20 ring-2 ring-cyan-400/40'
                  : 'hover:bg-white/5'
              } ${isChanging ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
            >
              <div className='flex items-center justify-between gap-4'>
                <div className='flex min-w-0 flex-1 items-center gap-3'>
                  <span className='text-2xl'>{language.flag}</span>
                  <div className='min-w-0 flex-1 text-left'>
                    <p className='text-base font-semibold text-white'>
                      {language.name}
                    </p>
                    <p className='mt-0.5 text-sm text-white/60'>
                      {language.nativeName}
                    </p>
                  </div>
                </div>
                {isActive && (
                  <div className='flex shrink-0 items-center gap-2'>
                    <CheckCircle2 className='h-5 w-5 text-cyan-400' />
                    <span className='text-xs font-semibold text-cyan-300'>
                      {t('language.active')}
                    </span>
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className='rounded-xl border border-emerald-500/20 bg-linear-to-br from-emerald-500/10 to-green-500/5 p-4 shadow-lg backdrop-blur-xl'>
        <div className='flex items-start gap-3'>
          <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20'>
            <Globe className='h-5 w-5 text-emerald-300' />
          </div>
          <div className='min-w-0 flex-1'>
            <h3 className='text-sm font-semibold text-white'>
              {t('language.info.title')}
            </h3>
            <p className='mt-1 text-xs text-white/70'>
              {t('language.info.description')}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
