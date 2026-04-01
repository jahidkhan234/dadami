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
import { TopUpProof } from '@prisma/client';
import { format } from 'date-fns';
import { Copy, Eye, X } from 'lucide-react';

interface TopUpDetailsModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  topUp: TopUpProof | null;
}

export function TopUpDetailsModal({
  isOpen,
  onOpenChange,
  topUp
}: TopUpDetailsModalProps) {
  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20',
      APPROVED: 'bg-green-500/10 text-green-400 border border-green-500/20',
      REJECTED: 'bg-red-500/10 text-red-400 border border-red-500/20'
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

  const formatCurrency = (amount: any, currency: string) => {
    const numAmount = typeof amount === 'object' ? Number(amount) : amount;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency === 'BDT' ? 'BDT' : 'USD'
    }).format(numAmount);
  };

  if (!topUp) return null;

  return (
    <ResponsiveModal open={isOpen} onOpenChange={onOpenChange}>
      <ResponsiveModalContent
        side='bottom'
        className='max-h-[70vh] rounded-t-2xl border border-white/10 bg-black text-white sm:max-h-[80vh]'
      >
        <ResponsiveModalHeader className='border-b border-white/10 px-4 py-3'>
          <ResponsiveModalTitle className='text-lg font-semibold text-white'>
            Top-up Request Details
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
                  className={`${getStatusColor(topUp.status)} text-[11px]`}
                >
                  {topUp.status}
                </Badge>
              </div>

              {/* Request Summary */}
              <section>
                <h3 className='mb-2 text-xs font-semibold text-gray-300 uppercase'>
                  Request Info
                </h3>
                {renderDetailRow(
                  'Amount',
                  formatCurrency(topUp.amount, topUp.currency)
                )}
                {renderDetailRow('Method', topUp.method)}
                {renderDetailRow('Currency', topUp.currency)}
                {renderDetailRow(
                  'Created At',
                  format(topUp.createdAt, 'MMM dd, yyyy hh:mm a')
                )}
              </section>

              {/* Reference */}
              <section>
                <h3 className='mb-2 text-xs font-semibold text-gray-300 uppercase'>
                  Reference
                </h3>
                {renderDetailRow('Reference ID', topUp.reference, true)}
                {renderDetailRow('Request ID', topUp.id, true)}
              </section>

              {/* Notes */}
              {topUp.notes && (
                <section>
                  <h3 className='mb-2 text-xs font-semibold text-gray-300 uppercase'>
                    Notes
                  </h3>
                  <div className='rounded-lg bg-white/5 p-3'>
                    <p className='text-sm text-gray-200'>{topUp.notes}</p>
                  </div>
                </section>
              )}

              {/* Evidence Image */}
              {topUp.evidenceImage && (
                <section>
                  <h3 className='mb-2 text-xs font-semibold text-gray-300 uppercase'>
                    Evidence
                  </h3>
                  <div className='rounded-lg bg-white/5 p-3'>
                    <div className='flex items-center justify-between'>
                      <span className='text-sm text-gray-200'>
                        Payment proof attached
                      </span>
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() =>
                          window.open(topUp.evidenceImage!, '_blank')
                        }
                        className='text-xs'
                      >
                        <Eye className='mr-1 h-3 w-3' />
                        View Image
                      </Button>
                    </div>
                  </div>
                </section>
              )}

              {/* Timestamps */}
              <section>
                <h3 className='mb-2 text-xs font-semibold text-gray-300 uppercase'>
                  Timestamps
                </h3>
                {renderDetailRow(
                  'Created At',
                  format(topUp.createdAt, 'MMM dd, yyyy hh:mm a')
                )}
                {renderDetailRow(
                  'Updated At',
                  format(topUp.updatedAt, 'MMM dd, yyyy hh:mm a')
                )}
              </section>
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
