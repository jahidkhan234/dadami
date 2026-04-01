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
import { Copy, X } from 'lucide-react';

interface ViewDetailsModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  withdrawal: any;
}

export function ViewDetailsModal({
  isOpen,
  onOpenChange,
  withdrawal
}: ViewDetailsModalProps) {
  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20',
      ASSIGNED: 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
      PROCESSING:
        'bg-purple-500/10 text-purple-400 border border-purple-500/20',
      COMPLETED: 'bg-green-500/10 text-green-400 border border-green-500/20',
      DISPUTED: 'bg-red-500/10 text-red-400 border border-red-500/20',
      RESOLVED:
        'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
      CANCELLED: 'bg-gray-500/10 text-gray-400 border border-gray-500/20',
      FAILED: 'bg-red-500/10 text-red-400 border border-red-500/20'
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

  return (
    <ResponsiveModal open={isOpen} onOpenChange={onOpenChange}>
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
                  className={`${getStatusColor(withdrawal.status)} text-[11px]`}
                >
                  {withdrawal.status}
                </Badge>
              </div>
              {/* Transaction IDs */}
              {withdrawal.providerTxnId && (
                <section>
                  <h3 className='mb-2 text-xs font-semibold text-gray-300 uppercase'>
                    Reference
                  </h3>
                  {renderDetailRow('Txn ID', withdrawal.providerTxnId, true)}
                </section>
              )}
              {/* Transaction Summary */}
              <section>
                <h3 className='mb-2 text-xs font-semibold text-gray-300 uppercase'>
                  Transaction Info
                </h3>
                {renderDetailRow(
                  'Amount',
                  `${withdrawal.amount} ${withdrawal.currency}`
                )}
                {renderDetailRow('Channel', withdrawal.channel)}
                {renderDetailRow('Type', withdrawal.channelType)}
                {renderDetailRow(
                  'Assigned Time',
                  new Date(withdrawal.assignedAt).toLocaleString()
                )}
              </section>
              {/* Account Info */}
              {withdrawal.channelType === 'MFS_TYPE' && (
                <section>
                  <h3 className='mb-2 text-xs font-semibold text-gray-300 uppercase'>
                    Mobile Account
                  </h3>
                  {renderDetailRow(
                    'Account',
                    withdrawal.userAccountNumber,
                    true
                  )}
                  {renderDetailRow('Account Name', withdrawal.userAccountName)}
                </section>
              )}
              {withdrawal.channelType === 'BANK_TYPE' && (
                <section>
                  <h3 className='mb-2 text-xs font-semibold text-gray-300 uppercase'>
                    Bank Account
                  </h3>
                  {renderDetailRow(
                    'Account',
                    withdrawal.userAccountNumber,
                    true
                  )}
                  {renderDetailRow('Name', withdrawal.userAccountName)}
                  {renderDetailRow('Bank', withdrawal.bankName)}
                  {renderDetailRow('Branch', withdrawal.bankBranch)}
                  {renderDetailRow(
                    'Routing',
                    withdrawal.bankRoutingNumber,
                    true
                  )}
                </section>
              )}
              {withdrawal.channelType === 'CRYPTO_TYPE' && (
                <section>
                  <h3 className='mb-2 text-xs font-semibold text-gray-300 uppercase'>
                    Crypto Wallet
                  </h3>
                  {renderDetailRow(
                    'Address',
                    withdrawal.userAccountNumber,
                    true
                  )}
                  {renderDetailRow('Network', withdrawal.network)}
                </section>
              )}
              {/* User Info */}
              <section>
                <h3 className='mb-2 text-xs font-semibold text-gray-300 uppercase'>
                  User Info
                </h3>
                {renderDetailRow('Username', withdrawal.user.username)}
                {renderDetailRow('Email', withdrawal.user.email, true)}
                {renderDetailRow('Phone', withdrawal.user.phone, true)}
              </section>
              {/* Dispute Info */}
              {withdrawal.disputeStatus &&
                withdrawal.disputeStatus !== 'NONE' && (
                  <section>
                    <h3 className='mb-2 text-xs font-semibold text-gray-300 uppercase'>
                      Dispute
                    </h3>
                    {renderDetailRow('Status', withdrawal.disputeStatus)}
                    {renderDetailRow('Reason', withdrawal.disputeReason)}
                    {renderDetailRow(
                      'Created',
                      withdrawal.disputeCreatedAt
                        ? new Date(withdrawal.disputeCreatedAt).toLocaleString()
                        : '—'
                    )}
                    {renderDetailRow(
                      'Resolved',
                      withdrawal.disputeResolvedAt
                        ? new Date(
                            withdrawal.disputeResolvedAt
                          ).toLocaleString()
                        : '—'
                    )}
                  </section>
                )}
              {/* Notes */}
              {withdrawal.agentNotes && (
                <section>
                  <h3 className='mb-2 text-xs font-semibold text-gray-300 uppercase'>
                    Notes
                  </h3>
                  <p className='rounded-lg bg-white/5 p-3 text-sm text-gray-200'>
                    {withdrawal.agentNotes}
                  </p>
                </section>
              )}
            </div>
          </ScrollArea>
        </div>
        <ResponsiveModalFooter>
          <Button variant='default' onClick={() => onOpenChange(false)}>
            Close <X className='ml-2 h-4 w-4' />
          </Button>
        </ResponsiveModalFooter>
      </ResponsiveModalContent>
    </ResponsiveModal>
  );
}
