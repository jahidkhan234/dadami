import { getBonuses } from '@/lib/actions/bonus-admin.actions';
import { searchParamsCache } from '@/lib/searchparams';
import { Bonus } from '@prisma/client';
import { BonusTable } from './bonus-tables';
import { columns } from './bonus-tables/columns';

type BonusProps = {};

export default async function BonusListingPage({}: BonusProps) {
  const page = searchParamsCache.get('page');
  const search = searchParamsCache.get('search');
  const pageLimit = searchParamsCache.get('perPage');
  const status = searchParamsCache.get('status');
  const systemType = searchParamsCache.get('systemType');
  const type = searchParamsCache.get('type');
  const dateFrom = searchParamsCache.get('dateFrom');
  const dateTo = searchParamsCache.get('dateTo');
  const minAmount = searchParamsCache.get('minAmount');
  const maxAmount = searchParamsCache.get('maxAmount');
  const userId = searchParamsCache.get('userId');

  // Handle type filter - it comes as an array from searchParams
  const typeFilter = Array.isArray(type) && type.length > 0 ? type : undefined;

  const filters = {
    page,
    limit: pageLimit,
    ...(search && { search }),
    ...(status && { status }),
    ...(systemType && { systemType }),
    ...(typeFilter && { type: typeFilter }),
    ...(dateFrom && { dateFrom: new Date(dateFrom) }),
    ...(dateTo && { dateTo: new Date(dateTo) }),
    ...(minAmount && { minAmount: parseFloat(minAmount) }),
    ...(maxAmount && { maxAmount: parseFloat(maxAmount) }),
    ...(userId && { userId })
  };

  const result = await getBonuses(filters);
  const bonuses: (Bonus & {
    user?: {
      id: string;
      name: string | null;
      username: string | null;
      email: string | null;
    };
  })[] = result.bonuses as any;

  return (
    <BonusTable data={bonuses} totalItems={result.total} columns={columns} />
  );
}
