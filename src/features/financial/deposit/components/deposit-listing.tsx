import { getDeposits } from '@/lib/actions/deposit.actions';
import { TransactionStatus } from '@prisma/client';
import { DepositTable } from './deposit-tables';
import { columns } from './deposit-tables/columns';

type DepositListingPageProps = {
  searchParams?:
    | {
        page?: string;
        perPage?: string;
        transactionInfo?: string; // trxId search only
        // These can be comma-separated lists due to nuqs parseAsArrayOf(...) in useDataTable
        status?: string;
        paymentMethod?: string;
        // createdAt filter comes from the column id; date-range filter stores timestamps
        createdAt?: string;
        sort?: string;
      }
    | Promise<{
        page?: string;
        perPage?: string;
        transactionInfo?: string;
        status?: string;
        paymentMethod?: string;
        createdAt?: string;
        sort?: string;
      }>;
};

function parseCsv(value?: string): string[] {
  if (!value) return [];
  return value
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
}

function parseDateRangeFromFilter(value?: string): {
  dateFrom?: Date;
  dateTo?: Date;
} {
  // DataTableDateFilter stores timestamps in the column filter value.
  // For dateRange: [fromMs,toMs] serialized into query param, then read as comma-separated.
  const parts = parseCsv(value);
  if (parts.length === 0) return {};
  const fromMs = parts[0] ? Number(parts[0]) : undefined;
  const toMs = parts[1] ? Number(parts[1]) : undefined;
  const dateFrom =
    typeof fromMs === 'number' && !Number.isNaN(fromMs)
      ? new Date(fromMs)
      : undefined;
  const dateTo =
    typeof toMs === 'number' && !Number.isNaN(toMs)
      ? new Date(toMs)
      : undefined;
  return { dateFrom, dateTo };
}

function parseSort(sort?: string): {
  sortBy?: 'createdAt' | 'amount' | 'status';
  sortOrder?: 'asc' | 'desc';
} {
  // nuqs sorting parser typically encodes like: "createdAt.desc" or "amount.asc"
  if (!sort) return {};
  const first = sort.split(',')[0] ?? '';
  const [id, dir] = first.split('.');
  const sortOrder = dir === 'asc' ? 'asc' : dir === 'desc' ? 'desc' : undefined;
  const sortBy =
    id === 'createdAt' || id === 'amount' || id === 'status'
      ? (id as any)
      : undefined;
  return { sortBy, sortOrder };
}

export default async function DepositListingPage({
  searchParams
}: DepositListingPageProps) {
  const sp = await Promise.resolve(searchParams);
  const page = sp?.page ? Number(sp.page) : 1;
  const limit = sp?.perPage ? Number(sp.perPage) : 20;
  const trxIdSearch = sp?.transactionInfo;

  const statusValues = parseCsv(sp?.status);
  const status =
    statusValues.length > 0
      ? (statusValues.filter((s) =>
          Object.values(TransactionStatus).includes(s as TransactionStatus)
        ) as TransactionStatus[])
      : undefined;

  const paymentMethod = parseCsv(sp?.paymentMethod);

  const { dateFrom, dateTo } = parseDateRangeFromFilter(sp?.createdAt);
  const { sortBy, sortOrder } = parseSort(sp?.sort);

  const { deposits, total } = await getDeposits({
    page,
    limit,
    ...(trxIdSearch ? { trxIdSearch } : {}),
    ...(status ? { status } : {}),
    ...(paymentMethod.length > 0 ? { paymentMethod } : {}),
    ...(dateFrom ? { dateFrom } : {}),
    ...(dateTo ? { dateTo } : {}),
    ...(sortBy ? { sortBy } : {}),
    ...(sortOrder ? { sortOrder } : {})
  });

  // Transform the data to match DepositWithUser interface
  // const transformedDeposits = deposits.map((deposit) => ({
  //   ...deposit,
  //   createdAt: deposit.createdAt,
  //   updatedAt: deposit.updatedAt
  // })) as unknown as DepositWithUser[];

  return (
    <DepositTable
      data={deposits || []}
      totalItems={total}
      columns={columns as any}
    />
  );
}
