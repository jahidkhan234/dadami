import { Toaster } from '@/components/ui/sonner';
import { fontVariables } from '@/lib/font';
import { cn } from '@/lib/utils';
import { generateMetadata as generateSEOMetadata } from '@/lib/utils/seo';
import { auth } from 'auth';
import type { Metadata, Viewport } from 'next';
import { SessionProvider } from 'next-auth/react';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';
import { cookies } from 'next/headers';
import NextTopLoader from 'nextjs-toploader';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import './globals.css';
import './theme.css';

// BetHeven brand colors
const META_THEME_COLORS = {
  light: '#065240', // BetHeven green
  dark: '#065240' // BetHeven dark green
};

export const metadata: Metadata = {
  ...generateSEOMetadata({
    title: 'BetHeven - Premier Online Betting & Casino Platform',
    description:
      'Experience the best online betting and casino games at BetHeven. Sports betting, live casino, slots, and more. Secure, licensed, and trusted platform.',
    keywords: [
      'online betting',
      'casino games',
      'sports betting',
      'live casino',
      'slots',
      'online gambling',
      'betting platform',
      'casino platform'
    ],
    url: '/',
    type: 'website'
  }),
  title: {
    default: 'BetHeven - Premier Online Betting & Casino Platform',
    template: '%s | BetHeven',
    absolute: 'BetHeven - Premier Online Betting & Casino Platform'
  },
  icons: {
    icon: [
      {
        url: 'https://aubfc8ghzbfvv5cc.public.blob.vercel-storage.com/Screenshot%20from%202025-12-04%2004-29-39-kiNWphLKN0GtxjVWzMPtWhK3vyhadJ.png',
        sizes: '32x32',
        type: 'image/png'
      },
      {
        url: 'https://aubfc8ghzbfvv5cc.public.blob.vercel-storage.com/Screenshot%20from%202025-12-04%2004-29-39-kiNWphLKN0GtxjVWzMPtWhK3vyhadJ.png',
        sizes: '16x16',
        type: 'image/png'
      }
    ],
    apple: [
      {
        url: 'https://aubfc8ghzbfvv5cc.public.blob.vercel-storage.com/Screenshot%20from%202025-12-04%2004-29-39-kiNWphLKN0GtxjVWzMPtWhK3vyhadJ.png',
        sizes: '180x180',
        type: 'image/png'
      }
    ],
    shortcut:
      'https://aubfc8ghzbfvv5cc.public.blob.vercel-storage.com/Screenshot%20from%202025-12-04%2004-29-39-kiNWphLKN0GtxjVWzMPtWhK3vyhadJ.png'
  },
  manifest: '/manifest.json'
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: META_THEME_COLORS.light },
    { media: '(prefers-color-scheme: dark)', color: META_THEME_COLORS.dark }
  ]
};

export default async function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const activeThemeValue = cookieStore.get('active_theme')?.value;
  const isScaled = activeThemeValue?.endsWith('-scaled');
  const messages = await getMessages();
  const locale = await getLocale();
  const session = await auth();
  // console.log('Session Data from layout:', session);

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <link rel='icon' href='/favicon.ico' type='image/png' />
        <link rel='apple-touch-icon' href='/Bet Heven logo final 3-03.png' />
        <link rel='manifest' href='/manifest.json' />
        <meta name='theme-color' content={META_THEME_COLORS.light} />
        <meta
          name='msapplication-TileColor'
          content={META_THEME_COLORS.light}
        />
        <meta name='msapplication-config' content='/browserconfig.xml' />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                if (localStorage.theme === 'dark' || ((!('theme' in localStorage) || localStorage.theme === 'system') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
                  if (metaThemeColor) {
                    metaThemeColor.setAttribute('content', '${META_THEME_COLORS.dark}');
                  }
                } else {
                  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
                  if (metaThemeColor) {
                    metaThemeColor.setAttribute('content', '${META_THEME_COLORS.light}');
                  }
                }
              } catch (_) {}
            `
          }}
        />
        <meta
          name='viewport'
          content='width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no'
        />
      </head>
      <body
        className={cn(
          'bg-background font-sans antialiased',
          activeThemeValue ? `theme-${activeThemeValue}` : '',
          isScaled ? 'theme-scaled' : '',
          fontVariables
        )}
        suppressHydrationWarning
      >
        <SessionProvider session={session}>
          <NextIntlClientProvider messages={messages}>
            <NextTopLoader showSpinner={false} color='#fad912' />
            <NuqsAdapter>
              <Toaster position='top-center' />

              {children}
            </NuqsAdapter>
          </NextIntlClientProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
