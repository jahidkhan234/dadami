import { Metadata } from 'next';

export interface SEOConfig {
  title: string;
  description: string;
  keywords?: string[];
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'product';
  locale?: string;
  siteName?: string;
}

const defaultConfig = {
  siteName: 'BetHeven',
  defaultTitle: 'BetHeven - Premier Online Betting & Casino Platform',
  defaultDescription:
    'Experience the best online betting and casino games at BetHeven. Sports betting, live casino, slots, and more. Secure, licensed, and trusted platform.',
  defaultImage: '/images/og-image.jpg',
  defaultUrl: process.env.NEXT_PUBLIC_APP_URL || 'https://betheven.com',
  twitterHandle: '@BetHeven'
};

export function generateMetadata(config: SEOConfig): Metadata {
  const {
    title,
    description,
    keywords = [],
    image = defaultConfig.defaultImage,
    url = defaultConfig.defaultUrl,
    type = 'website',
    locale = 'en',
    siteName = defaultConfig.siteName
  } = config;

  // Ensure title always includes site name and is properly formatted
  const fullTitle = title.includes(siteName) ? title : `${title} | ${siteName}`;

  // Limit title length for SEO (Google shows ~50-60 characters)
  const maxTitleLength = 60;
  const finalTitle =
    fullTitle.length > maxTitleLength
      ? fullTitle.substring(0, maxTitleLength - 3) + '...'
      : fullTitle;
  const fullImage = image.startsWith('http')
    ? image
    : `${defaultConfig.defaultUrl}${image}`;
  const fullUrl = url.startsWith('http')
    ? url
    : `${defaultConfig.defaultUrl}${url}`;

  return {
    title: finalTitle,
    description,
    keywords: keywords.length > 0 ? keywords.join(', ') : undefined,
    authors: [{ name: siteName }],
    creator: siteName,
    publisher: siteName,
    metadataBase: new URL(defaultConfig.defaultUrl),
    alternates: {
      canonical: fullUrl,
      languages: {
        en: `${defaultConfig.defaultUrl}/en`,
        bn: `${defaultConfig.defaultUrl}/bn`
      }
    },
    openGraph: {
      type: type === 'product' ? 'website' : (type as 'website' | 'article'),
      locale,
      url: fullUrl,
      title: fullTitle,
      description,
      siteName,
      images: [
        {
          url: 'https://aubfc8ghzbfvv5cc.public.blob.vercel-storage.com/Screenshot%20from%202025-12-04%2004-29-39-kiNWphLKN0GtxjVWzMPtWhK3vyhadJ.png',
          width: 1200,
          height: 630,
          alt: title
        }
      ]
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [
        {
          url: 'https://aubfc8ghzbfvv5cc.public.blob.vercel-storage.com/Screenshot%20from%202025-12-04%2004-29-39-kiNWphLKN0GtxjVWzMPtWhK3vyhadJ.png',
          width: 1200,
          height: 630,
          alt: title
        }
      ],
      creator: defaultConfig.twitterHandle,
      site: defaultConfig.twitterHandle
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1
      }
    },
    verification: {
      google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION,
      yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION,
      yahoo: process.env.NEXT_PUBLIC_YAHOO_VERIFICATION
    }
  };
}

export function generateStructuredData(
  type: 'Organization' | 'WebSite' | 'WebPage' | 'Product',
  data?: Record<string, any>
) {
  const baseUrl = defaultConfig.defaultUrl;

  const baseStructuredData = {
    '@context': 'https://schema.org',
    '@type': type
  };

  switch (type) {
    case 'Organization':
      return {
        ...baseStructuredData,
        name: defaultConfig.siteName,
        url: baseUrl,
        logo: 'https://aubfc8ghzbfvv5cc.public.blob.vercel-storage.com/Screenshot%20from%202025-12-04%2004-29-39-kiNWphLKN0GtxjVWzMPtWhK3vyhadJ.png',
        sameAs: [
          data?.facebook || '',
          data?.twitter || '',
          data?.instagram || '',
          data?.youtube || ''
        ].filter(Boolean),
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: data?.phone || '+1-XXX-XXX-XXXX',
          contactType: 'customer service',
          areaServed: 'Worldwide',
          availableLanguage: ['en', 'bn']
        }
      };

    case 'WebSite':
      return {
        ...baseStructuredData,
        name: defaultConfig.siteName,
        url: baseUrl,
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${baseUrl}/casino?search={search_term_string}`
          },
          'query-input': 'required name=search_term_string'
        }
      };

    case 'WebPage':
      return {
        ...baseStructuredData,
        name: data?.name || defaultConfig.defaultTitle,
        description: data?.description || defaultConfig.defaultDescription,
        url: data?.url || baseUrl,
        inLanguage: data?.locale || 'en',
        isPartOf: {
          '@type': 'WebSite',
          name: defaultConfig.siteName,
          url: baseUrl
        }
      };

    case 'Product':
      return {
        ...baseStructuredData,
        name: data?.name || '',
        description: data?.description || '',
        image: data?.image || defaultConfig.defaultImage,
        brand: {
          '@type': 'Brand',
          name: defaultConfig.siteName
        },
        offers: {
          '@type': 'Offer',
          url: data?.url || baseUrl,
          priceCurrency: data?.currency || 'USD',
          availability: 'https://schema.org/InStock'
        }
      };

    default:
      return baseStructuredData;
  }
}
