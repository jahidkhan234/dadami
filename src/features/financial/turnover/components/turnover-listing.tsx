import { getTurnoverAdminList } from '@/lib/actions/turnover-admin.actions';
import { TurnoverTable } from './turnover-tables';
import { columns, TurnoverWithUser } from './turnover-tables/columns';

export default async function TurnoverListingPage() {
  const data = await getTurnoverAdminList({ status: 'ALL' });

  // Transform TurnoverAdminRow[] to TurnoverWithUser[]
  const transformedData: TurnoverWithUser[] = data.map((row) => ({
    id: row.id,
    userId: row.userId,
    user: {
      id: row.userId,
      name: row.userName || 'N/A',
      username: row.username || 'N/A'
    },
    deposit: row.deposit,
    requiredAmount: row.requiredAmount,
    fulfilledAmount: row.fulfilledAmount,
    remainingAmount: row.remainingAmount,
    multiplier: row.multiplier,
    currency: row.currency,
    status: row.status,
    createdAt: row.createdAt,
    completedAt: row.completedAt,
    cancelledAt: row.cancelledAt,
    cancelledReason: row.cancelledReason
  }));

  return (
    <TurnoverTable
      data={transformedData}
      totalItems={transformedData.length}
      columns={columns}
    />
  );
}
