'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Channel, TransactionStatus } from '@prisma/client';
import { format } from 'date-fns';
import {
  Calendar,
  CheckCircle,
  Clock,
  Copy,
  CreditCard,
  Hash,
  Info,
  User,
  XCircle
} from 'lucide-react';
import { toast } from 'sonner';

interface TransactionModalProps {
  transaction: any;
  isOpen: boolean;
  onClose: () => void;
  formatAmount: (amount: number) => string;
  statusColors: Record<TransactionStatus, string>;
  methodColors: Record<Channel, string>;
}

export default function TransactionModal({
  transaction,
  isOpen,
  onClose,
  formatAmount,
  statusColors,
  methodColors
}: TransactionModalProps) {
  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copied to clipboard`);
    } catch (error) {
      toast.error(`Failed to copy ${label}`);
    }
  };

  const getStatusIcon = (status: TransactionStatus) => {
    switch (status) {
      case TransactionStatus.SUCCESS:
        return <CheckCircle className='h-4 w-4 text-green-600' />;
      case TransactionStatus.PENDING:
        return <Clock className='h-4 w-4 text-yellow-600' />;
      case TransactionStatus.FAILED:
      case TransactionStatus.CANCELLED:
        return <XCircle className='h-4 w-4 text-red-600' />;
      default:
        return <Info className='h-4 w-4 text-blue-600' />;
    }
  };

  const getAmountColor = (type: string) => {
    switch (type) {
      case 'DEPOSIT':
      case 'AGENT_TOP_UP':
      case 'AGENT_COMMISSION':
        return 'text-green-600';
      case 'WITHDRAWAL':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getAmountPrefix = (type: string) => {
    switch (type) {
      case 'DEPOSIT':
      case 'AGENT_TOP_UP':
      case 'AGENT_COMMISSION':
        return '+';
      case 'WITHDRAWAL':
        return '-';
      default:
        return '';
    }
  };

  if (!transaction) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='max-h-[90vh] max-w-2xl overflow-y-auto'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2'>
            <CreditCard className='h-5 w-5' />
            Transaction Details
          </DialogTitle>
        </DialogHeader>

        <div className='space-y-6'>
          {/* Transaction Overview */}
          <div className='rounded-lg bg-gray-50 p-4 dark:bg-gray-900'>
            <div className='mb-4 flex items-center justify-between'>
              <div className='flex items-center gap-3'>
                <div className='text-2xl'>
                  {transaction.type === 'DEPOSIT' && '↗️'}
                  {transaction.type === 'WITHDRAWAL' && '↘️'}
                  {transaction.type === 'AGENT_TOP_UP' && '⬆️'}
                  {transaction.type === 'AGENT_COMMISSION' && '💰'}
                </div>
                <div>
                  <h3 className='text-lg font-semibold'>{transaction.type}</h3>
                  <p className='text-sm text-gray-500'>
                    {transaction.description ||
                      `${transaction.type} Transaction`}
                  </p>
                </div>
              </div>
              <div className='text-right'>
                <p
                  className={`text-2xl font-bold ${getAmountColor(transaction.type)}`}
                >
                  {getAmountPrefix(transaction.type)}
                  {formatAmount(transaction.amount)}
                </p>
                <div className='mt-1 flex items-center gap-2'>
                  {getStatusIcon(transaction.status)}
                  <Badge
                    className={
                      statusColors[transaction.status as TransactionStatus]
                    }
                  >
                    {transaction.status}
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          {/* Transaction Information */}
          <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
            {/* Left Column */}
            <div className='space-y-4'>
              <div className='space-y-3'>
                <h4 className='flex items-center gap-2 font-semibold'>
                  <Hash className='h-4 w-4' />
                  Transaction Information
                </h4>

                <div className='space-y-2'>
                  <div className='flex items-center justify-between border-b py-2'>
                    <span className='text-sm text-gray-600'>
                      Transaction ID
                    </span>
                    <div className='flex items-center gap-2'>
                      <span className='font-mono text-sm'>
                        {transaction.id}
                      </span>
                      <Button
                        variant='ghost'
                        size='sm'
                        className='h-6 w-6 p-0'
                        onClick={() =>
                          handleCopy(transaction.id, 'Transaction ID')
                        }
                      >
                        <Copy className='h-3 w-3' />
                      </Button>
                    </div>
                  </div>

                  {transaction.referenceId && (
                    <div className='flex items-center justify-between border-b py-2'>
                      <span className='text-sm text-gray-600'>
                        Reference ID
                      </span>
                      <div className='flex items-center gap-2'>
                        <span className='font-mono text-sm'>
                          {transaction.referenceId}
                        </span>
                        <Button
                          variant='ghost'
                          size='sm'
                          className='h-6 w-6 p-0'
                          onClick={() =>
                            handleCopy(transaction.referenceId, 'Reference ID')
                          }
                        >
                          <Copy className='h-3 w-3' />
                        </Button>
                      </div>
                    </div>
                  )}

                  {transaction.providerTxnId && (
                    <div className='flex items-center justify-between border-b py-2'>
                      <span className='text-sm text-gray-600'>
                        Provider Txn ID
                      </span>
                      <div className='flex items-center gap-2'>
                        <span className='font-mono text-sm'>
                          {transaction.providerTxnId}
                        </span>
                        <Button
                          variant='ghost'
                          size='sm'
                          className='h-6 w-6 p-0'
                          onClick={() =>
                            handleCopy(
                              transaction.providerTxnId,
                              'Provider Txn ID'
                            )
                          }
                        >
                          <Copy className='h-3 w-3' />
                        </Button>
                      </div>
                    </div>
                  )}

                  {transaction.gatewayInvoiceId && (
                    <div className='flex items-center justify-between border-b py-2'>
                      <span className='text-sm text-gray-600'>
                        Gateway Invoice ID
                      </span>
                      <div className='flex items-center gap-2'>
                        <span className='font-mono text-sm'>
                          {transaction.gatewayInvoiceId}
                        </span>
                        <Button
                          variant='ghost'
                          size='sm'
                          className='h-6 w-6 p-0'
                          onClick={() =>
                            handleCopy(
                              transaction.gatewayInvoiceId,
                              'Gateway Invoice ID'
                            )
                          }
                        >
                          <Copy className='h-3 w-3' />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Payment Information */}
              {transaction.channel && (
                <div className='space-y-3'>
                  <h4 className='flex items-center gap-2 font-semibold'>
                    <CreditCard className='h-4 w-4' />
                    Payment Information
                  </h4>

                  <div className='space-y-2'>
                    <div className='flex items-center justify-between border-b py-2'>
                      <span className='text-sm text-gray-600'>
                        Payment Method
                      </span>
                      <Badge
                        className={methodColors[transaction.channel as Channel]}
                      >
                        {transaction.channel}
                      </Badge>
                    </div>

                    {transaction.paymentMethod && (
                      <div className='flex items-center justify-between border-b py-2'>
                        <span className='text-sm text-gray-600'>
                          Payment Method
                        </span>
                        <span className='text-sm'>
                          {transaction.paymentMethod}
                        </span>
                      </div>
                    )}

                    {transaction.chargedAmount && (
                      <div className='flex items-center justify-between border-b py-2'>
                        <span className='text-sm text-gray-600'>
                          Charged Amount
                        </span>
                        <span className='text-sm font-medium'>
                          {transaction.chargedAmount}
                        </span>
                      </div>
                    )}

                    {transaction.fee && (
                      <div className='flex items-center justify-between border-b py-2'>
                        <span className='text-sm text-gray-600'>Fee</span>
                        <span className='text-sm font-medium'>
                          {transaction.fee}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column */}
            <div className='space-y-4'>
              {/* Timestamps */}
              <div className='space-y-3'>
                <h4 className='flex items-center gap-2 font-semibold'>
                  <Calendar className='h-4 w-4' />
                  Timestamps
                </h4>

                <div className='space-y-2'>
                  <div className='flex items-center justify-between border-b py-2'>
                    <span className='text-sm text-gray-600'>Created At</span>
                    <span className='text-sm'>
                      {format(transaction.createdAt, 'MMM dd, yyyy hh:mm a')}
                    </span>
                  </div>

                  <div className='flex items-center justify-between border-b py-2'>
                    <span className='text-sm text-gray-600'>Updated At</span>
                    <span className='text-sm'>
                      {format(transaction.updatedAt, 'MMM dd, yyyy hh:mm a')}
                    </span>
                  </div>

                  {transaction.processedAt && (
                    <div className='flex items-center justify-between border-b py-2'>
                      <span className='text-sm text-gray-600'>
                        Processed At
                      </span>
                      <span className='text-sm'>
                        {format(
                          transaction.processedAt,
                          'MMM dd, yyyy hh:mm a'
                        )}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* User Information */}
              <div className='space-y-3'>
                <h4 className='flex items-center gap-2 font-semibold'>
                  <User className='h-4 w-4' />
                  User Information
                </h4>

                <div className='space-y-2'>
                  <div className='flex items-center justify-between border-b py-2'>
                    <span className='text-sm text-gray-600'>User ID</span>
                    <div className='flex items-center gap-2'>
                      <span className='font-mono text-sm'>
                        {transaction.userId}
                      </span>
                      <Button
                        variant='ghost'
                        size='sm'
                        className='h-6 w-6 p-0'
                        onClick={() =>
                          handleCopy(transaction.userId, 'User ID')
                        }
                      >
                        <Copy className='h-3 w-3' />
                      </Button>
                    </div>
                  </div>

                  <div className='flex items-center justify-between border-b py-2'>
                    <span className='text-sm text-gray-600'>Wallet ID</span>
                    <div className='flex items-center gap-2'>
                      <span className='font-mono text-sm'>
                        {transaction.walletId}
                      </span>
                      <Button
                        variant='ghost'
                        size='sm'
                        className='h-6 w-6 p-0'
                        onClick={() =>
                          handleCopy(transaction.walletId, 'Wallet ID')
                        }
                      >
                        <Copy className='h-3 w-3' />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Additional Information */}
              {transaction.metadata && (
                <div className='space-y-3'>
                  <h4 className='flex items-center gap-2 font-semibold'>
                    <Info className='h-4 w-4' />
                    Additional Information
                  </h4>

                  <div className='space-y-2'>
                    {Object.entries(transaction.metadata).map(
                      ([key, value]) => (
                        <div
                          key={key}
                          className='flex items-center justify-between border-b py-2'
                        >
                          <span className='text-sm text-gray-600 capitalize'>
                            {key.replace(/([A-Z])/g, ' $1').trim()}
                          </span>
                          <span className='text-sm'>{String(value)}</span>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

              {/* Failure Information */}
              {transaction.failureReason && (
                <div className='space-y-3'>
                  <h4 className='flex items-center gap-2 font-semibold text-red-600'>
                    <XCircle className='h-4 w-4' />
                    Failure Information
                  </h4>

                  <div className='rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-800 dark:bg-red-900/20'>
                    <p className='text-sm text-red-700 dark:text-red-300'>
                      {transaction.failureReason}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <Separator />
          <div className='flex justify-end gap-2'>
            <Button variant='outline' onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
