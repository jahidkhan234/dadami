'use client';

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
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { updateWithdrawalStatus } from '@/lib/actions/withdrawal.actions';
import { zodResolver } from '@hookform/resolvers/zod';
import { WithdrawalStatus } from '@prisma/client';
import {
  IconAlertCircle,
  IconCheck,
  IconLoader2,
  IconX
} from '@tabler/icons-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

const StatusUpdateSchema = z.object({
  status: z.nativeEnum(WithdrawalStatus),
  notes: z.string().optional(),
  disputeReason: z.string().optional()
});

interface StatusUpdateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  withdrawalId: string;
  currentStatus: WithdrawalStatus;
  onSuccess: () => void;
}

export function StatusUpdateDialog({
  open,
  onOpenChange,
  withdrawalId,
  currentStatus,
  onSuccess
}: StatusUpdateDialogProps) {
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<z.infer<typeof StatusUpdateSchema>>({
    resolver: zodResolver(StatusUpdateSchema),
    defaultValues: {
      status: currentStatus,
      notes: '',
      disputeReason: ''
    }
  });

  const handleOpenChange = (open: boolean) => {
    onOpenChange(open);
    if (open) {
      form.reset({
        status: currentStatus,
        notes: '',
        disputeReason: ''
      });
    }
  };

  const onSubmit = async (data: z.infer<typeof StatusUpdateSchema>) => {
    setSubmitting(true);
    try {
      const result = await updateWithdrawalStatus({
        withdrawalId,
        status: data.status,
        notes: data.notes,
        disputeReason: data.disputeReason
      });

      if (result.success) {
        toast.success('Withdrawal status updated successfully');
        onSuccess();
        onOpenChange(false);
        form.reset();
      } else {
        toast.error(result.error || 'Failed to update status');
      }
    } catch (error) {
      toast.error('Failed to update status');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusIcon = (status: WithdrawalStatus) => {
    switch (status) {
      case 'COMPLETED':
        return <IconCheck className='h-4 w-4 text-green-600' />;
      case 'PENDING':
      case 'ASSIGNED':
      case 'PROCESSING':
        return <IconLoader2 className='h-4 w-4 text-yellow-600' />;
      case 'FAILED':
      case 'CANCELLED':
        return <IconX className='h-4 w-4 text-red-600' />;
      case 'DISPUTED':
        return <IconAlertCircle className='h-4 w-4 text-orange-600' />;
      default:
        return <IconLoader2 className='h-4 w-4 text-gray-600' />;
    }
  };

  const getStatusLabel = (status: WithdrawalStatus) => {
    switch (status) {
      case 'PENDING':
        return 'Pending';
      case 'ASSIGNED':
        return 'Assigned';
      case 'PROCESSING':
        return 'Processing';
      case 'COMPLETED':
        return 'Completed';
      case 'FAILED':
        return 'Failed';
      case 'CANCELLED':
        return 'Cancelled';
      case 'DISPUTED':
        return 'Disputed';
      case 'RESOLVED':
        return 'Resolved';
      default:
        return status;
    }
  };

  const statusOptions = [
    { value: 'PENDING', label: 'Pending' },
    { value: 'ASSIGNED', label: 'Assigned' },
    { value: 'PROCESSING', label: 'Processing' },
    { value: 'COMPLETED', label: 'Completed' },
    { value: 'FAILED', label: 'Failed' },
    { value: 'CANCELLED', label: 'Cancelled' },
    { value: 'DISPUTED', label: 'Disputed' },
    { value: 'RESOLVED', label: 'Resolved' }
  ];

  const selectedStatus = form.watch('status');
  const showDisputeReason = selectedStatus === 'DISPUTED';

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle className='flex items-center space-x-2'>
            {getStatusIcon(currentStatus)}
            <span>Update Status</span>
          </DialogTitle>
          <DialogDescription>
            Update the status of this withdrawal request.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
            {/* Current Status Info */}
            <div className='bg-muted rounded-lg p-3'>
              <div className='text-sm font-medium'>Current Status</div>
              <div className='text-muted-foreground text-sm'>
                {getStatusLabel(currentStatus)}
              </div>
            </div>

            {/* Status Selection */}
            <FormField
              control={form.control}
              name='status'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New Status</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder='Select new status' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {statusOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          <div className='flex items-center space-x-2'>
                            {getStatusIcon(option.value as WithdrawalStatus)}
                            <span>{option.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Select the new status for this withdrawal.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Dispute Reason */}
            {showDisputeReason && (
              <FormField
                control={form.control}
                name='disputeReason'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dispute Reason</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder='Enter the reason for disputing this withdrawal...'
                        className='resize-none'
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Provide a detailed reason for disputing this withdrawal.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {/* Notes */}
            <FormField
              control={form.control}
              name='notes'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder='Add any additional notes...'
                      className='resize-none'
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Internal notes about this status change.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => onOpenChange(false)}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                type='submit'
                disabled={submitting || selectedStatus === currentStatus}
              >
                {submitting ? (
                  <>
                    <IconLoader2 className='mr-2 h-4 w-4 animate-spin' />
                    Updating...
                  </>
                ) : (
                  <>
                    <IconCheck className='mr-2 h-4 w-4' />
                    Update Status
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
