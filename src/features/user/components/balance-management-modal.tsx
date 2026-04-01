'use client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Modal } from '@/components/ui/modal';
import { Textarea } from '@/components/ui/textarea';
import { updateUserBalance } from '@/lib/actions/user.actions';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';

interface BalanceManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  userName: string;
  currentBalance: number;
}

export const BalanceManagementModal: React.FC<BalanceManagementModalProps> = ({
  isOpen,
  onClose,
  userId,
  userName,
  currentBalance
}) => {
  const [newBalance, setNewBalance] = useState(currentBalance.toString());
  const [reason, setReason] = useState('');
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  // Calculate balance change
  const balanceChange = parseFloat(newBalance) - currentBalance;
  const isIncrease = balanceChange > 0;
  const isDecrease = balanceChange < 0;

  // Validation
  const isValidBalance =
    !isNaN(parseFloat(newBalance)) && parseFloat(newBalance) >= 0;
  const hasReason = reason.trim().length >= 5;
  const isFormValid = isValidBalance && hasReason;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isFormValid) {
      toast.error(
        'Please provide a valid balance and reason (at least 5 characters)'
      );
      return;
    }

    const balanceValue = parseFloat(newBalance);
    if (balanceValue === currentBalance) {
      toast.error('New balance must be different from current balance');
      return;
    }

    startTransition(async () => {
      try {
        const result = await updateUserBalance(
          userId,
          balanceValue,
          reason.trim()
        );
        if (result.success) {
          toast.success(
            `Balance updated successfully! ${isIncrease ? '+' : ''}${balanceChange.toFixed(2)} BDT`
          );
          onClose();
          setNewBalance(currentBalance.toString());
          setReason('');
          router.refresh();
        } else {
          toast.error(result.error || 'Failed to update balance');
        }
      } catch (error) {
        toast.error('Something went wrong');
      }
    });
  };

  const handleClose = () => {
    setNewBalance(currentBalance.toString());
    setReason('');
    onClose();
  };

  return (
    <Modal
      title='Manage Balance'
      description={`Update balance for ${userName}`}
      isOpen={isOpen}
      onClose={handleClose}
    >
      <form onSubmit={handleSubmit} className='space-y-6'>
        {/* Current Balance Display */}
        <div className='bg-muted rounded-lg p-4'>
          <div className='flex items-center justify-between'>
            <span className='text-muted-foreground text-sm font-medium'>
              Current Balance
            </span>
            <span className='text-2xl font-bold'>
              {currentBalance.toFixed(2)} BDT
            </span>
          </div>
        </div>

        {/* New Balance Input */}
        <div className='space-y-2'>
          <Label htmlFor='newBalance'>New Balance (BDT)</Label>
          <div className='relative'>
            <Input
              id='newBalance'
              type='number'
              step='0.01'
              min='0'
              value={newBalance}
              onChange={(e) => setNewBalance(e.target.value)}
              placeholder='Enter new balance'
              required
              className={`pr-20 ${!isValidBalance ? 'border-red-500 focus:border-red-500' : ''}`}
            />
            <div className='text-muted-foreground absolute top-1/2 right-2 -translate-y-1/2 text-sm'>
              BDT
            </div>
          </div>
          {!isValidBalance && (
            <p className='text-sm text-red-500'>
              Please enter a valid balance (0 or greater)
            </p>
          )}
        </div>

        {/* Balance Change Preview */}
        {isValidBalance && balanceChange !== 0 && (
          <div
            className={`rounded-lg p-3 ${
              isIncrease
                ? 'border border-green-200 bg-green-50'
                : 'border border-red-200 bg-red-50'
            }`}
          >
            <div className='flex items-center justify-between'>
              <span className='text-sm font-medium'>
                {isIncrease ? 'Balance Increase' : 'Balance Decrease'}
              </span>
              <span
                className={`text-lg font-bold ${
                  isIncrease ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {isIncrease ? '+' : ''}
                {balanceChange.toFixed(2)} BDT
              </span>
            </div>
          </div>
        )}

        {/* Reason Input */}
        <div className='space-y-2'>
          <Label htmlFor='reason'>Reason for Balance Change *</Label>
          <Textarea
            id='reason'
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder='Enter reason for balance adjustment (minimum 5 characters)'
            required
            minLength={5}
            className={`${!hasReason ? 'border-red-500 focus:border-red-500' : ''}`}
            rows={3}
          />
          {!hasReason && (
            <p className='text-sm text-red-500'>
              Reason must be at least 5 characters long
            </p>
          )}
        </div>

        {/* Action Buttons */}
        <div className='flex w-full items-center justify-end space-x-2 pt-4'>
          <Button
            type='button'
            variant='outline'
            onClick={handleClose}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            type='submit'
            disabled={isPending || !isFormValid || balanceChange === 0}
            className={
              isIncrease
                ? 'bg-green-600 hover:bg-green-700'
                : 'bg-red-600 hover:bg-red-700'
            }
          >
            {isPending ? 'Updating...' : `Update Balance`}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
