import { getFavoriteGameData, getRecentGameItems } from '@/lib/game-tracking';
import { serverFetchJson } from '@/lib/utils/server-fetch';
import { auth } from 'auth';
import { getTranslations } from 'next-intl/server';
import CasinoGameGridClient from './casino-game-grid.client';
import { GameItem, GamesResponse } from './game.types';

type CasinoGameGridProps = {
  searchParams?: Record<string, string | string[] | undefined>;
};

const DEFAULT_LIMIT = 36;

function getStringValue(value: string | string[] | undefined): string | null {
  if (typeof value === 'string') {
    return value;
  }

  if (Array.isArray(value) && value.length) {
    const [first] = value;
    return typeof first === 'string' ? first : null;
  }

  return null;
}

export default async function CasinoGameGrid({
  searchParams = {}
}: CasinoGameGridProps) {
  const session = await auth();
  const t = await getTranslations('BettingHomePage');
  const pageValue = getStringValue(searchParams.page);
  const parsedPage = pageValue ? Number.parseInt(pageValue, 10) : NaN;
  const requestedPage =
    Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const rawSearch = getStringValue(searchParams.search);
  const searchQuery = rawSearch ? rawSearch.trim().replace(/\s+/g, ' ') : '';

  const rawType = getStringValue(searchParams.type);
  const requestedFilter =
    rawType && rawType.trim().length ? rawType.trim() : null;

  const rawProvider = getStringValue(searchParams.provider);
  const requestedProvider = rawProvider ? rawProvider.trim() : null;

  const baseParams = new URLSearchParams({
    limit: DEFAULT_LIMIT.toString(),
    page: requestedPage.toString(),
    expand: 'images'
  });
  if (searchQuery.length) {
    baseParams.set('search', searchQuery);
  }
  if (requestedProvider) {
    baseParams.set('provider', requestedProvider);
  }
  const paramsWithFilter = new URLSearchParams(baseParams);
  if (requestedFilter) {
    paramsWithFilter.set('type', requestedFilter);
  }
  const fetchGames = async (params: URLSearchParams) => {
    const result = await serverFetchJson<GamesResponse>(
      `/api/v1/slotegrator/games?${params.toString()}`,
      { revalidate: 30 }
    );
    return {
      data: result,
      errored: result === null
    };
  };

  let appliedFilter = requestedFilter;
  let fallbackNotice: string | null = null;

  const initialResult = await fetchGames(
    appliedFilter ? paramsWithFilter : baseParams
  );

  let response = initialResult.data;
  let errored = initialResult.errored;

  if (appliedFilter && (errored || !response?.items?.length)) {
    const fallbackResult = await fetchGames(baseParams);
    if (fallbackResult.data?.items?.length) {
      response = fallbackResult.data;
      errored = false;
      appliedFilter = null;
      fallbackNotice = t('casinoPage.noGamesFoundForFilter', {
        filter: requestedFilter ?? 'All'
      });
    } else if (!response) {
      response = fallbackResult.data;
      errored = fallbackResult.errored;
    }
  }

  if (!response) {
    response = { items: [] } satisfies GamesResponse;
  }

  const items: GameItem[] = response.items ?? [];
  const meta = response._meta ?? {};

  const totalCount =
    typeof meta.totalCount === 'number' ? meta.totalCount : items.length;
  const pageCount =
    typeof meta.pageCount === 'number' && meta.pageCount > 0
      ? meta.pageCount
      : Math.max(
          1,
          Math.ceil(totalCount / (meta.limit ?? DEFAULT_LIMIT) || DEFAULT_LIMIT)
        );
  const currentPage =
    typeof meta.page === 'number' && meta.page > 0 ? meta.page : requestedPage;
  const pageSize =
    typeof meta.limit === 'number' && meta.limit > 0
      ? meta.limit
      : DEFAULT_LIMIT;

  let favoriteGameIds: string[] = [];
  let favoriteGames: GameItem[] = [];
  let recentGames: GameItem[] = [];

  if (session?.user?.id) {
    const userId = session.user.id;
    const favoriteData = await getFavoriteGameData(userId);
    favoriteGameIds = favoriteData.ids;
    favoriteGames = favoriteData.games;
    recentGames = await getRecentGameItems(userId);
  }

  return (
    <CasinoGameGridClient
      session={session}
      initialItems={items as GameItem[]}
      initialPage={currentPage}
      totalCount={totalCount}
      pageCount={pageCount}
      pageSize={pageSize}
      searchQuery={searchQuery}
      provider={requestedProvider}
      appliedFilter={appliedFilter}
      requestedFilter={requestedFilter}
      fallbackNotice={fallbackNotice}
      initialErrored={errored}
      favoriteGameIds={favoriteGameIds}
      initialFavoriteGames={favoriteGames}
      initialRecentGames={recentGames}
    />
  );
}
