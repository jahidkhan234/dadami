'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from '@/components/ui/collapsible';
import { Separator } from '@/components/ui/separator';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { TurnoverStatus } from '@prisma/client';
import {
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  Clock,
  Users,
  DollarSign,
  TrendingUp
} from 'lucide-react';
import { useState } from 'react';
import type {
  ParentUserWithChildren,
  TurnoverAdminRow
} from '@/lib/actions/turnover-admin.actions';

interface ParentTurnoverViewProps {
  data: ParentUserWithChildren[];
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
      icon: Clock,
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

const TurnoverRow = ({ turnover }: { turnover: TurnoverAdminRow }) => {
  const currencySymbol = turnover.currency === 'BDT' ? '৳' : '$';

  return (
    <TableRow>
      <TableCell className='font-medium'>
        <div className='flex flex-col'>
          <span>{turnover.userName || 'N/A'}</span>
          <span className='text-muted-foreground text-xs'>
            @{turnover.username || 'N/A'}
          </span>
        </div>
      </TableCell>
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
        <span className='font-mono'>{turnover.multiplier.toFixed(2)}x</span>
      </TableCell>
      <TableCell>
        <TurnoverStatusBadge status={turnover.status} />
      </TableCell>
      <TableCell className='text-muted-foreground text-xs'>
        {new Date(turnover.createdAt).toLocaleDateString()}
      </TableCell>
    </TableRow>
  );
};

const ChildSection = ({
  child,
  isExpanded,
  onToggle
}: {
  child: ParentUserWithChildren['children'][0];
  isExpanded: boolean;
  onToggle: () => void;
}) => {
  const currencySymbol = '৳'; // Default to BDT

  return (
    <Collapsible open={isExpanded} onOpenChange={onToggle}>
      <CollapsibleTrigger asChild>
        <Button
          variant='ghost'
          className='hover:bg-muted/50 w-full justify-between p-4'
        >
          <div className='flex items-center gap-3'>
            {isExpanded ? (
              <ChevronDown className='h-4 w-4' />
            ) : (
              <ChevronRight className='h-4 w-4' />
            )}
            <div className='flex flex-col items-start'>
              <span className='font-semibold'>{child.childName || 'N/A'}</span>
              <span className='text-muted-foreground text-sm'>
                @{child.childUsername || 'N/A'}
              </span>
            </div>
          </div>
          <div className='flex items-center gap-4'>
            <div className='flex items-center gap-2 text-sm'>
              <Clock className='h-4 w-4 text-yellow-600' />
              <span className='font-medium'>
                {child.pendingTurnovers.length} Pending
              </span>
              {child.totalPendingAmount > 0 && (
                <span className='text-muted-foreground'>
                  ({currencySymbol}
                  {child.totalPendingAmount.toLocaleString(undefined, {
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
                {child.completedTurnovers.length} Completed
              </span>
            </div>
          </div>
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className='space-y-4 p-4 pt-0'>
          {/* Pending Turnovers */}
          {child.pendingTurnovers.length > 0 && (
            <div className='space-y-2'>
              <div className='flex items-center gap-2'>
                <Clock className='h-4 w-4 text-yellow-600' />
                <h4 className='font-semibold'>Pending Turnovers</h4>
                <Badge
                  variant='outline'
                  className='bg-yellow-50 text-yellow-700'
                >
                  {child.pendingTurnovers.length}
                </Badge>
              </div>
              <div className='rounded-md border'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Deposit</TableHead>
                      <TableHead>Turnover</TableHead>
                      <TableHead>Multiplier</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Created</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {child.pendingTurnovers.map((turnover) => (
                      <TurnoverRow key={turnover.id} turnover={turnover} />
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* Completed Turnovers */}
          {child.completedTurnovers.length > 0 && (
            <div className='space-y-2'>
              <div className='flex items-center gap-2'>
                <CheckCircle2 className='h-4 w-4 text-green-600' />
                <h4 className='font-semibold'>Completed Turnovers</h4>
                <Badge variant='outline' className='bg-green-50 text-green-700'>
                  {child.completedTurnovers.length}
                </Badge>
              </div>
              <div className='rounded-md border'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Deposit</TableHead>
                      <TableHead>Turnover</TableHead>
                      <TableHead>Multiplier</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Completed</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {child.completedTurnovers.map((turnover) => (
                      <TurnoverRow key={turnover.id} turnover={turnover} />
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {child.pendingTurnovers.length === 0 &&
            child.completedTurnovers.length === 0 && (
              <div className='text-muted-foreground rounded-md border p-4 text-center'>
                No turnovers found for this user
              </div>
            )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
};

export function ParentTurnoverView({ data }: ParentTurnoverViewProps) {
  const [expandedParents, setExpandedParents] = useState<Set<string>>(
    new Set()
  );
  const [expandedChildren, setExpandedChildren] = useState<
    Map<string, Set<string>>
  >(new Map());

  const toggleParent = (parentId: string) => {
    const newSet = new Set(expandedParents);
    if (newSet.has(parentId)) {
      newSet.delete(parentId);
    } else {
      newSet.add(parentId);
    }
    setExpandedParents(newSet);
  };

  const toggleChild = (parentId: string, childId: string) => {
    const newMap = new Map(expandedChildren);
    const parentChildren = newMap.get(parentId) || new Set<string>();
    if (parentChildren.has(childId)) {
      parentChildren.delete(childId);
    } else {
      parentChildren.add(childId);
    }
    newMap.set(parentId, parentChildren);
    setExpandedChildren(newMap);
  };

  if (data.length === 0) {
    return (
      <Card>
        <CardContent className='text-muted-foreground py-8 text-center'>
          No parent users with referrals found
        </CardContent>
      </Card>
    );
  }

  return (
    <div className='space-y-4'>
      <div className='grid gap-4 md:grid-cols-3'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Total Parents</CardTitle>
            <Users className='text-muted-foreground h-4 w-4' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{data.length}</div>
            <p className='text-muted-foreground text-xs'>
              Users with referrals
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Pending Turnovers
            </CardTitle>
            <Clock className='h-4 w-4 text-yellow-600' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold text-yellow-600'>
              {data.reduce(
                (sum, parent) => sum + parent.totalPendingTurnovers,
                0
              )}
            </div>
            <p className='text-muted-foreground text-xs'>Across all children</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Completed Turnovers
            </CardTitle>
            <CheckCircle2 className='h-4 w-4 text-green-600' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold text-green-600'>
              {data.reduce(
                (sum, parent) => sum + parent.totalCompletedTurnovers,
                0
              )}
            </div>
            <p className='text-muted-foreground text-xs'>
              Successfully completed
            </p>
          </CardContent>
        </Card>
      </div>

      <div className='space-y-4'>
        {data.map((parent) => {
          const isParentExpanded = expandedParents.has(parent.parentId);
          const parentChildrenExpanded =
            expandedChildren.get(parent.parentId) || new Set<string>();

          return (
            <Card key={parent.parentId} className='overflow-hidden'>
              <Collapsible
                open={isParentExpanded}
                onOpenChange={() => toggleParent(parent.parentId)}
              >
                <CollapsibleTrigger asChild>
                  <CardHeader className='hover:bg-muted/50 cursor-pointer'>
                    <div className='flex items-center justify-between'>
                      <div className='flex items-center gap-3'>
                        {isParentExpanded ? (
                          <ChevronDown className='h-5 w-5' />
                        ) : (
                          <ChevronRight className='h-5 w-5' />
                        )}
                        <div className='flex flex-col'>
                          <CardTitle className='text-lg'>
                            {parent.parentName || 'N/A'}
                          </CardTitle>
                          <CardDescription>
                            @{parent.parentUsername || 'N/A'} •{' '}
                            {parent.parentEmail || 'N/A'}
                          </CardDescription>
                        </div>
                      </div>
                      <div className='flex items-center gap-4'>
                        <div className='flex items-center gap-2'>
                          <Users className='text-muted-foreground h-4 w-4' />
                          <span className='text-sm font-medium'>
                            {parent.totalChildren} Children
                          </span>
                        </div>
                        <div className='flex items-center gap-2'>
                          <Clock className='h-4 w-4 text-yellow-600' />
                          <span className='text-sm font-medium'>
                            {parent.totalPendingTurnovers} Pending
                          </span>
                        </div>
                        <div className='flex items-center gap-2'>
                          <CheckCircle2 className='h-4 w-4 text-green-600' />
                          <span className='text-sm font-medium'>
                            {parent.totalCompletedTurnovers} Completed
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <CardContent className='pt-0'>
                    <Separator className='mb-4' />
                    <div className='space-y-2'>
                      {parent.children.length === 0 ? (
                        <div className='text-muted-foreground rounded-md border p-4 text-center'>
                          No children found for this parent
                        </div>
                      ) : (
                        parent.children.map((child) => (
                          <Card
                            key={child.childId}
                            className='border-l-primary border-l-4'
                          >
                            <ChildSection
                              child={child}
                              isExpanded={parentChildrenExpanded.has(
                                child.childId
                              )}
                              onToggle={() =>
                                toggleChild(parent.parentId, child.childId)
                              }
                            />
                          </Card>
                        ))
                      )}
                    </div>
                  </CardContent>
                </CollapsibleContent>
              </Collapsible>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
