import { getAgents } from '@/lib/actions/agent.actions';
import { searchParamsCache } from '@/lib/searchparams';
import { AgentTable } from './agent-tables';
import { AgentWithProfile, columns } from './agent-tables/columns';

export default async function AgentListingPage({}) {
  // Showcasing the use of search params cache in nested RSCs
  const page = searchParamsCache.get('page');
  const search = searchParamsCache.get('username');
  const isActive = searchParamsCache.get('isActive');
  const pageLimit = searchParamsCache.get('perPage');

  const filters = {
    page,
    limit: pageLimit,
    ...(search && { search }),
    ...(isActive !== undefined && { isActive: isActive === 'true' })
  };

  const { agents, total } = await getAgents(filters);

  // Transform the data to match AgentWithProfile interface
  // const transformedAgents = agents?.map((agent) => ({
  //   ...agent
  // })) as unknown as AgentWithProfile[];

  return (
    <AgentTable
      data={agents as unknown as AgentWithProfile[]}
      totalItems={total}
      columns={columns}
    />
  );
}
