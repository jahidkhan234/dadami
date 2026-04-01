import { getAllWithdrawals } from '@/lib/actions/withdrawal.actions';
import { searchParamsCache } from '@/lib/searchparams';
import { WithdrawalWithDetails } from '../types';
import { WithdrawalTable } from './withdrawal-tables';
import { columns } from './withdrawal-tables/columns';

type WithdrawalListingPageProps = {};

export default async function WithdrawalListingPage({}: WithdrawalListingPageProps) {
  const page = searchParamsCache.get('page');
  const search = searchParamsCache.get('search');
  // const id = searchParamsCache.get('id');
  const channel = searchParamsCache.get('channel');
  const status = searchParamsCache.get('status');
  const limit = searchParamsCache.get('perPage');
  const createdAt = searchParamsCache.get('createdAt');

  const filters = {
    page,
    limit,
    ...(search && { search }),
    // ...(id && { id }),
    ...(channel && { channel }),
    ...(status && { status }),
    ...(createdAt && { createdAt })
  };

  const { withdrawals, total } = await getAllWithdrawals({ ...filters });
  const transformedWithdrawals = withdrawals?.map((withdrawal) => ({
    ...withdrawal,
    createdAt: new Date(withdrawal.createdAt),
    updatedAt: new Date(withdrawal.updatedAt)
  })) as unknown as WithdrawalWithDetails[];

  return (
    <WithdrawalTable
      data={transformedWithdrawals}
      totalItems={total || 0}
      columns={columns}
    />
  );
}
