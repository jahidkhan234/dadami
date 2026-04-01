import { getTopUpRequests } from '@/lib/actions/agent.actions';
import { getSetting } from '@/lib/actions/setting.actions';
import { searchParamsCache } from '@/lib/searchparams';
import { AgentTopUpTable } from './top-up-tables';
import { columns, TopUpRequestWithAgent } from './top-up-tables/columns';

type TopUpListingPageProps = {};

export default async function TopUpListingPage({}: TopUpListingPageProps) {
  const page = searchParamsCache.get('page');
  const limit = searchParamsCache.get('perPage');
  const search = searchParamsCache.get('search');

  const filters = {
    page,
    limit,
    ...(search && { search })
  };

  const { topUps, total } = await getTopUpRequests(filters);

  const todayUSDToBDTRate = await getSetting('currency_exchange_rate');

  // Transform the data to match TopUpRequestWithAgent interface
  const transformedTopUps = topUps?.map((topUp) => ({
    ...topUp,
    createdAt: new Date(topUp.createdAt),
    updatedAt: new Date(topUp.updatedAt),
    todayUSDToBDTRate: Number(todayUSDToBDTRate)
  })) as unknown as TopUpRequestWithAgent[];

  return (
    <AgentTopUpTable
      data={transformedTopUps}
      totalItems={total}
      columns={columns}
    />
  );
}
