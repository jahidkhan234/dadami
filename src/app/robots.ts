import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.betheven.com';

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/dashboard/',
          '/agent/',
          '/api/',
          '/auth/forgot-password/',
          '/payment/',
          '/menu/',
          '/my-bets/',
          '/favorites/',
          '/deposit/',
          '/withdraw/',
          '/transaction-history/',
          '/bet-history/',
          '/settings/',
          '/profile/',
          '/notifications/',
          '/live-chat/'
        ]
      },
      {
        userAgent: 'Googlebot',
        allow: '/',
        disallow: [
          '/dashboard/',
          '/agent/',
          '/api/',
          '/auth/forgot-password/',
          '/payment/',
          '/menu/',
          '/my-bets/',
          '/favorites/',
          '/deposit/',
          '/withdraw/',
          '/transaction-history/',
          '/bet-history/',
          '/settings/',
          '/profile/',
          '/notifications/',
          '/live-chat/'
        ]
      }
    ],
    sitemap: `${baseUrl}/sitemap.xml`
  };
}
