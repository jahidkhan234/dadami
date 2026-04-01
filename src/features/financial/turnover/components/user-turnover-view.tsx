'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from '@/components/ui/collapsible';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import type {
  TurnoverAdminRow,
  UserWithTurnovers
} from '@/lib/actions/turnover-admin.actions';
import {
  cancelTurnoverRequirementAction,
  completeTurnoverRequirementAction
} from '@/lib/actions/turnover-admin.actions';
import { copyToClipboard } from '@/lib/copy';
import { TurnoverStatus } from '@prisma/client';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  XCircle
} from 'lucide-react';
import { useState } from 'react';

interface UserTurnoverViewProps {
  data: UserWithTurnovers[];
}

const TurnoverStatusBadge = ({ status }: { status: TurnoverStatus }) => {
  const configs = {
    [TurnoverStatus.PENDING]: {
      icon: Clock,
      className:
        'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950 dark:text-yellow-300 dark:border-yellow-800',
      label: 'Pending'
    },
    [TurnoverStatus.COMPLETED]: {
      icon: CheckCircle2,
      className:
        'bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-300 dark:border-green-800',
      label: 'Completed'
    },
    [TurnoverStatus.CANCELLED]: {
      icon: XCircle,
      className:
        'bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-800',
      label: 'Cancelled'
    }
  };

  const config = configs[status] || configs[TurnoverStatus.PENDING];
  const Icon = config.icon;

  return (
    <Badge
      variant='outline'
      className={`flex items-center gap-1 ${config.className}`}
    >
      <Icon className='h-3 w-3' />
      {config.label}
    </Badge>
  );
};

