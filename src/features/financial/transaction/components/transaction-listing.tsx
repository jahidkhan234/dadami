import { getTransactions } from '@/lib/actions/wallet-actions';
import { searchParamsCache } from '@/lib/searchparams';
import {
  Transaction,
  TransactionStatus,
  TransactionType
} from '@prisma/client';
import { TransactionTable } from './transaction-tables';
import { columns } from './transaction-tables/columns';

type TransactionProps = {};

export default async function TransactionListingPage({}: TransactionProps) {
  const page = searchParamsCache.get('page') ?? 1;
  const limit = searchParamsCache.get('perPage') ?? 10;

  const search = searchParamsCache.get('search');
  const type = searchParamsCache.get('type');
  const status = searchParamsCache.get('status');

  const result = await getTransactions({
    page,
    limit,
    ...(search && typeof search === 'string' && { search }),
    // `type` can be a single value or comma-separated list; `getTransactions`
    // normalizes it to the correct Prisma filter.
    ...(Array.isArray(type) &&
      type.length > 0 && {
        type: type as unknown as TransactionType[]
      }),
    ...(status && { status: status as TransactionStatus })
  });
  const transactions: Transaction[] = result.transactions as any;

  return (
    <TransactionTable
      data={transactions}
      totalItems={result.total}
      columns={columns}
    />
  );
}
