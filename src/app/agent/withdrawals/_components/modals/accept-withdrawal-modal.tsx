'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  ResponsiveModal,
  ResponsiveModalContent,
  ResponsiveModalFooter,
  ResponsiveModalHeader,
  ResponsiveModalTitle
} from '@/components/ui/responsive-modal';
import { agentProcessWithdrawal } from '@/lib/actions/agent.actions';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';
import { toast } from 'sonner';

interface AcceptWithdrawalModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  withdrawal: any;
}

export function AcceptWithdrawalModal({
  isOpen,
  onOpenChange,
  withdrawal
}: AcceptWithdrawalModalProps) {
  const [transactionId, setTransactionId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transactionId.trim()) return;

    try {
      setIsSubmitting(true);

      const result = await agentProcessWithdrawal({
        withdrawalId: withdrawal.id,
        providerPayoutId: transactionId,
        metadata: {
          notes: 'Processed via manual confirmation',
          processedAt: new Date().toISOString()
        }
      });

      if (result.success) {
        setIsSuccess(true);
        setTimeout(() => {
          onOpenChange(false);
          setTransactionId('');
          setIsSuccess(false);
        }, 2000);
      } else {
        // Fix for result.error possibly not existing on all result types
        const errorMsg =
          'error' in result && result.error
            ? result.error
            : 'Failed to process withdrawal';
        toast.error(errorMsg);
      }
    } catch (error) {
      toast.error('Something went wrong while processing');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ResponsiveModal open={isOpen} onOpenChange={onOpenChange}>
      <ResponsiveModalContent
        side='bottom'
        className='max-h-[90vh] scroll-pb-24 overflow-auto scroll-smooth border border-white/10 bg-black text-white'
      >
        <ResponsiveModalHeader className='border-b border-white/10 pb-4'>
          <ResponsiveModalTitle className='text-lg text-white'>
            Accept Withdrawal
          </ResponsiveModalTitle>
        </ResponsiveModalHeader>

        {isSuccess ? (
          <div className='flex flex-col items-center justify-center px-4 py-12'>
            <div className='mb-4 rounded-full bg-white/10 p-4'>
              <CheckCircle2 className='h-8 w-8 text-white' />
            </div>
            <h3 className='mb-2 text-lg font-semibold text-white'>
              Withdrawal Accepted!
            </h3>
            <p className='text-center text-sm text-gray-400'>
              Transaction ID:{' '}
              <span className='font-mono font-semibold text-white'>
                {transactionId}
              </span>
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className='space-y-3 p-4'>
            {/* Withdrawal Summary */}
            <div className='space-y-0.5 rounded-lg border border-white/10 bg-white/5 p-4'>
              <div className='flex items-center justify-between'>
                <span className='text-sm text-gray-400'>User</span>
                <span className='font-semibold text-white'>
                  {withdrawal.user.name}
                </span>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-sm text-gray-400'>Amount</span>
                <span className='font-semibold text-white'>
                  {withdrawal.amount} {withdrawal.currency}
                </span>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-sm text-gray-400'>Channel</span>
                <span className='font-semibold text-white'>
                  {withdrawal.channel}
                </span>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-sm text-gray-400'>Account</span>
                <span className='font-mono text-sm font-semibold text-white'>
                  {withdrawal.userAccountNumber}
                </span>
              </div>
            </div>

            {/* Transaction ID Input */}
            <div className='space-y-2'>
              <Label
                htmlFor='txn-id'
                className='text-sm font-semibold text-white'
              >
                Transaction ID <span className='text-gray-400'>*</span>
              </Label>
              <Input
                id='txn-id'
                placeholder='Enter transaction ID'
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                onFocus={(e) => {
                  // Keyboard ওপেন হবার পর smooth করে scroll করবে
                  setTimeout(() => {
                    e.target.scrollIntoView({
                      behavior: 'smooth',
                      block: 'center'
                    });
                  }, 300);
                }}
                required
                disabled={isSubmitting}
                className='border-white/20 bg-black font-mono text-white placeholder:text-gray-500'
              />
              <p className='flex items-start gap-2 text-xs text-gray-400'>
                <AlertCircle className='mt-0.5 h-3 w-3 flex-shrink-0' />
                This ID will be used to track and verify the transaction
              </p>
            </div>

            {/* Footer */}
            <ResponsiveModalFooter className='sticky bottom-0 gap-2 border-t border-white/10 bg-black pt-4'>
              <Button
                type='button'
                variant='destructive'
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
                className='text-white'
              >
                Cancel
              </Button>
              <Button
                type='submit'
                disabled={!transactionId.trim() || isSubmitting}
                className='bg-green-400 text-white hover:bg-green-600'
              >
                {isSubmitting ? 'Processing...' : 'Confirm & Accept'}
              </Button>
            </ResponsiveModalFooter>
          </form>
        )}
      </ResponsiveModalContent>
    </ResponsiveModal>
  );
}
