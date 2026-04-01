'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TransactionStatus, TransactionType } from '@prisma/client';
import { format } from 'date-fns';
import {
  Activity,
  ArrowDown,
  ArrowUp,
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  DollarSign,
  FileText,
  Hash,
  History,
  Info,
  Link2,
  Shield,
  TrendingDown,
  TrendingUp,
  User,
  XCircle,
  AlertTriangle
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

interface DepositDetailsContentProps {
  deposit: any;
  relatedTransactions: any[];
  userRecentTransactions: any[];
  auditLogs: any[];
}

const getStatusConfig = (status: TransactionStatus) => {
  const configs = {
    [TransactionStatus.SUCCESS]: {
      icon: CheckCircle2,
      color:
        'text-green-700 bg-green-50 border-green-200 dark:text-green-400 dark:bg-green-950 dark:border-green-800',
      label: 'Success'
    },
    [TransactionStatus.PENDING]: {
      icon: Clock,
      color:
        'text-yellow-700 bg-yellow-50 border-yellow-200 dark:text-yellow-400 dark:bg-yellow-950 dark:border-yellow-800',
      label: 'Pending'
    },
    [TransactionStatus.FAILED]: {
      icon: XCircle,
      color:
        'text-red-700 bg-red-50 border-red-200 dark:text-red-400 dark:bg-red-950 dark:border-red-800',
      label: 'Failed'
    },
    [TransactionStatus.CANCELLED]: {
      icon: XCircle,
      color:
        'text-gray-700 bg-gray-50 border-gray-200 dark:text-gray-400 dark:bg-gray-950 dark:border-gray-800',
      label: 'Cancelled'
    },
    [TransactionStatus.REVERSED]: {
      icon: ArrowDown,
      color:
        'text-blue-700 bg-blue-50 border-blue-200 dark:text-blue-400 dark:bg-blue-950 dark:border-blue-800',
      label: 'Reversed'
    }
  };
  return configs[status] || configs[TransactionStatus.PENDING];
};

const getTransactionTypeColor = (type: TransactionType) => {
  const positiveTypes = [
    TransactionType.DEPOSIT,
    TransactionType.WIN,
    TransactionType.JACKPOT,
    TransactionType.BONUS,
    TransactionType.REFUND
  ];
  return positiveTypes.includes(type) ? 'text-green-600' : 'text-red-600';
};

const getSeverityColor = (severity: string) => {
  const colors = {
    CRITICAL: 'bg-red-100 text-red-800 border-red-200',
    HIGH: 'bg-orange-100 text-orange-800 border-orange-200',
    MEDIUM: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    LOW: 'bg-blue-100 text-blue-800 border-blue-200'
  };
  return colors[severity as keyof typeof colors] || colors.LOW;
};

export function DepositDetailsContent({
  deposit,
  relatedTransactions,
  userRecentTransactions,
  auditLogs
}: DepositDetailsContentProps) {
  const statusConfig = getStatusConfig(deposit.status);
  const StatusIcon = statusConfig.icon;
  const currency = deposit.user?.currency || 'BDT';
  const currencySymbol = currency === 'BDT' ? '৳' : '$';

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const formatAmount = (amount: number) => {
    return amount.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  return (
    <div className='space-y-6'>
      {/* Main Deposit Info Cards */}
      <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Amount</CardTitle>
            <DollarSign className='text-muted-foreground h-4 w-4' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>
              {currencySymbol}
              {formatAmount(deposit.amount)}
            </div>
            <p className='text-muted-foreground text-xs'>{currency}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Status</CardTitle>
            <StatusIcon className='text-muted-foreground h-4 w-4' />
          </CardHeader>
          <CardContent>
            <Badge variant='outline' className={`${statusConfig.color} border`}>
              {statusConfig.label}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Created</CardTitle>
            <Calendar className='text-muted-foreground h-4 w-4' />
          </CardHeader>
          <CardContent>
            <div className='text-sm font-medium'>
              {format(new Date(deposit.createdAt), 'MMM dd, yyyy')}
            </div>
            <p className='text-muted-foreground text-xs'>
              {format(new Date(deposit.createdAt), 'hh:mm a')}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Transaction ID
            </CardTitle>
            <Hash className='text-muted-foreground h-4 w-4' />
          </CardHeader>
          <CardContent>
            <div className='flex items-center gap-2'>
              <span className='font-mono text-sm'>
                {deposit.trxId || deposit.id.slice(0, 8)}
              </span>
              <Button
                variant='ghost'
                size='sm'
                className='h-6 w-6 p-0'
                onClick={() =>
                  handleCopy(deposit.trxId || deposit.id, 'Transaction ID')
                }
              >
                <Copy className='h-3 w-3' />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs Section */}
      <Tabs defaultValue='details' className='space-y-4'>
        <TabsList>
          <TabsTrigger value='details'>
            <FileText className='mr-2 h-4 w-4' />
            Transaction Details
          </TabsTrigger>
          <TabsTrigger value='related'>
            <Link2 className='mr-2 h-4 w-4' />
            Related Transactions
            {relatedTransactions.length > 0 && (
              <Badge variant='secondary' className='ml-2'>
                {relatedTransactions.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value='activity'>
            <Activity className='mr-2 h-4 w-4' />
            User Activity
          </TabsTrigger>
          <TabsTrigger value='audit'>
            <Shield className='mr-2 h-4 w-4' />
            Audit Trail
            {auditLogs.length > 0 && (
              <Badge variant='secondary' className='ml-2'>
                {auditLogs.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        {/* Transaction Details Tab */}
        <TabsContent value='details' className='space-y-4'>
          <div className='grid gap-4 md:grid-cols-2'>
            {/* Transaction Info */}
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'>
                  <Info className='h-5 w-5' />
                  Transaction Information
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                <div className='flex justify-between'>
                  <span className='text-muted-foreground text-sm'>Type</span>
                  <Badge variant='outline'>{deposit.type}</Badge>
                </div>
                <div className='flex justify-between'>
                  <span className='text-muted-foreground text-sm'>Status</span>
                  <Badge variant='outline' className={statusConfig.color}>
                    <StatusIcon className='mr-1 h-3 w-3' />
                    {statusConfig.label}
                  </Badge>
                </div>
                <div className='flex justify-between'>
                  <span className='text-muted-foreground text-sm'>Channel</span>
                  <span className='text-sm font-medium'>
                    {deposit.channel || 'N/A'}
                  </span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-muted-foreground text-sm'>
                    Reference ID
                  </span>
                  <div className='flex items-center gap-2'>
                    <span className='font-mono text-sm'>
                      {deposit.referenceId || 'N/A'}
                    </span>
                    {deposit.referenceId && (
                      <Button
                        variant='ghost'
                        size='sm'
                        className='h-6 w-6 p-0'
                        onClick={() =>
                          handleCopy(deposit.referenceId, 'Reference ID')
                        }
                      >
                        <Copy className='h-3 w-3' />
                      </Button>
                    )}
                  </div>
                </div>
                {deposit.providerTxnId && (
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground text-sm'>
                      Provider Txn ID
                    </span>
                    <div className='flex items-center gap-2'>
                      <span className='font-mono text-sm'>
                        {deposit.providerTxnId}
                      </span>
                      <Button
                        variant='ghost'
                        size='sm'
                        className='h-6 w-6 p-0'
                        onClick={() =>
                          handleCopy(
                            deposit.providerTxnId,
                            'Provider Transaction ID'
                          )
                        }
                      >
                        <Copy className='h-3 w-3' />
                      </Button>
                    </div>
                  </div>
                )}
                {deposit.description && (
                  <div className='flex flex-col gap-2'>
                    <span className='text-muted-foreground text-sm'>
                      Description
                    </span>
                    <p className='text-sm'>{deposit.description}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Amount Details */}
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'>
                  <DollarSign className='h-5 w-5' />
                  Amount Details
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                <div className='flex justify-between'>
                  <span className='text-muted-foreground text-sm'>Amount</span>
                  <span
                    className={`text-lg font-bold ${getTransactionTypeColor(deposit.type)}`}
                  >
                    {currencySymbol}
                    {formatAmount(deposit.amount)}
                  </span>
                </div>
                {deposit.fee && (
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground text-sm'>Fee</span>
                    <span className='text-sm font-medium'>
                      {currencySymbol}
                      {formatAmount(deposit.fee)}
                    </span>
                  </div>
                )}
                {deposit.netAmount && (
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground text-sm'>
                      Net Amount
                    </span>
                    <span className='text-sm font-medium'>
                      {currencySymbol}
                      {formatAmount(deposit.netAmount)}
                    </span>
                  </div>
                )}
                {deposit.commissionAmount && (
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground text-sm'>
                      Commission
                    </span>
                    <span className='text-sm font-medium'>
                      {currencySymbol}
                      {formatAmount(deposit.commissionAmount)}
                    </span>
                  </div>
                )}
                {deposit.commissionRate && (
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground text-sm'>
                      Commission Rate
                    </span>
                    <span className='text-sm font-medium'>
                      {deposit.commissionRate} bps
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* User Info */}
            {deposit.user && (
              <Card>
                <CardHeader>
                  <CardTitle className='flex items-center gap-2'>
                    <User className='h-5 w-5' />
                    User Information
                  </CardTitle>
                </CardHeader>
                <CardContent className='space-y-4'>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground text-sm'>Name</span>
                    <Link
                      href={`/dashboard/users/${deposit.user.id}`}
                      className='text-sm font-medium hover:underline'
                    >
                      {deposit.user.name}
                    </Link>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground text-sm'>
                      Username
                    </span>
                    <span className='text-sm font-medium'>
                      @{deposit.user.username}
                    </span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground text-sm'>Email</span>
                    <div className='flex items-center gap-2'>
                      <span className='text-sm font-medium'>
                        {deposit.user.email}
                      </span>
                      <Button
                        variant='ghost'
                        size='sm'
                        className='h-6 w-6 p-0'
                        onClick={() => handleCopy(deposit.user.email, 'Email')}
                      >
                        <Copy className='h-3 w-3' />
                      </Button>
                    </div>
                  </div>
                  {deposit.user.wallet && (
                    <div className='flex justify-between'>
                      <span className='text-muted-foreground text-sm'>
                        Wallet Balance
                      </span>
                      <span className='text-sm font-medium'>
                        {currencySymbol}
                        {formatAmount(
                          deposit.user.wallet.balance?.toNumber?.() ||
                            deposit.user.wallet.balance ||
                            0
                        )}
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Timestamps */}
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'>
                  <Clock className='h-5 w-5' />
                  Timestamps
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                <div className='flex flex-col gap-1'>
                  <span className='text-muted-foreground text-sm'>Created</span>
                  <span className='text-sm font-medium'>
                    {format(new Date(deposit.createdAt), 'PPpp')}
                  </span>
                </div>
                <div className='flex flex-col gap-1'>
                  <span className='text-muted-foreground text-sm'>Updated</span>
                  <span className='text-sm font-medium'>
                    {format(new Date(deposit.updatedAt), 'PPpp')}
                  </span>
                </div>
                {deposit.processedAt && (
                  <div className='flex flex-col gap-1'>
                    <span className='text-muted-foreground text-sm'>
                      Processed
                    </span>
                    <span className='text-sm font-medium'>
                      {format(new Date(deposit.processedAt), 'PPpp')}
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Metadata */}
          {deposit.metadata && (
            <Card>
              <CardHeader>
                <CardTitle>Metadata</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className='bg-muted rounded-lg p-4 text-xs'>
                  {JSON.stringify(deposit.metadata, null, 2)}
                </pre>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Related Transactions Tab */}
        <TabsContent value='related' className='space-y-4'>
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <Link2 className='h-5 w-5' />
                Related Transactions
                <Badge variant='secondary'>{relatedTransactions.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {relatedTransactions.length === 0 ? (
                <div className='text-muted-foreground py-8 text-center'>
                  No related transactions found
                </div>
              ) : (
                <div className='space-y-3'>
                  {relatedTransactions.map((tx) => (
                    <div
                      key={tx.id}
                      className='border-border rounded-lg border p-4'
                    >
                      <div className='flex items-center justify-between'>
                        <div className='flex items-center gap-3'>
                          {tx.type === TransactionType.DEPOSIT ||
                          tx.type === TransactionType.WIN ||
                          tx.type === TransactionType.BONUS ? (
                            <TrendingUp className='h-5 w-5 text-green-600' />
                          ) : (
                            <TrendingDown className='h-5 w-5 text-red-600' />
                          )}
                          <div>
                            <div className='flex items-center gap-2'>
                              <span className='font-medium'>{tx.type}</span>
                              <Badge variant='outline' className='text-xs'>
                                {tx.status}
                              </Badge>
                            </div>
                            <p className='text-muted-foreground text-xs'>
                              {format(new Date(tx.createdAt), 'PPpp')}
                            </p>
                          </div>
                        </div>
                        <div className='text-right'>
                          <span
                            className={`font-bold ${getTransactionTypeColor(tx.type)}`}
                          >
                            {tx.type === TransactionType.DEPOSIT ||
                            tx.type === TransactionType.WIN ||
                            tx.type === TransactionType.BONUS
                              ? '+'
                              : '-'}
                            {currencySymbol}
                            {formatAmount(tx.amount)}
                          </span>
                          <Link
                            href={`/dashboard/transactions?search=${tx.id}`}
                            className='text-muted-foreground hover:text-foreground block text-xs'
                          >
                            View →
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* User Activity Timeline Tab */}
        <TabsContent value='activity' className='space-y-4'>
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <Activity className='h-5 w-5' />
                User Activity Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              {userRecentTransactions.length === 0 ? (
                <div className='text-muted-foreground py-8 text-center'>
                  No recent activity found
                </div>
              ) : (
                <div className='relative'>
                  {/* Timeline line */}
                  <div className='bg-border absolute top-0 left-4 h-full w-0.5' />

                  <div className='space-y-6'>
                    {userRecentTransactions.map((tx, index) => {
                      const isPositive =
                        tx.type === TransactionType.DEPOSIT ||
                        tx.type === TransactionType.WIN ||
                        tx.type === TransactionType.BONUS ||
                        tx.type === TransactionType.REFUND;

                      return (
                        <div key={tx.id} className='relative flex gap-4'>
                          {/* Timeline dot */}
                          <div
                            className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 ${
                              isPositive
                                ? 'border-green-500 bg-green-50 dark:bg-green-950'
                                : 'border-red-500 bg-red-50 dark:bg-red-950'
                            }`}
                          >
                            {isPositive ? (
                              <ArrowUp className='h-4 w-4 text-green-600' />
                            ) : (
                              <ArrowDown className='h-4 w-4 text-red-600' />
                            )}
                          </div>

                          {/* Content */}
                          <div className='flex-1 space-y-1 pb-6'>
                            <div className='flex items-center justify-between'>
                              <div>
                                <span className='font-medium'>{tx.type}</span>
                                <Badge
                                  variant='outline'
                                  className='ml-2 text-xs'
                                >
                                  {tx.status}
                                </Badge>
                              </div>
                              <span
                                className={`font-bold ${getTransactionTypeColor(tx.type)}`}
                              >
                                {isPositive ? '+' : '-'}
                                {currencySymbol}
                                {formatAmount(tx.amount)}
                              </span>
                            </div>
                            <p className='text-muted-foreground text-xs'>
                              {format(new Date(tx.createdAt), 'PPpp')}
                            </p>
                            {tx.description && (
                              <p className='text-muted-foreground text-sm'>
                                {tx.description}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Audit Trail Tab */}
        <TabsContent value='audit' className='space-y-4'>
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <Shield className='h-5 w-5' />
                Audit Trail
                <Badge variant='secondary'>{auditLogs.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {auditLogs.length === 0 ? (
                <div className='text-muted-foreground py-8 text-center'>
                  No audit logs found for this deposit
                </div>
              ) : (
                <div className='space-y-4'>
                  {auditLogs.map((log, index) => (
                    <div
                      key={log.id}
                      className='border-border rounded-lg border p-4'
                    >
                      <div className='flex items-start justify-between'>
                        <div className='flex items-start gap-3'>
                          <div
                            className={`flex h-8 w-8 items-center justify-center rounded-full ${getSeverityColor(log.severity)}`}
                          >
                            <History className='h-4 w-4' />
                          </div>
                          <div className='flex-1 space-y-1'>
                            <div className='flex items-center gap-2'>
                              <span className='font-medium'>{log.action}</span>
                              <Badge
                                variant='outline'
                                className={getSeverityColor(log.severity)}
                              >
                                {log.severity}
                              </Badge>
                            </div>
                            {log.description && (
                              <p className='text-muted-foreground text-sm'>
                                {log.description}
                              </p>
                            )}
                            <div className='text-muted-foreground flex items-center gap-4 text-xs'>
                              <span>
                                {format(new Date(log.createdAt), 'PPpp')}
                              </span>
                              {log.user && <span>by {log.user.name}</span>}
                              {log.ipAddress && (
                                <span className='font-mono'>
                                  IP: {log.ipAddress}
                                </span>
                              )}
                            </div>
                            {log.oldValues || log.newValues ? (
                              <div className='bg-muted mt-3 grid gap-2 rounded-lg p-3 text-xs'>
                                {log.oldValues && (
                                  <div>
                                    <span className='font-medium text-red-600'>
                                      Old:
                                    </span>{' '}
                                    <pre className='mt-1'>
                                      {JSON.stringify(log.oldValues, null, 2)}
                                    </pre>
                                  </div>
                                )}
                                {log.newValues && (
                                  <div>
                                    <span className='font-medium text-green-600'>
                                      New:
                                    </span>{' '}
                                    <pre className='mt-1'>
                                      {JSON.stringify(log.newValues, null, 2)}
                                    </pre>
                                  </div>
                                )}
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
