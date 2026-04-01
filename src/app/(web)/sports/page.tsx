import { auth } from 'auth';
import Header from '../_components/header';
import SportsbookClient from './_components/sportsbook-client';
import { getLocale } from 'next-intl/server';

type SearchParamsInput = Record<string, string | string[] | undefined>;

type Props = {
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

export default async function SportsPage({ searchParams = {} }: Props) {
  const resolvedSearchParams = isPromise<SearchParamsInput>(searchParams)
    ? await searchParams
    : searchParams;

  const session = await auth();
  // local language
  const language = await getLocale();

  const token = session?.user?.id ?? null;

  const iframePath = resolvedSearchParams?.setIframePath;
  const sportsBookPath = resolvedSearchParams?.sportsBookPath;

  const initialRoute = Array.isArray(iframePath)
    ? iframePath[0]
    : (iframePath ??
      (Array.isArray(sportsBookPath) ? sportsBookPath[0] : sportsBookPath) ??
      '');

  return (
    <main className='h-full w-full overflow-hidden bg-[#021b16] text-white'>
      <Header showNavigation={false} />
      <SportsbookClient
        token={token}
        initialRoute={initialRoute}
        language={language}
      />
    </main>
  );
}
