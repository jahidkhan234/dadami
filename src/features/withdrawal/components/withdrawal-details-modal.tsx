'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getWithdrawalDetails } from '@/lib/actions/withdrawal.actions';
import { formatCurrency } from '@/lib/utils';
import { Channel, DisputeStatus, WithdrawalStatus } from '@prisma/client';
import {
  IconAlertCircle,
  IconBuildingBank,
  IconCalendar,
  IconCheck,
  IconClock,
  IconCreditCard,
  IconDeviceMobile,
  IconRefresh,
  IconUser,
  IconWallet,
  IconX
} from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface WithdrawalDetails {
  id: string;
  amount: number;
  channel: Channel;
  status: WithdrawalStatus;
  userAccountNumber: string;
  userAccountName: string;
  bankName: string | null;
  createdAt: Date;
  assignedAt: Date | null;
  processedAt: Date | null;
  agentConfirmedAt: Date | null;
  agentNotes: string | null;
  disputeReason: string | null;
  disputeStatus: DisputeStatus;
  disputeCreatedAt: Date | null;
  disputeResolvedAt: Date | null;
  user: {
    id: string;
    name: string | null;
    username: string | null;
    email: string | null;
    phone: string | null;
    wallet: {
      balance: number;
      totalWithdrawn: number;
    } | null;
  };
  assignedAgent: {
    id: string;
    name: string | null;
    username: string | null;
    agentProfile: {
      agentWallet: {
        principalBalance: number;
        commissionBalance: number;
      };
    } | null;
  } | null;
  assignedByAdmin: {
    id: string;
    name: string | null;
    username: string | null;
  } | null;
  resolvedByAdmin: {
    id: string;
    name: string | null;
    username: string | null;
  } | null;
  disputeLog: Array<{
    id: string;
    action: string;
    reason: string;
    createdAt: Date;
    createdBy: {
      id: string;
      name: string | null;
      username: string | null;
    };
  }>;
}

interface Transaction {
  id: string;
  amount: number;
  status: string;
  description: string | null;
  createdAt: Date;
  processedAt: Date | null;
  metadata: any;
}

interface WithdrawalDetailsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  withdrawalId: string;
}

