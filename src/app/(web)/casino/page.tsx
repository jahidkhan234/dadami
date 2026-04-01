import { generateMetadata as generateSEOMetadata } from '@/lib/utils/seo';
import { auth } from 'auth';
import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import CasinoGameGrid from './_components/casino-game-grid';

type SearchParamsInput = Record<string, string | string[] | undefined>;

type CasinoPageProps = {
  searchParams?: SearchParamsInput | Promise<SearchParamsInput>;
};

function isPromise<T>(value: unknown): value is Promise<T> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'then' in value &&
    typeof (value as PromiseLike<T>).then === 'function'
  );
}

export async function generateMetadata() {
  const t = await getTranslations('BettingHomePage');
  return generateSEOMetadata({
    title: 'Online Casino Games - Play Slots, Live Casino & More | BetHeven',
    description:
      'Play thousands of online casino games at BetHeven. Slots, live casino, blackjack, roulette, baccarat, and more from top providers. Instant play, secure, and licensed.',
    keywords: [
      'online casino',
      'casino games',
      'slots',
      'live casino',
      'blackjack',
      'roulette',
      'baccarat',
      'poker',
      'casino slots',
      'online slots',
      'live dealer',
      'casino providers'
    ],
    url: '/casino',
    type: 'website'
  });
}

export default async function CasinoPage({
  searchParams = {}
}: CasinoPageProps) {
  const resolvedSearchParams = isPromise<SearchParamsInput>(searchParams)
    ? await searchParams
    : searchParams;

  const session = await auth();

  return (
    <section className={`text-white ${session?.user?.id && 'pb-16'}`}>
      <Suspense
        fallback={
          <div className='mt-2 grid grid-cols-3 gap-2 sm:grid-cols-3 md:grid-cols-6 lg:grid-cols-7 xl:grid-cols-8'>
            {[...Array(16)].map((_, index) => (
              <div
                key={index}
                className='aspect-video animate-pulse rounded-sm bg-white/10'
              />
            ))}
          </div>
        }
      >
        <CasinoGameGrid searchParams={resolvedSearchParams} />
      </Suspense>
    </section>
  );
}