const TurnoverRow = ({
  turnover,
  showActions = false
}: {
  turnover: TurnoverAdminRow;
  showActions?: boolean;
}) => {
  const currencySymbol = turnover.currency === 'BDT' ? '৳' : '$';

  return (
    <TableRow>
      <TableCell>
        <div className='flex flex-col'>
          <span className='font-semibold'>
            {currencySymbol}
            {turnover.deposit.amount.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
          </span>
          {turnover.deposit.channel && (
            <span className='text-muted-foreground text-xs capitalize'>
              {turnover.deposit.channel.replace(/_/g, ' ')}
            </span>
          )}
        </div>
      </TableCell>
      <TableCell>
        <div className='flex flex-col text-xs'>
          <span>
            Required:{' '}
            <span className='font-semibold'>
              {currencySymbol}
              {turnover.requiredAmount.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </span>
          </span>
          <span>
            Fulfilled:{' '}
            <span>
              {currencySymbol}
              {turnover.fulfilledAmount.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </span>
          </span>
          {turnover.status === TurnoverStatus.PENDING && (
            <span className='font-semibold text-orange-600 dark:text-orange-400'>
              Remaining: {currencySymbol}
              {turnover.remainingAmount.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </span>
          )}
        </div>
      </TableCell>
      <TableCell>
        <div className='flex flex-col text-xs'>
          <span className='font-semibold'>
            {turnover.distinctEventsCount} / {turnover.minDistinctEvents}
          </span>
          <span className='text-muted-foreground'>Live Matches</span>
          {turnover.eventsRemaining > 0 && (
            <span className='text-amber-600 dark:text-amber-400'>
              {turnover.eventsRemaining} more
            </span>
          )}
        </div>
      </TableCell>
      <TableCell>
        <span className='font-mono'>{turnover.multiplier.toFixed(2)}x</span>
      </TableCell>
      <TableCell>
        <TurnoverStatusBadge status={turnover.status} />
      </TableCell>
      <TableCell className='text-muted-foreground text-xs'>
        {new Date(turnover.createdAt).toLocaleDateString()}
        <br />
        <span className='text-xs'>
          {new Date(turnover.createdAt).toLocaleTimeString()}
        </span>
      </TableCell>
      {showActions && (
        <TableCell>
          <div className='flex flex-wrap justify-end gap-1'>
            <Button
              type='button'
              size='sm'
              className='h-7 text-xs'
              variant='outline'
              onClick={() =>
                copyToClipboard(turnover.id, 'Turnover ID copied to clipboard')
              }
            >
              <Copy className='h-3 w-3' />
              Copy ID
            </Button>
            <Button
              type='button'
              size='sm'
              className='h-7 text-xs'
              variant='default'
              onClick={async () => {
                const formData = new FormData();
                formData.append('id', turnover.id);
                try {
                  await completeTurnoverRequirementAction(formData);
                } catch {
                  // ignore; revalidatePath in action will refresh table
                }
              }}
            >
              <CheckCircle2 className='h-3 w-3' />
              Completed
            </Button>
            <Button
              type='button'
              size='sm'
              className='h-7 text-xs'
              variant='destructive'
              onClick={async () => {
                const formData = new FormData();
                formData.append('id', turnover.id);
                formData.append('reason', '');
                try {
                  await cancelTurnoverRequirementAction(formData);
                } catch {
                  // ignore; revalidatePath in action will refresh table
                }
              }}
            >
              <XCircle className='h-3 w-3' />
              Cancel
            </Button>
          </div>
        </TableCell>
      )}
      {turnover.completedAt && (
        <TableCell className='text-muted-foreground text-xs'>
          {new Date(turnover.completedAt).toLocaleDateString()}
        </TableCell>
      )}
    </TableRow>
  );
};

const UserSection = ({
  user,
  isExpanded,
  onToggle
}: {
  user: UserWithTurnovers;
  isExpanded: boolean;
  onToggle: () => void;
}) => {
  const currencySymbol = '৳'; // Default to BDT

  return (
    <Collapsible open={isExpanded} onOpenChange={onToggle}>
      <CollapsibleTrigger asChild>
        <Button
          variant='ghost'
          className='hover:bg-muted/50 w-full justify-between px-4'
        >
          <div className='flex items-center gap-3'>
            {isExpanded ? (
              <ChevronDown className='h-4 w-4' />
            ) : (
              <ChevronRight className='h-4 w-4' />
            )}
            <div className='flex flex-col items-start'>
              <span className='font-semibold'>{user.userName || 'N/A'}</span>
              <span className='text-muted-foreground text-sm'>
                @{user.username || 'N/A'}
                {user.email && ` • ${user.email}`}
              </span>
            </div>
          </div>
          <div className='flex items-center gap-4'>
            <div className='flex items-center gap-2 text-sm'>
              <Clock className='h-4 w-4 text-yellow-600' />
              <span className='font-medium'>
                {user.totalPendingCount} Pending
              </span>
              {user.totalPendingAmount > 0 && (
                <span className='text-muted-foreground'>
                  ({currencySymbol}
                  {user.totalPendingAmount.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}
                  )
                </span>
              )}
            </div>
            <div className='flex items-center gap-2 text-sm'>
              <CheckCircle2 className='h-4 w-4 text-green-600' />
              <span className='font-medium'>
                {user.totalCompletedCount} Completed
              </span>
            </div>
            {user.totalCancelledCount > 0 && (
              <div className='flex items-center gap-2 text-sm'>
                <XCircle className='h-4 w-4 text-red-600' />
                <span className='font-medium'>
                  {user.totalCancelledCount} Cancelled
                </span>
              </div>
            )}
          </div>
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className='space-y-4 p-4 pt-0'>
          {/* Pending Turnovers */}
          {user.pendingTurnovers.length > 0 && (
            <div className='space-y-2'>
              <div className='flex items-center gap-2'>
                <Clock className='h-4 w-4 text-yellow-600' />
                <h4 className='font-semibold'>Pending Turnovers</h4>
                <Badge
                  variant='outline'
                  className='bg-yellow-50 text-yellow-700'
                >
                  {user.pendingTurnovers.length}
                </Badge>
              </div>
              <div className='rounded-md border'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Deposit</TableHead>
                      <TableHead>Turnover</TableHead>
                      <TableHead>Live Matches</TableHead>
                      <TableHead>Multiplier</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {user.pendingTurnovers.map((turnover) => (
                      <TurnoverRow
                        key={turnover.id}
                        turnover={turnover}
                        showActions
                      />
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* Completed Turnovers */}
          {user.completedTurnovers.length > 0 && (
            <div className='space-y-2'>
              <div className='flex items-center gap-2'>
                <CheckCircle2 className='h-4 w-4 text-green-600' />
                <h4 className='font-semibold'>Completed Turnovers</h4>
                <Badge variant='outline' className='bg-green-50 text-green-700'>
                  {user.completedTurnovers.length}
                </Badge>
              </div>
              <div className='rounded-md border'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Deposit</TableHead>
                      <TableHead>Turnover</TableHead>
                      <TableHead>Live Matches</TableHead>
                      <TableHead>Multiplier</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead>Completed</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {user.completedTurnovers.map((turnover) => (
                      <TurnoverRow key={turnover.id} turnover={turnover} />
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* Cancelled Turnovers */}
          {user.cancelledTurnovers.length > 0 && (
            <div className='space-y-2'>
              <div className='flex items-center gap-2'>
                <XCircle className='h-4 w-4 text-red-600' />
                <h4 className='font-semibold'>Cancelled Turnovers</h4>
                <Badge variant='outline' className='bg-red-50 text-red-700'>
                  {user.cancelledTurnovers.length}
                </Badge>
              </div>
              <div className='rounded-md border'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Deposit</TableHead>
                      <TableHead>Turnover</TableHead>
                      <TableHead>Multiplier</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead>Reason</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {user.cancelledTurnovers.map((turnover) => (
                      <TableRow key={turnover.id}>
                        <TableCell>
                          <div className='flex flex-col'>
                            <span className='font-semibold'>
                              {currencySymbol}
                              {turnover.deposit.amount.toLocaleString(
                                undefined,
                                {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2
                                }
                              )}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className='flex flex-col text-xs'>
                            <span>
                              Required:{' '}
                              <span className='font-semibold'>
                                {currencySymbol}
                                {turnover.requiredAmount.toLocaleString(
                                  undefined,
                                  {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                  }
                                )}
                              </span>
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className='font-mono'>
                            {turnover.multiplier.toFixed(2)}x
                          </span>
                        </TableCell>
                        <TableCell>
                          <TurnoverStatusBadge status={turnover.status} />
                        </TableCell>
                        <TableCell className='text-muted-foreground text-xs'>
                          {new Date(turnover.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell className='text-muted-foreground text-xs'>
                          {turnover.cancelledReason || 'N/A'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {user.pendingTurnovers.length === 0 &&
            user.completedTurnovers.length === 0 &&
            user.cancelledTurnovers.length === 0 && (
              <div className='text-muted-foreground rounded-md border p-4 text-center'>
                No turnovers found for this user
              </div>
            )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
};

export function UserTurnoverView({ data }: UserTurnoverViewProps) {
  const [expandedUsers, setExpandedUsers] = useState<Set<string>>(new Set());

  const toggleUser = (userId: string) => {
    const newSet = new Set(expandedUsers);
    if (newSet.has(userId)) {
      newSet.delete(userId);
    } else {
      newSet.add(userId);
    }
    setExpandedUsers(newSet);
  };

  if (data.length === 0) {
    return (
      <Card>
        <CardContent className='text-muted-foreground py-8 text-center'>
          No users with turnovers found
        </CardContent>
      </Card>
    );
  }

  return (
    <ScrollArea className='h-[calc(100dvh-150px)]'>
      <div className='space-y-2'>
        {data.map((user) => {
          const isExpanded = expandedUsers.has(user.userId);

          return (
            <div key={user.userId} className='rounded-md border p-2'>
              <UserSection
                user={user}
                isExpanded={isExpanded}
                onToggle={() => toggleUser(user.userId)}
              />
            </div>
          );
        })}
      </div>
    </ScrollArea>
  );
}
