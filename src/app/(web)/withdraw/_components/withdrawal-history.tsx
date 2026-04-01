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
import { Channel, WithdrawalStatus } from '@prisma/client';
import {
  IconAlertCircle,
  IconBuildingBank,
  IconCheck,
  IconClock,
  IconCreditCard,
  IconDeviceMobile,
  IconHistory,
  IconX
} from '@tabler/icons-react';
import { useTranslations } from 'next-intl';

interface WithdrawalHistoryProps {
  withdrawals: Array<{
    id: string;
    amount: number;
    channel: Channel;
    status: WithdrawalStatus;
    userAccountNumber: string;
    userAccountName: string;
    bankName?: string;
    createdAt: Date;
    processedAt?: Date;
    agentNotes?: string;
  }>;
}

export default function WithdrawalHistory({
  withdrawals
}: WithdrawalHistoryProps) {
  const t = useTranslations('BettingHomePage');
  const getChannelIcon = (channel: Channel) => {
    switch (channel) {
      case 'BKASH':
      case 'NAGAD':
      case 'ROCKET':
      case 'UPAY':
        return IconDeviceMobile;
      case 'BANK':
        return IconBuildingBank;
      case 'BINANCE':
        return IconCreditCard;
      default:
        return IconCreditCard;
    }
  };

  const getChannelLabel = (channel: Channel) => {
    switch (channel) {
      case 'BKASH':
        return t('withdraw.history.channels.BKASH');
      case 'NAGAD':
        return t('withdraw.history.channels.NAGAD');
      case 'ROCKET':
        return t('withdraw.history.channels.ROCKET');
      case 'UPAY':
        return t('withdraw.history.channels.UPAY');
      case 'BANK':
        return t('withdraw.history.channels.BANK');
      case 'BINANCE':
        return t('withdraw.history.channels.BINANCE');
      default:
        return channel;
    }
  };

  const getStatusIcon = (status: WithdrawalStatus) => {
    switch (status) {
      case 'COMPLETED':
        return IconCheck;
      case 'PENDING':
      case 'ASSIGNED':
      case 'PROCESSING':
        return IconClock;
      case 'FAILED':
      case 'CANCELLED':
        return IconX;
      case 'DISPUTED':
        return IconAlertCircle;
      default:
        return IconClock;
    }
  };

  const getStatusColor = (status: WithdrawalStatus) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-100 text-green-800';
      case 'PENDING':
      case 'ASSIGNED':
      case 'PROCESSING':
        return 'bg-yellow-100 text-yellow-800';
      case 'FAILED':
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      case 'DISPUTED':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatCurrency = (amount: number) => {
    return `৳${amount.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (withdrawals.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <IconHistory className='h-5 w-5' />
            {t('withdraw.history.title')}
          </CardTitle>
          <CardDescription>{t('withdraw.history.description')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className='py-8 text-center'>
            <IconHistory className='mx-auto mb-4 h-12 w-12 text-gray-300' />
            <p className='mb-2 text-gray-500'>
              {t('withdraw.history.noRequests')}
            </p>
            <p className='text-sm text-gray-400'>
              {t('withdraw.history.noRequestsDesc')}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <IconHistory className='h-5 w-5' />
          {t('withdraw.history.title')}
        </CardTitle>
        <CardDescription>
          {t('withdraw.history.recentDescription')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className='space-y-4'>
          {withdrawals.map((withdrawal) => {
            const ChannelIcon = getChannelIcon(withdrawal.channel);
            const StatusIcon = getStatusIcon(withdrawal.status);

            return (
              <div
                key={withdrawal.id}
                className='flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-gray-50'
              >
                <div className='flex items-center space-x-4'>
                  <div className='flex-shrink-0'>
                    <div className='flex h-10 w-10 items-center justify-center rounded-full bg-blue-100'>
                      <ChannelIcon className='h-5 w-5 text-blue-600' />
                    </div>
                  </div>
                  <div className='min-w-0 flex-1'>
                    <div className='mb-1 flex items-center gap-2'>
                      <p className='text-sm font-medium text-gray-900'>
                        {getChannelLabel(withdrawal.channel)}
                      </p>
                      <Badge
                        className={`text-xs ${getStatusColor(withdrawal.status)}`}
                      >
                        <StatusIcon className='mr-1 h-3 w-3' />
                        {withdrawal.status.toLowerCase()}
                      </Badge>
                    </div>
                    <p className='text-sm text-gray-600'>
                      {withdrawal.userAccountName} •{' '}
                      {withdrawal.userAccountNumber}
                    </p>
                    {withdrawal.bankName && (
                      <p className='text-xs text-gray-500'>
                        {withdrawal.bankName}
                      </p>
                    )}
                    <p className='text-xs text-gray-500'>
                      {t('withdraw.history.requested')}{' '}
                      {formatDate(withdrawal.createdAt)}
                    </p>
                    {withdrawal.processedAt && (
                      <p className='text-xs text-gray-500'>
                        {t('withdraw.history.processed')}{' '}
                        {formatDate(withdrawal.processedAt)}
                      </p>
                    )}
                    {withdrawal.agentNotes && (
                      <p className='mt-1 text-xs text-blue-600'>
                        {t('withdraw.history.note')} {withdrawal.agentNotes}
                      </p>
                    )}
                  </div>
                </div>
                <div className='text-right'>
                  <p className='text-lg font-semibold text-gray-900'>
                    {formatCurrency(withdrawal.amount)}
                  </p>
                  {withdrawal.status === 'DISPUTED' && (
                    <Button variant='outline' size='sm' className='mt-2'>
                      {t('withdraw.history.viewDetails')}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {withdrawals.length > 5 && (
          <div className='mt-6 text-center'>
            <Button variant='outline'>{t('withdraw.history.viewAll')}</Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
