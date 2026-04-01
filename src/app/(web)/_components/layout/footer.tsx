'use client';

import { ChevronDown, Languages } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { FaTelegram } from 'react-icons/fa';
import { IoLogoFacebook } from 'react-icons/io5';

export default function Footer() {
  const t = useTranslations('BettingHomePage');
  const router = useRouter();
  const [locale, setLocale] = useState<string>('en');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cookieLocale = document.cookie
      .split('; ')
      .find((row) => row.startsWith('betheven_locale='))
      ?.split('=')[1];

    if (cookieLocale) {
      setLocale(cookieLocale);
    } else {
      const browserLocale = navigator.language.slice(0, 2);
      setLocale(browserLocale);
      document.cookie = `betheven_locale=${browserLocale}; path=/; max-age=31536000`;
      router.refresh();
    }
  }, [router]);

  const changeLocale = (newLocale: string) => {
    setLocale(newLocale);
    document.cookie = `betheven_locale=${newLocale}; path=/; max-age=31536000`;
    setIsDropdownOpen(false);
    router.refresh();
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  const languages = [
    {
      code: 'en',
      label: t('locale.en'),
      name: 'English',
      nativeName: 'English',
      flag: '🇺🇸'
    },
    {
      code: 'bn',
      label: t('locale.bn'),
      name: 'Bangla',
      nativeName: 'বাংলা',
      flag: '🇧🇩'
    },
    {
      code: 'ru',
      label: t('locale.ru'),
      name: 'Russian',
      nativeName: 'Русский',
      flag: '🇷🇺'
    },
    {
      code: 'hi',
      label: t('locale.hi'),
      name: 'Hindi',
      nativeName: 'हिंदी',
      flag: '🇮🇳'
    },
    {
      code: 'ne',
      label: t('locale.ne'),
      name: 'Nepali',
      nativeName: 'नेपाली',
      flag: '🇳🇵'
    },
    {
      code: 'ar',
      label: t('locale.ar'),
      name: 'Arabic',
      nativeName: 'العربية',
      flag: '🇸🇦'
    },
    {
      code: 'si',
      label: t('locale.si'),
      name: 'Sinhala',
      nativeName: 'සිංහල',
      flag: '🇱🇰'
    }
  ] as const;

  const legalLinks = [
    { label: t('footer.terms'), href: '/terms' },
    { label: t('footer.privacy'), href: '/privacy' }
  ];

  const socialLinks = [
    {
      id: 'facebook',
      label: 'Facebook',
      href: 'https://www.facebook.com/share/1JjrW6VXtN/',
      icon: IoLogoFacebook
    },
    // {
    //   id: 'instagram',
    //   label: 'Instagram',
    //   href: 'https://www.instagram.com/betheven',
    //   icon: AiFillInstagram
    // },
    // {
    //   id: 'youtube',
    //   label: 'YouTube',
    //   href: 'https://www.youtube.com/@bethven',
    //   icon: GrYoutube
    // },
    {
      id: 'telegram',
      label: 'Telegram',
      href: 'https://t.me/bethavenofficial',
      icon: FaTelegram
    }
    // {
    //   id: 'whatsapp',
    //   label: 'WhatsApp',
    //   href: 'https://wa.me/61403456789',
    //   icon: IoLogoWhatsapp
    // }
  ];

  const paymentMethods = [
    { id: 1, name: 'Bank Transfer', src: '/images/payment-methods/pay1.png' },
    { id: 2, name: 'bKash', src: '/images/payment-methods/bKash.png' },
    { id: 3, name: 'Rocket', src: '/images/payment-methods/rocket.png' },
    { id: 4, name: 'Nagad', src: '/images/payment-methods/nagad.png' },
    { id: 5, name: 'Upay', src: '/images/payment-methods/upay.png' },
    { id: 6, name: 'Crypto Currency', src: '/images/payment-methods/pay6.png' },
    { id: 7, name: 'Ok Wallet', src: '/images/payment-methods/pay7.png' },
    { id: 8, name: 'Sure Cash', src: '/images/payment-methods/pay8.png' },
    { id: 9, name: 'Tap Tap send', src: '/images/payment-methods/pay9.png' }
  ];

  return (
    <footer className='text-gray-100 md:pb-16'>
      <div className='mx-auto max-w-6xl space-y-6 px-2 py-5'>
        <section className='rounded-3xl border border-white/10 bg-linear-to-br from-[#0e241a] via-[#07120d] to-[#020504] p-6 shadow-lg shadow-black/30 md:flex md:items-center md:justify-between'>
          <div className='max-w-md space-y-3'>
            <Link href='/' className='inline-flex items-center gap-3'>
              <Image
                src='/images/logo-1.png'
                alt='Betheven Logo'
                width={150}
                height={45}
                className='h-auto'
              />
              <span className='sr-only'>Betheven Home</span>
            </Link>
            <p className='text-sm text-white/70'>
              {t('footer.premierExperience')}
            </p>
            <p className='text-xs text-white/40'>{t('footer.licensed')}</p>
          </div>
          {/* Language Selector */}
          <div className='mt-6 flex flex-col gap-3 md:mt-0'>
            <span className='flex items-center gap-2 text-xs font-semibold text-emerald-200 uppercase'>
              <Languages className='h-4 w-4' />
              {t('footer.languages')}
            </span>
            <div className='relative' ref={dropdownRef}>
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className='flex w-full items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-white transition-all hover:border-emerald-400/50 hover:bg-emerald-500/20 md:w-auto md:min-w-[200px]'
              >
                <div className='flex items-center gap-3'>
                  {/* <span className='text-xl'>
                    {languages.find((lang) => lang.code === locale)?.flag}
                  </span> */}
                  <span className='truncate'>
                    {languages.find((lang) => lang.code === locale)?.label}
                  </span>
                </div>
                <ChevronDown
                  className={`h-4 w-4 text-emerald-300 transition-transform ${
                    isDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {/* Dropdown Menu */}
              {isDropdownOpen && (
                <div className='absolute top-full right-0 z-50 mt-2 w-full min-w-[200px] rounded-xl border border-emerald-500/30 bg-[#0e241a] shadow-2xl shadow-black/50 backdrop-blur-xl md:right-0'>
                  <div className='max-h-64 space-y-1 overflow-y-auto p-2'>
                    {languages.map((language) => {
                      const isActive = locale === language.code;
                      return (
                        <button
                          key={language.code}
                          onClick={() => changeLocale(language.code)}
                          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition-all ${
                            isActive
                              ? 'bg-emerald-500/20 text-emerald-200 ring-2 ring-emerald-400/40'
                              : 'text-white/70 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          {/* <span className='text-xl'>{language.flag}</span> */}
                          <div className='flex min-w-0 flex-1 flex-col'>
                            <span className='truncate'>{language.label}</span>
                            <span className='text-xs text-white/50'>
                              {language.nativeName}
                            </span>
                          </div>
                          {isActive && (
                            <div className='h-2 w-2 rounded-full bg-emerald-400' />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
            <span className='text-xs text-white/30 uppercase'>
              {t('footer.settings')}
            </span>
          </div>
        </section>

        <section className='grid gap-4 md:grid-cols-2'>
          <div className='flex flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/5 p-5'>
            <p className='text-xs font-semibold text-emerald-200 uppercase'>
              {t('footer.socialSupport')}
            </p>
            <h3 className='text-xl font-semibold text-white'>
              {t('footer.stayConnected')}
            </h3>

            <div className='mt-4 flex flex-wrap gap-3'>
              {socialLinks.map(({ id, label, href, icon: Icon }) => (
                <Link
                  key={id}
                  href={href}
                  aria-label={label}
                  className='inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-black/30 text-white/70 transition hover:border-emerald-400/50 hover:text-white'
                >
                  <Icon className='h-5 w-5' />
                </Link>
              ))}
            </div>
            <div className='mt-4 flex flex-wrap gap-6'>
              <Link
                href='/live-chat'
                className='text-sm font-semibold text-white/80 underline transition hover:text-emerald-300'
              >
                {t('footer.contactUs')}
              </Link>
              <Link
                href='/responsible-gaming'
                className='text-sm font-semibold text-white/80 underline transition hover:border-emerald-400/40 hover:text-white'
              >
                {t('footer.responsibleGaming')}
              </Link>
            </div>
          </div>

          <div className='rounded-3xl border border-white/10 bg-white/5 p-5'>
            <h3 className='text-center text-xl font-semibold text-white'>
              {t('footer.trustProcess')}
            </h3>

            <div className='mt-2 flex flex-wrap justify-center gap-4'>
              {legalLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className='text-sm font-semibold text-white/80 transition hover:text-emerald-300'
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <div className='mt-4 flex flex-wrap justify-center gap-4'>
              <Link
                href='/betheven.apk'
                target='_blank'
                download='betheven.apk'
              >
                <Image
                  src='/images/apk-img/android.jpg'
                  alt='Android APK'
                  width={140}
                  height={42}
                  className='h-12 w-auto rounded-sm border border-white/10 bg-black/30 object-contain p-2'
                />
              </Link>
              <Link href='/app-download?type=ios' target='_blank'>
                <Image
                  src='/images/apk-img/ios.jpg'
                  alt='Apple App Store'
                  width={140}
                  height={42}
                  className='h-12 w-auto rounded-sm border border-white/10 bg-black/30 object-contain p-2'
                />
              </Link>
            </div>
            <div className='mt-4 flex flex-wrap justify-center gap-3'>
              {paymentMethods.map((method) => (
                <div
                  key={method.id}
                  className='flex items-center rounded-2xl border border-white/10 bg-black/20 px-3 py-2'
                >
                  <Image
                    src={method.src || '/placeholder.svg'}
                    alt={method.name}
                    width={90}
                    height={32}
                    className='h-5 w-auto object-contain'
                  />
                </div>
              ))}
            </div>

            <div className='flex flex-col items-center gap-4 border-white/10 pt-2 pb-12 text-xs text-white/60 md:flex-row md:justify-between'>
              <div className='flex items-center gap-3'>
                <span className='inline-flex items-center justify-center rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-semibold text-emerald-200 uppercase'>
                  18+
                </span>
                <span>{t('footer.playResponsibly')}</span>
                <span className='hidden md:inline'>
                  {t('footer.addictive')}
                </span>
              </div>
              <p className='text-center md:text-right'>
                &copy; {new Date().getFullYear()} {t('footer.copyright')}
              </p>
            </div>
          </div>
        </section>
      </div>
    </footer>
  );
}
