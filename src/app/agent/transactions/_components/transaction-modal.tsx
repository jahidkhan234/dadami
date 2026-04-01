'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ResponsiveModal,
  ResponsiveModalContent,
  ResponsiveModalFooter,
  ResponsiveModalHeader,
  ResponsiveModalTitle
} from '@/components/ui/responsive-modal';
import { ScrollArea } from '@/components/ui/scroll-area';
import { copyToClipboard } from '@/lib/copy';
import { Channel, TransactionStatus } from '@prisma/client';
import { format } from 'date-fns';
import { Copy, X } from 'lucide-react';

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
  formatAmount
}: TransactionModalProps) {
  const getStatusColor = (status: TransactionStatus) => {
    const colors: Record<string, string> = {
      PENDING: 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20',
      SUCCESS: 'bg-green-500/10 text-green-400 border border-green-500/20',
      FAILED: 'bg-red-500/10 text-red-400 border border-red-500/20',
      CANCELLED: 'bg-gray-500/10 text-gray-400 border border-gray-500/20',
      REVERSED: 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
    };
    return (
      colors[status] || 'bg-gray-500/10 text-gray-400 border border-gray-500/20'
    );
  };

  const renderDetailRow = (label: string, value: any, copyable = false) => (
    <div className='flex items-center justify-between border-b border-white/10 py-2 last:border-0'>
      <span className='text-xs text-gray-400'>{label}</span>
      <div className='flex items-center gap-2'>
        <span className='max-w-[60vw] text-right text-sm font-medium break-all text-white'>
          {value || '—'}
        </span>
        {copyable && value && (
          <button
            onClick={() =>
              copyToClipboard(value, `${label} copied to clipboard`)
            }
            className='rounded p-1 hover:bg-white/5'
          >
            <Copy className={`h-3.5 w-3.5 transition-colors`} />
          </button>
        )}
      </div>
    </div>
  );

  const getAmountPrefix = (type: string) => {
    switch (type) {
      case 'DEPOSIT':
      case 'AGENT_TOP_UP':
      case 'AGENT_COMMISSION':
        return '+';
      case 'WITHDRAWAL':
      case 'AGENT_FUND_TRANSFER':
        return '-';
      default:
        return '';
    }
  };

  if (!transaction) return null;

  return (
    <ResponsiveModal open={isOpen} onOpenChange={onClose}>
      <ResponsiveModalContent
        side='bottom'
        className='max-h-[70vh] rounded-t-2xl border border-white/10 bg-black text-white sm:max-h-[80vh]'
      >
        <ResponsiveModalHeader className='border-b border-white/10 px-4 py-3'>
          <ResponsiveModalTitle className='text-lg font-semibold text-white'>
            Transaction Details
          </ResponsiveModalTitle>
        </ResponsiveModalHeader>

        {/* Smooth scroll area */}
        <div>
          <ScrollArea className='h-[400px]'>
            <div className='space-y-6 px-4 py-3'>
              {/* Status */}
              <div className='flex items-center justify-between'>
                <span className='text-xs font-medium text-gray-400'>
                  Status
                </span>
                <Badge
                  className={`${getStatusColor(transaction.status)} text-[11px]`}
                >
                  {transaction.status}
                </Badge>
              </div>

              {/* Transaction Summary */}
              <section>
                <h3 className='mb-2 text-xs font-semibold text-gray-300 uppercase'>
                  Transaction Info
                </h3>
                {renderDetailRow(
                  'Amount',
                  `${getAmountPrefix(transaction.type)}${formatAmount(transaction.amount)}`
                )}
                {renderDetailRow('Type', transaction.type)}
                {transaction.channel &&
                  renderDetailRow('Channel', transaction.channel)}
                {renderDetailRow(
                  'Created At',
                  format(transaction.createdAt, 'MMM dd, yyyy hh:mm a')
                )}
              </section>

              {/* Transaction IDs */}
              <section>
                <h3 className='mb-2 text-xs font-semibold text-gray-300 uppercase'>
                  Reference
                </h3>
                {transaction.referenceId &&
                  renderDetailRow('TrxID', transaction.referenceId, true)}
                {transaction.trxId &&
                  renderDetailRow('ID', transaction.trxId, true)}
                {/* {transaction.gatewayInvoiceId &&
                  renderDetailRow(
                    'Gateway Invoice ID',
                    transaction.gatewayInvoiceId,
                    true
                  )} */}
              </section>

              {/* Payment Information */}
              {transaction.channel && (
                <section>
                  <h3 className='mb-2 text-xs font-semibold text-gray-300 uppercase'>
                    Payment Info
                  </h3>
                  {transaction.paymentMethod &&
                    renderDetailRow(
                      'Payment Method',
                      transaction.paymentMethod
                    )}
                  {transaction.chargedAmount &&
                    renderDetailRow(
                      'Charged Amount',
                      transaction.chargedAmount
                    )}
                  {transaction.fee && renderDetailRow('Fee', transaction.fee)}
                </section>
              )}

              {/* User Information */}
              <section>
                <h3 className='mb-2 text-xs font-semibold text-gray-300 uppercase'>
                  User Info
                </h3>
                {renderDetailRow('User ID', transaction.userId, true)}
                {renderDetailRow('Wallet ID', transaction.walletId, true)}
              </section>

              {/* Additional Information */}
              {transaction.metadata && (
                <section>
                  <h3 className='mb-2 text-xs font-semibold text-gray-300 uppercase'>
                    Additional Info
                  </h3>
                  {Object.entries(transaction.metadata).map(([key, value]) => (
                    <div
                      key={key}
                      className='flex items-center justify-between border-b border-white/10 py-2 last:border-0'
                    >
                      <span className='text-xs text-gray-400 capitalize'>
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </span>
                      <span className='max-w-[60vw] text-right text-sm font-medium break-all text-white'>
                        {String(value) || '—'}
                      </span>
                    </div>
                  ))}
                </section>
              )}

              {/* Failure Information */}
              {transaction.failureReason && (
                <section>
                  <h3 className='mb-2 text-xs font-semibold text-gray-300 uppercase'>
                    Failure Info
                  </h3>
                  <div className='rounded-lg border border-red-500/20 bg-red-500/10 p-3'>
                    <p className='text-sm text-red-300'>
                      {transaction.failureReason}
                    </p>
                  </div>
                </section>
              )}
            </div>
          </ScrollArea>
        </div>

        <ResponsiveModalFooter>
          <Button variant='default' onClick={() => onClose(false)}>
            Close <X className='ml-2 h-4 w-4' />
          </Button>
        </ResponsiveModalFooter>
      </ResponsiveModalContent>
    </ResponsiveModal>
  );
}
