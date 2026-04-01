'use client';
import { AlertModal } from '@/components/modal/alert-modal';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  cancelTurnoverRequirementAction,
  completeTurnoverRequirementAction,
  updateTurnoverRequirementAction
} from '@/lib/actions/turnover-admin.actions';
import { TurnoverStatus } from '@prisma/client';
import {
  IconCheck,
  IconDotsVertical,
  IconEdit,
  IconX
} from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { TurnoverWithUser } from './columns';

interface CellActionProps {
  data: TurnoverWithUser;
}

export const CellAction: React.FC<CellActionProps> = ({ data }) => {
  const [loading, setLoading] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [completeDialogOpen, setCompleteDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  // Edit form state
  const [requiredAmount, setRequiredAmount] = useState(
    data.requiredAmount.toString()
  );
  const [multiplier, setMultiplier] = useState(data.multiplier.toString());

  // Cancel form state
  const [cancelReason, setCancelReason] = useState('');

  const canEdit = data.status === TurnoverStatus.PENDING;
  const canComplete = data.status === TurnoverStatus.PENDING;
  const canCancel = data.status === TurnoverStatus.PENDING;

  const onEdit = () => {
    setRequiredAmount(data.requiredAmount.toString());
    setMultiplier(data.multiplier.toString());
    setEditDialogOpen(true);
  };

  const onEditSubmit = () => {
    startTransition(async () => {
      try {
        const formData = new FormData();
        formData.append('id', data.id);
        formData.append('requiredAmount', requiredAmount);
        formData.append('multiplier', multiplier);

        const result = await updateTurnoverRequirementAction(formData);
        if (result.success) {
          toast.success('Turnover requirement updated successfully');
          setEditDialogOpen(false);
          router.refresh();
        } else {
          toast.error(
            result.message || 'Failed to update turnover requirement'
          );
        }
      } catch (error) {
        toast.error('Something went wrong');
      }
    });
  };

  const onComplete = () => {
    startTransition(async () => {
      try {
        const formData = new FormData();
        formData.append('id', data.id);

        const result = await completeTurnoverRequirementAction(formData);
        if (result.success) {
          toast.success('Turnover requirement marked as completed');
          setCompleteDialogOpen(false);
          router.refresh();
        } else {
          toast.error(
            result.message || 'Failed to complete turnover requirement'
          );
        }
      } catch (error) {
        toast.error('Something went wrong');
      }
    });
  };

  const onCancel = () => {
    startTransition(async () => {
      try {
        const formData = new FormData();
        formData.append('id', data.id);
        if (cancelReason.trim()) {
          formData.append('reason', cancelReason.trim());
        }

        const result = await cancelTurnoverRequirementAction(formData);
        if (result.success) {
          toast.success('Turnover requirement cancelled');
          setCancelDialogOpen(false);
          setCancelReason('');
          router.refresh();
        } else {
          toast.error(
            result.message || 'Failed to cancel turnover requirement'
          );
        }
      } catch (error) {
        toast.error('Something went wrong');
      }
    });
  };

  return (
    <>
      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Turnover Requirement</DialogTitle>
            <DialogDescription>
              Update the required amount and multiplier for this turnover
              requirement.
            </DialogDescription>
          </DialogHeader>

          <div className='space-y-4'>
            <div className='grid grid-cols-2 gap-4'>
              <div>
                <Label className='text-sm font-medium'>Current Required</Label>
                <div className='bg-muted rounded p-2 font-mono text-sm'>
                  ৳
                  {data.requiredAmount.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}
                </div>
              </div>
              <div>
                <Label className='text-sm font-medium'>
                  Current Multiplier
                </Label>
                <div className='bg-muted rounded p-2 font-mono text-sm'>
                  {data.multiplier.toFixed(2)}x
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor='requiredAmount'>Required Amount</Label>
              <Input
                id='requiredAmount'
                type='number'
                step='0.01'
                min='0'
                value={requiredAmount}
                onChange={(e) => setRequiredAmount(e.target.value)}
                placeholder='Enter required amount'
              />
            </div>

            <div>
              <Label htmlFor='multiplier'>Multiplier (Percentage)</Label>
              <Input
                id='multiplier'
                type='number'
                step='0.01'
                min='0'
                value={multiplier}
                onChange={(e) => setMultiplier(e.target.value)}
                placeholder='e.g., 1.0 for 1x, 2.0 for 2x'
              />
              <p className='text-muted-foreground mt-1 text-xs'>
                Multiplier:{' '}
                {multiplier ? parseFloat(multiplier).toFixed(2) : '0.00'}x (
                {multiplier
                  ? ((parseFloat(multiplier) - 1) * 100).toFixed(0)
                  : '0'}
                % bonus)
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant='outline'
              onClick={() => setEditDialogOpen(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button onClick={onEditSubmit} disabled={isPending}>
              {isPending ? 'Updating...' : 'Update'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Complete Dialog */}
      <Dialog open={completeDialogOpen} onOpenChange={setCompleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Complete Turnover Requirement</DialogTitle>
            <DialogDescription>
              Mark this turnover requirement as completed. This will update the
              status but will not affect wallet balances.
            </DialogDescription>
          </DialogHeader>

          <div className='space-y-4'>
            <div className='bg-muted rounded-lg p-4'>
              <div className='space-y-2 text-sm'>
                <div className='flex justify-between'>
                  <span className='text-muted-foreground'>Required:</span>
                  <span className='font-mono font-medium'>
                    ৳
                    {data.requiredAmount.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })}
                  </span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-muted-foreground'>Fulfilled:</span>
                  <span className='font-mono'>
                    ৳
                    {data.fulfilledAmount.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })}
                  </span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-muted-foreground'>Remaining:</span>
                  <span className='font-mono font-semibold text-orange-600 dark:text-orange-400'>
                    ৳
                    {data.remainingAmount.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant='outline'
              onClick={() => setCompleteDialogOpen(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button onClick={onComplete} disabled={isPending}>
              {isPending ? 'Completing...' : 'Mark as Completed'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Dialog */}
      <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Turnover Requirement</DialogTitle>
            <DialogDescription>
              Cancel this turnover requirement. You can optionally provide a
              reason for cancellation.
            </DialogDescription>
          </DialogHeader>

          <div className='space-y-4'>
            <div>
              <Label htmlFor='cancelReason'>Reason (Optional)</Label>
              <Textarea
                id='cancelReason'
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder='Enter cancellation reason...'
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant='outline'
              onClick={() => {
                setCancelDialogOpen(false);
                setCancelReason('');
              }}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={onCancel}
              disabled={isPending}
              variant='destructive'
            >
              {isPending ? 'Cancelling...' : 'Cancel Requirement'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant='ghost' className='h-8 w-8 p-0'>
            <span className='sr-only'>Open menu</span>
            <IconDotsVertical className='h-4 w-4' />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end'>
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuSeparator />

          {canEdit && (
            <DropdownMenuItem onClick={onEdit}>
              <IconEdit className='mr-2 h-4 w-4' /> Edit
            </DropdownMenuItem>
          )}

          {canComplete && (
            <DropdownMenuItem
              onClick={() => setCompleteDialogOpen(true)}
              className='text-green-600'
            >
              <IconCheck className='mr-2 h-4 w-4' /> Mark Complete
            </DropdownMenuItem>
          )}

          {canCancel && (
            <DropdownMenuItem
              onClick={() => setCancelDialogOpen(true)}
              className='text-red-600'
            >
              <IconX className='mr-2 h-4 w-4' /> Cancel
            </DropdownMenuItem>
          )}

          {!canEdit && !canComplete && !canCancel && (
            <DropdownMenuItem disabled>
              <span className='text-muted-foreground text-sm'>
                No actions available
              </span>
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};
