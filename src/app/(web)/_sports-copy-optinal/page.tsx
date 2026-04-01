import { auth } from 'auth';

import Header from '../_components/header';
import { SportsbookIframe } from './_components/sportsbook-iframe';

type SportsPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const SportsPage = async ({ searchParams }: SportsPageProps) => {
  const session = await auth();
  const userId = session?.user?.id ?? '';
  const token = session?.user?.id ?? '';

  const resolvedSearchParams = (await searchParams) ?? {};
  const liveParam =
    resolvedSearchParams.live ?? resolvedSearchParams['in-play'];
  const live = Array.isArray(liveParam)
    ? liveParam[0]
    : (liveParam ?? undefined);

  return (
    <>
      <Header showNavigation={false} />
      <SportsbookIframe
        userId={userId}
        token={token}
        locale='en'
        live={live}
        lineFilter={live}
      />
    </>
  );
};

export default SportsPage;
