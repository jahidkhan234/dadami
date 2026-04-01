import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import {
  TurnoverStatus,
  type UserWithTurnovers,
  getUserTurnovers
} from '@/lib/actions/turnover-admin.actions';

interface UserTurnoverSectionProps {
  userId: string;
}

export async function UserTurnoverSection({
  userId
}: UserTurnoverSectionProps) {
  const data = await getUserTurnovers(userId);

  if (!data) {
    return null;
  }

  const currencySymbol = '৳';

  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center justify-between'>
          <span>User Turnover</span>
          <Badge variant='outline'>
            Pending: {data.totalPendingCount} • Completed:{' '}
            {data.totalCompletedCount}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className='space-y-6'>
        {/* Pending */}
        {data.pendingTurnovers.length > 0 && (
          <div className='space-y-2'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-2'>
                <span className='font-semibold'>Pending Turnovers</span>
                <Badge variant='outline'>{data.pendingTurnovers.length}</Badge>
              </div>
              <span className='text-muted-foreground text-sm'>
                Remaining: {currencySymbol}
                {data.totalPendingAmount.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}
              </span>
            </div>
            <div className='rounded-md border'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Deposit</TableHead>
                    <TableHead>Required</TableHead>
                    <TableHead>Fulfilled</TableHead>
                    <TableHead>Remaining</TableHead>
                    <TableHead>Multiplier</TableHead>
                    <TableHead>Created</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.pendingTurnovers.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell>
                        {currencySymbol}
                        {t.deposit.amount.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2
                        })}
                      </TableCell>
                      <TableCell>
                        {currencySymbol}
                        {t.requiredAmount.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2
                        })}
                      </TableCell>
                      <TableCell>
                        {currencySymbol}
                        {t.fulfilledAmount.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2
                        })}
                      </TableCell>
                      <TableCell>
                        {currencySymbol}
                        {t.remainingAmount.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2
                        })}
                      </TableCell>
                      <TableCell>{t.multiplier.toFixed(2)}x</TableCell>
                      <TableCell className='text-muted-foreground text-xs'>
                        {new Date(t.createdAt).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {/* Completed */}
        {data.completedTurnovers.length > 0 && (
          <div className='space-y-2'>
            <div className='flex items-center justify-between'>
              <span className='font-semibold'>Completed Turnovers</span>
              <Badge variant='outline'>{data.completedTurnovers.length}</Badge>
            </div>
            <div className='rounded-md border'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Deposit</TableHead>
                    <TableHead>Required</TableHead>
                    <TableHead>Multiplier</TableHead>
                    <TableHead>Completed At</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.completedTurnovers.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell>
                        {currencySymbol}
                        {t.deposit.amount.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2
                        })}
                      </TableCell>
                      <TableCell>
                        {currencySymbol}
                        {t.requiredAmount.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2
                        })}
                      </TableCell>
                      <TableCell>{t.multiplier.toFixed(2)}x</TableCell>
                      <TableCell className='text-muted-foreground text-xs'>
                        {t.completedAt
                          ? new Date(t.completedAt).toLocaleDateString()
                          : '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {data.pendingTurnovers.length === 0 &&
          data.completedTurnovers.length === 0 &&
          data.cancelledTurnovers.length === 0 && (
            <p className='text-muted-foreground text-sm'>
              No turnover records found for this user.
            </p>
          )}
      </CardContent>
    </Card>
  );
}
