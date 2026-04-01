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

import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { updateDepositStatus } from '@/lib/actions/deposit.actions';
import { TransactionStatus } from '@prisma/client';
import {
  IconCheck,
  IconClock,
  IconCopy,
  IconDotsVertical,
  IconDownload,
  IconEdit,
  IconEye,
  IconX
} from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { DepositWithUser } from './columns';

interface CellActionProps {
  data: DepositWithUser;
}

export const CellAction: React.FC<CellActionProps> = ({ data }) => {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [selectedStatus, setSelectedStatus] = useState<TransactionStatus>(
    data.status
  );
  const [adminNotes, setAdminNotes] = useState('');
  const router = useRouter();

  const onConfirm = async () => {
    // This would be for deletion - not implemented for deposits
    setLoading(false);
    setOpen(false);
  };

  const onStatusUpdate = () => {
    startTransition(async () => {
      try {
        const formData = new FormData();
        formData.append('transactionId', data.id);
        formData.append('status', selectedStatus);
        if (adminNotes.trim()) {
          formData.append('adminNotes', adminNotes);
        }

        const result = await updateDepositStatus(formData);
        if (result.success) {
          toast.success(
            `Deposit status updated to ${selectedStatus.toLowerCase()}`
          );
          setStatusDialogOpen(false);
          setAdminNotes('');
          router.refresh();
        } else {
          toast.error(result.error || 'Failed to update deposit status');
        }
      } catch (error) {
        toast.error('Something went wrong');
      }
    });
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const canUpdateStatus = data.status !== TransactionStatus.SUCCESS;
  const isProcessing = data.status === TransactionStatus.PENDING;

  return (
    <>
      <AlertModal
        isOpen={open}
        onClose={() => setOpen(false)}
        onConfirm={onConfirm}
        loading={loading}
        title='Confirm Action'
        description='This action cannot be undone.'
      />

      {/* Status Update Dialog */}
      <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Deposit Status</DialogTitle>
            <DialogDescription>
              Change the status of this deposit. This action will affect the
              user's wallet balance.
            </DialogDescription>
          </DialogHeader>

          <div className='space-y-4'>
            <div className='grid grid-cols-2 gap-4'>
              <div>
                <Label className='text-sm font-medium'>Current Status</Label>
                <div className='bg-muted rounded p-2 text-sm'>
                  {data.status}
                </div>
              </div>
              <div>
                <Label className='text-sm font-medium'>Amount</Label>
                <div className='bg-muted rounded p-2 font-mono text-sm'>
                  {data.user?.currency === 'BDT' ? '৳' : '$'}
                  {data.amount?.toFixed(2)}
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor='status'>New Status</Label>
              <Select
                value={selectedStatus}
                onValueChange={(value) =>
                  setSelectedStatus(value as TransactionStatus)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={TransactionStatus.PENDING}>
                    Pending
                  </SelectItem>
                  <SelectItem value={TransactionStatus.SUCCESS}>
                    Success
                  </SelectItem>
                  <SelectItem value={TransactionStatus.FAILED}>
                    Failed
                  </SelectItem>
                  <SelectItem value={TransactionStatus.CANCELLED}>
                    Cancelled
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor='notes'>Admin Notes</Label>
              <Textarea
                id='notes'
                placeholder='Add notes about this status change...'
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                rows={3}
              />
            </div>

            {selectedStatus === TransactionStatus.SUCCESS &&
              data.status !== TransactionStatus.SUCCESS && (
                <div className='rounded-md border border-green-200 bg-green-50 p-3'>
                  <p className='text-sm text-green-800'>
                    ✅ This will add {data.user?.currency === 'BDT' ? '৳' : '$'}
                    {data.amount.toFixed(2)} to the user's wallet balance.
                  </p>
                </div>
              )}

            {selectedStatus === TransactionStatus.FAILED &&
              data.status === TransactionStatus.SUCCESS && (
                <div className='rounded-md border border-red-200 bg-red-50 p-3'>
                  <p className='text-sm text-red-800'>
                    ⚠️ This will deduct{' '}
                    {data.user.currency === 'BDT' ? '৳' : '$'}
                    {data.amount.toFixed(2)} from the user's wallet balance.
                  </p>
                </div>
              )}
          </div>

          <DialogFooter>
            <Button
              variant='outline'
              onClick={() => setStatusDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={onStatusUpdate}
              disabled={isPending || selectedStatus === data.status}
            >
              {isPending ? 'Updating...' : 'Update Status'}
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
        <DropdownMenuContent align='end' className='w-48'>
          <DropdownMenuLabel>Actions</DropdownMenuLabel>

          <DropdownMenuItem
            onClick={() => router.push(`/dashboard/deposits/${data.id}`)}
          >
            <IconEye className='mr-2 h-4 w-4' /> View Details
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={() => router.push(`/dashboard/users/${data.user.id}`)}
          >
            <IconEye className='mr-2 h-4 w-4' /> View User
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={() => copyToClipboard(data.id, 'Transaction ID')}
          >
            <IconCopy className='mr-2 h-4 w-4' /> Copy ID
          </DropdownMenuItem>

          {data.trxId && (
            <DropdownMenuItem
              onClick={() =>
                copyToClipboard(data.trxId!, 'Transaction Reference')
              }
            >
              <IconCopy className='mr-2 h-4 w-4' /> Copy Reference
            </DropdownMenuItem>
          )}

          <DropdownMenuItem
            onClick={() => copyToClipboard(data.user.email, 'User Email')}
          >
            <IconCopy className='mr-2 h-4 w-4' /> Copy User Email
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          {canUpdateStatus && (
            <>
              {data.status === TransactionStatus.PENDING && (
                <>
                  <DropdownMenuItem
                    onClick={() => {
                      setSelectedStatus(TransactionStatus.SUCCESS);
                      setStatusDialogOpen(true);
                    }}
                    className='text-green-600'
                  >
                    <IconCheck className='mr-2 h-4 w-4' /> Approve
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      setSelectedStatus(TransactionStatus.FAILED);
                      setStatusDialogOpen(true);
                    }}
                    className='text-red-600'
                  >
                    <IconX className='mr-2 h-4 w-4' /> Reject
                  </DropdownMenuItem>
                </>
              )}

              <DropdownMenuItem onClick={() => setStatusDialogOpen(true)}>
                <IconEdit className='mr-2 h-4 w-4' /> Change Status
              </DropdownMenuItem>
            </>
          )}

          {isProcessing && (
            <DropdownMenuItem
              onClick={() => {
                setSelectedStatus(TransactionStatus.SUCCESS);
                setStatusDialogOpen(true);
              }}
              className='text-blue-600'
            >
              <IconClock className='mr-2 h-4 w-4' /> Mark Complete
            </DropdownMenuItem>
          )}

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={() => {
              // Generate and download receipt
              const receiptData = {
                id: data.id,
                trxId: data.trxId,
                amount: data.amount,
                currency: data.user.currency,
                user: data.user.name,
                status: data.status,
                date: new Date(data.createdAt).toLocaleString(),
                channel: data.channel,
                description: data.description
              };

              const blob = new Blob([JSON.stringify(receiptData, null, 2)], {
                type: 'application/json'
              });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `deposit-${data.id}.json`;
              a.click();
              URL.revokeObjectURL(url);

              toast.success('Receipt downloaded');
            }}
          >
            <IconDownload className='mr-2 h-4 w-4' /> Download Receipt
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};