export function WithdrawalDetailsModal({
  open,
  onOpenChange,
  withdrawalId
}: WithdrawalDetailsModalProps) {
  const [withdrawal, setWithdrawal] = useState<WithdrawalDetails | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);

  const loadWithdrawalDetails = async () => {
    if (!withdrawalId) return;

    setLoading(true);
    try {
      const result = await getWithdrawalDetails(withdrawalId);
      if (result.success && result.data) {
        setWithdrawal(result.data.withdrawal);
        setTransactions(result.data.transactions);
      } else {
        toast.error('Failed to load withdrawal details');
      }
    } catch (error) {
      toast.error('Failed to load withdrawal details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && withdrawalId) {
      loadWithdrawalDetails();
    }
  }, [open, withdrawalId]);

  const getStatusIcon = (status: WithdrawalStatus) => {
    switch (status) {
      case 'COMPLETED':
        return <IconCheck className='h-4 w-4 text-green-600' />;
      case 'PENDING':
      case 'ASSIGNED':
      case 'PROCESSING':
        return <IconClock className='h-4 w-4 text-yellow-600' />;
      case 'FAILED':
      case 'CANCELLED':
        return <IconX className='h-4 w-4 text-red-600' />;
      case 'DISPUTED':
        return <IconAlertCircle className='h-4 w-4 text-orange-600' />;
      default:
        return <IconClock className='h-4 w-4 text-gray-600' />;
    }
  };

  const getStatusColor = (status: WithdrawalStatus) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'PENDING':
      case 'ASSIGNED':
      case 'PROCESSING':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'FAILED':
      case 'CANCELLED':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'DISPUTED':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getChannelIcon = (channel: Channel) => {
    switch (channel) {
      case 'BKASH':
      case 'NAGAD':
      case 'ROCKET':
      case 'UPAY':
        return <IconDeviceMobile className='h-4 w-4' />;
      case 'BANK':
        return <IconBuildingBank className='h-4 w-4' />;
      case 'BINANCE':
        return <IconCreditCard className='h-4 w-4' />;
      default:
        return <IconCreditCard className='h-4 w-4' />;
    }
  };

  const getChannelLabel = (channel: Channel) => {
    switch (channel) {
      case 'BKASH':
        return 'bKash';
      case 'NAGAD':
        return 'Nagad';
      case 'ROCKET':
        return 'Rocket';
      case 'UPAY':
        return 'Upay';
      case 'BANK':
        return 'Bank Transfer';
      case 'BINANCE':
        return 'Binance';
      default:
        return channel;
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(date));
  };

  if (!withdrawal) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className='max-h-[90vh] max-w-4xl overflow-y-auto'>
          <div className='flex h-64 items-center justify-center'>
            {loading ? (
              <div className='flex items-center space-x-2'>
                <IconRefresh className='h-4 w-4 animate-spin' />
                <span>Loading withdrawal details...</span>
              </div>
            ) : (
              <span>Withdrawal not found</span>
            )}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-h-[90vh] max-w-4xl overflow-y-auto'>
        <DialogHeader>
          <DialogTitle className='flex items-center space-x-2'>
            {getStatusIcon(withdrawal.status)}
            <span>Withdrawal Details</span>
            <Badge className={getStatusColor(withdrawal.status)}>
              {withdrawal.status}
            </Badge>
          </DialogTitle>
          <DialogDescription>Withdrawal ID: {withdrawal.id}</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue='overview' className='w-full'>
          <TabsList className='grid w-full grid-cols-4'>
            <TabsTrigger value='overview'>Overview</TabsTrigger>
            <TabsTrigger value='user'>User Info</TabsTrigger>
            <TabsTrigger value='agent'>Agent Info</TabsTrigger>
            <TabsTrigger value='transactions'>Transactions</TabsTrigger>
          </TabsList>

          <TabsContent value='overview' className='space-y-4'>
            <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
              {/* Withdrawal Info */}
              <Card>
                <CardHeader>
                  <CardTitle className='text-lg'>
                    Withdrawal Information
                  </CardTitle>
                </CardHeader>
                <CardContent className='space-y-3'>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground'>Amount:</span>
                    <span className='text-lg font-medium'>
                      {formatCurrency(withdrawal.amount)}
                    </span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground'>Channel:</span>
                    <div className='flex items-center space-x-2'>
                      {getChannelIcon(withdrawal.channel)}
                      <span>{getChannelLabel(withdrawal.channel)}</span>
                    </div>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground'>
                      Account Number:
                    </span>
                    <span className='font-mono'>
                      {withdrawal.userAccountNumber}
                    </span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground'>Account Name:</span>
                    <span>{withdrawal.userAccountName}</span>
                  </div>
                  {withdrawal.bankName && (
                    <div className='flex justify-between'>
                      <span className='text-muted-foreground'>Bank:</span>
                      <span>{withdrawal.bankName}</span>
                    </div>
                  )}
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground'>Created:</span>
                    <span>{formatDate(withdrawal.createdAt)}</span>
                  </div>
                  {withdrawal.processedAt && (
                    <div className='flex justify-between'>
                      <span className='text-muted-foreground'>Processed:</span>
                      <span>{formatDate(withdrawal.processedAt)}</span>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Status Timeline */}
              <Card>
                <CardHeader>
                  <CardTitle className='text-lg'>Status Timeline</CardTitle>
                </CardHeader>
                <CardContent className='space-y-3'>
                  <div className='flex items-center space-x-3'>
                    <div className='h-2 w-2 rounded-full bg-yellow-500'></div>
                    <div>
                      <div className='font-medium'>Pending</div>
                      <div className='text-muted-foreground text-sm'>
                        {formatDate(withdrawal.createdAt)}
                      </div>
                    </div>
                  </div>
                  {withdrawal.assignedAt && (
                    <div className='flex items-center space-x-3'>
                      <div className='h-2 w-2 rounded-full bg-blue-500'></div>
                      <div>
                        <div className='font-medium'>Assigned</div>
                        <div className='text-muted-foreground text-sm'>
                          {formatDate(withdrawal.assignedAt)}
                        </div>
                      </div>
                    </div>
                  )}
                  {withdrawal.processedAt && (
                    <div className='flex items-center space-x-3'>
                      <div className='h-2 w-2 rounded-full bg-green-500'></div>
                      <div>
                        <div className='font-medium'>Processed</div>
                        <div className='text-muted-foreground text-sm'>
                          {formatDate(withdrawal.processedAt)}
                        </div>
                      </div>
                    </div>
                  )}
                  {withdrawal.disputeCreatedAt && (
                    <div className='flex items-center space-x-3'>
                      <div className='h-2 w-2 rounded-full bg-orange-500'></div>
                      <div>
                        <div className='font-medium'>Disputed</div>
                        <div className='text-muted-foreground text-sm'>
                          {formatDate(withdrawal.disputeCreatedAt)}
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Notes */}
            {withdrawal.agentNotes && (
              <Card>
                <CardHeader>
                  <CardTitle className='text-lg'>Agent Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className='text-sm'>{withdrawal.agentNotes}</p>
                </CardContent>
              </Card>
            )}

            {/* Dispute Info */}
            {withdrawal.disputeStatus !== 'NONE' && (
              <Card>
                <CardHeader>
                  <CardTitle className='text-lg'>Dispute Information</CardTitle>
                </CardHeader>
                <CardContent className='space-y-3'>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground'>Status:</span>
                    <Badge variant='outline'>{withdrawal.disputeStatus}</Badge>
                  </div>
                  {withdrawal.disputeReason && (
                    <div>
                      <span className='text-muted-foreground'>Reason:</span>
                      <p className='mt-1 text-sm'>{withdrawal.disputeReason}</p>
                    </div>
                  )}
                  {withdrawal.disputeResolvedAt && (
                    <div className='flex justify-between'>
                      <span className='text-muted-foreground'>Resolved:</span>
                      <span>{formatDate(withdrawal.disputeResolvedAt)}</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value='user' className='space-y-4'>
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center space-x-2'>
                  <IconUser className='h-5 w-5' />
                  <span>User Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                  <div>
                    <label className='text-muted-foreground text-sm font-medium'>
                      Name
                    </label>
                    <p className='text-sm'>{withdrawal.user.name || 'N/A'}</p>
                  </div>
                  <div>
                    <label className='text-muted-foreground text-sm font-medium'>
                      Username
                    </label>
                    <p className='text-sm'>
                      {withdrawal.user.username || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <label className='text-muted-foreground text-sm font-medium'>
                      Email
                    </label>
                    <p className='text-sm'>{withdrawal.user.email || 'N/A'}</p>
                  </div>
                  <div>
                    <label className='text-muted-foreground text-sm font-medium'>
                      Phone
                    </label>
                    <p className='text-sm'>{withdrawal.user.phone || 'N/A'}</p>
                  </div>
                </div>
                <Separator />
                {withdrawal.user.wallet && (
                  <div>
                    <CardTitle className='flex items-center space-x-2 text-lg'>
                      <IconWallet className='h-5 w-5' />
                      <span>Wallet Information</span>
                    </CardTitle>
                    <div className='mt-4 grid grid-cols-1 gap-4 md:grid-cols-2'>
                      <div>
                        <label className='text-muted-foreground text-sm font-medium'>
                          Current Balance
                        </label>
                        <p className='text-sm font-medium'>
                          {formatCurrency(withdrawal.user.wallet.balance)}
                        </p>
                      </div>
                      <div>
                        <label className='text-muted-foreground text-sm font-medium'>
                          Total Withdrawn
                        </label>
                        <p className='text-sm font-medium'>
                          {formatCurrency(
                            withdrawal.user.wallet.totalWithdrawn
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value='agent' className='space-y-4'>
            {withdrawal.assignedAgent ? (
              <Card>
                <CardHeader>
                  <CardTitle className='flex items-center space-x-2'>
                    <IconUser className='h-5 w-5' />
                    <span>Assigned Agent</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className='space-y-4'>
                  <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                    <div>
                      <label className='text-muted-foreground text-sm font-medium'>
                        Name
                      </label>
                      <p className='text-sm'>
                        {withdrawal.assignedAgent.name ||
                          withdrawal.assignedAgent.username}
                      </p>
                    </div>
                    <div>
                      <label className='text-muted-foreground text-sm font-medium'>
                        Assigned By
                      </label>
                      <p className='text-sm'>
                        {withdrawal.assignedByAdmin?.name ||
                          withdrawal.assignedByAdmin?.username ||
                          'Admin'}
                      </p>
                    </div>
                    <div>
                      <label className='text-muted-foreground text-sm font-medium'>
                        Assigned At
                      </label>
                      <p className='text-sm'>
                        {withdrawal.assignedAt
                          ? formatDate(withdrawal.assignedAt)
                          : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <label className='text-muted-foreground text-sm font-medium'>
                        Confirmed At
                      </label>
                      <p className='text-sm'>
                        {withdrawal.agentConfirmedAt
                          ? formatDate(withdrawal.agentConfirmedAt)
                          : 'N/A'}
                      </p>
                    </div>
                  </div>
                  {withdrawal.assignedAgent.agentProfile?.agentWallet && (
                    <>
                      <Separator />
                      <div>
                        <CardTitle className='flex items-center space-x-2 text-lg'>
                          <IconWallet className='h-5 w-5' />
                          <span>Agent Wallet</span>
                        </CardTitle>
                        <div className='mt-4 grid grid-cols-1 gap-4 md:grid-cols-2'>
                          <div>
                            <label className='text-muted-foreground text-sm font-medium'>
                              Principal Balance
                            </label>
                            <p className='text-sm font-medium'>
                              {formatCurrency(
                                withdrawal.assignedAgent.agentProfile
                                  .agentWallet.principalBalance
                              )}
                            </p>
                          </div>
                          <div>
                            <label className='text-muted-foreground text-sm font-medium'>
                              Commission Balance
                            </label>
                            <p className='text-sm font-medium'>
                              {formatCurrency(
                                withdrawal.assignedAgent.agentProfile
                                  .agentWallet.commissionBalance
                              )}
                            </p>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className='flex h-32 items-center justify-center'>
                  <p className='text-muted-foreground'>No agent assigned</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value='transactions' className='space-y-4'>
            <Card>
              <CardHeader>
                <CardTitle className='flex items-center space-x-2'>
                  <IconCalendar className='h-5 w-5' />
                  <span>Related Transactions</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {transactions.length > 0 ? (
                  <div className='space-y-3'>
                    {transactions.map((transaction) => (
                      <div
                        key={transaction.id}
                        className='flex items-center justify-between rounded-lg border p-3'
                      >
                        <div className='space-y-1'>
                          <div className='font-medium'>
                            {formatCurrency(transaction.amount)}
                          </div>
                          <div className='text-muted-foreground text-sm'>
                            {transaction.description ||
                              'Withdrawal transaction'}
                          </div>
                          <div className='text-muted-foreground text-xs'>
                            {formatDate(transaction.createdAt)}
                          </div>
                        </div>
                        <Badge
                          variant='outline'
                          className={
                            transaction.status === 'COMPLETED'
                              ? 'bg-green-100 text-green-800'
                              : transaction.status === 'FAILED'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-yellow-100 text-yellow-800'
                          }
                        >
                          {transaction.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className='text-muted-foreground py-8 text-center'>
                    No related transactions found
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
