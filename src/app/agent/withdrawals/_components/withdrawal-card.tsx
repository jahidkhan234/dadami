'use client';

import { Button } from '@/components/ui/button';
import { withdrawalPaymentMethods } from '@/constants/payment-method';
import { copyToClipboard } from '@/lib/copy';
import { formatTimeAgo } from '@/lib/format';
import { CheckCircle2, Copy, Eye, X } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

interface WithdrawalCardProps {
  withdrawal: any;
  onAccept: () => void;
  onViewDetails: () => void;
  decline: () => void;
}

export function WithdrawalCard({
  withdrawal,
  onAccept,
  onViewDetails,
  decline
}: WithdrawalCardProps) {
  const [copied, setCopied] = useState(false);

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      PENDING:
        'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      ASSIGNED:
        'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      PROCESSING:
        'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
      COMPLETED:
        'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      DISPUTED: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
      RESOLVED:
        'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200',
      CANCELLED:
        'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
      FAILED: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const channelIcons = withdrawalPaymentMethods.find(
    (method) => method.channelName === withdrawal.channel
  );

  const { imageSrc, label } = channelIcons || {};

  console.log('imageSrc, label', imageSrc, label, withdrawal.channel);

  return (
    <div className='border-border bg-card overflow-hidden rounded-lg border transition-shadow hover:shadow-sm'>
      {/* Amount section */}
      <div className='bg-muted/30 border-border/50 flex items-center justify-between px-2.5 py-2'>
        <span className='flex items-center gap-2'>
          <span
            className={`rounded px-2 py-0.5 text-xs font-bold ${getStatusColor(withdrawal.status)}`}
          >
            {(withdrawal.status === 'ASSIGNED' && 'PENDING') ||
              withdrawal.status}
          </span>
          <span className='text-muted-foreground pr-2 text-xs font-bold'>
            {formatTimeAgo(new Date(withdrawal.updatedAt))}
          </span>
        </span>
        <span className='text-foreground text-base font-bold'>
          {withdrawal.amount}{' '}
          <span className='text-muted-foreground text-xs'>
            {withdrawal.currency}
          </span>
        </span>
      </div>

      {/* Account details */}
      <div
        className='border-border/50 px-2.5'
        onClick={() => copyToClipboard(withdrawal.userAccountNumber)}
      >
        <div className='bg-background border-border/50 flex items-center justify-between gap-2 rounded border p-1.5'>
          <div className='min-w-0 flex-1'>
            <p className='text-muted-foreground text-xs'>Account Number</p>
            <p className='text-foreground truncate font-mono text-xs font-semibold'>
              {withdrawal.userAccountNumber}
            </p>
          </div>
          <button
            className='hover:bg-muted z-10 flex-shrink-0 cursor-pointer rounded bg-green-50 p-2 transition-colors'
            title='Copy account number'
          >
            <Copy
              className={`h-3.5 w-3.5 ${copied ? 'text-green-600' : 'text-muted-foreground'}`}
            />
          </button>
        </div>
      </div>

      {/* Channel and Phone info */}
      <div className='border-border/50 grid grid-cols-2 gap-1.5 px-2.5 py-2'>
        <div className='border-border/50 bg-background flex justify-between rounded border p-1.5'>
          <div>
            <p className='text-muted-foreground text-xs'>Payment Method</p>
            <p className='text-foreground text-xs font-semibold'>
              {withdrawal.channel}
            </p>
          </div>
          <div>
            <p className='text-muted-foreground mt-1 text-xs'>
              <Image
                src={imageSrc || '/placeholder-icon.png'}
                alt={label || 'Channel Icon'}
                width={50}
                height={50}
                className='object-contain'
              />
            </p>
          </div>
        </div>

        <div className='border-border/50 bg-background rounded border p-1.5'>
          <p className='text-foreground text-xs font-semibold'>
            {withdrawal.user.name}
          </p>
          <p className='text-muted-foreground truncate text-xs'>
            {withdrawal.user.email}
          </p>
        </div>
      </div>

      {/* Action buttons */}
      <div className='flex flex-wrap gap-1.5 px-2.5 pb-2'>
        <Button
          variant='outline'
          size='sm'
          onClick={onViewDetails}
          className='h-8 flex-1 gap-1 bg-transparent text-xs'
        >
          <Eye className='h-3.5 w-3.5' />
          Details
        </Button>
        <Button
          variant='destructive'
          size='sm'
          onClick={decline}
          className='h-8 flex-1 gap-1 text-xs'
        >
          <X className='h-3.5 w-3.5' />
          Decline
        </Button>
        <Button
          size='sm'
          onClick={onAccept}
          className='h-8 flex-1 gap-1 bg-green-600 text-xs text-white hover:bg-green-700'
        >
          <CheckCircle2 className='h-3.5 w-3.5' />
          Accept
        </Button>
      </div>
    </div>
  );
}
