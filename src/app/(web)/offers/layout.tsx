import { generateMetadata as generateSEOMetadata } from '@/lib/utils/seo';
import { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  return generateSEOMetadata({
    title: 'Promotions & Offers - Exclusive Bonuses | BetHeven',
    description:
      'Discover exclusive promotions, bonuses, and offers at BetHeven. Welcome bonuses, deposit bonuses, free spins, cashback, and more exciting deals.',
    keywords: [
      'casino bonuses',
      'promotions',
      'offers',
      'welcome bonus',
      'deposit bonus',
      'free spins',
      'cashback',
      'casino deals',
      'betting bonuses'
    ],
    url: '/offers',
    type: 'website'
  });
}

export default function OffersLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
