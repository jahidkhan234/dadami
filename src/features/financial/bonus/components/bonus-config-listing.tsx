import { getBonusConfigs } from '@/lib/actions/bonus-admin.actions';
import { searchParamsCache } from '@/lib/searchparams';
import { columns } from './bonus-config-tables/columns';
import { BonusTable } from './bonus-tables';

type BonusConfigProps = {};

export default async function BonusConfigListingPage({}: BonusConfigProps) {
  const search = searchParamsCache.get('search');
  const systemType = searchParamsCache.get('systemType');
  const targetWallet = searchParamsCache.get('targetWallet');
  const requiresTurnover = searchParamsCache.get('requiresTurnover');
  const isActive = searchParamsCache.get('isActive');

  const filters: {
    search?: string;
    systemType?: string;
    targetWallet?: string;
    requiresTurnover?: string;
    isActive?: string;
  } = {};

  if (search) filters.search = search;
  if (systemType && typeof systemType === 'string')
    filters.systemType = systemType;
  if (targetWallet && typeof targetWallet === 'string')
    filters.targetWallet = targetWallet;
  if (requiresTurnover && typeof requiresTurnover === 'string')
    filters.requiresTurnover = requiresTurnover;
  if (isActive && typeof isActive === 'string') filters.isActive = isActive;

  const configs = await getBonusConfigs(filters);

  return (
    <BonusTable
      data={configs}
      totalItems={configs.length}
      columns={columns as any}
    />
  );
}
