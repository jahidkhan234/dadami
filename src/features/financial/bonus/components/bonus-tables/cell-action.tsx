'use client';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog';
import { Bonus, BonusStatus } from '@prisma/client';
import {
  IconDotsVertical,
  IconEye,
  IconCheck,
  IconX
} from '@tabler/icons-react';
import { useState } from 'react';
import { BonusDetailsModal } from './bonus-details-modal';
import { updateBonusStatus } from '@/lib/actions/bonus-admin.actions';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

interface CellActionProps {
  data: Bonus & {
    user?: {
      id: string;
      name: string | null;
      username: string | null;
      email: string | null;
    };
  };
}

export const CellAction: React.FC<CellActionProps> = ({ data }) => {
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isApproveOpen, setIsApproveOpen] = useState(false);
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleStatusUpdate = async (status: BonusStatus) => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('bonusId', data.id);
      formData.append('status', status);

      const result = await updateBonusStatus(formData);

      if (result.success) {
        toast.success(`Bonus ${status.toLowerCase()} successfully`);
        router.refresh();
      } else {
        toast.error(result.error || 'Failed to update bonus status');
      }
    } catch (error) {
      toast.error('An error occurred while updating bonus status');
    } finally {
      setIsLoading(false);
      setIsApproveOpen(false);
      setIsRejectOpen(false);
    }
  };

  return (
    <>
      <BonusDetailsModal
        bonus={data}
        isOpen={isViewOpen}
        onClose={() => setIsViewOpen(false)}
      />

      <AlertDialog open={isApproveOpen} onOpenChange={setIsApproveOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Approve Bonus</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to approve this bonus? The user will be able
              to claim it.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleStatusUpdate(BonusStatus.APPROVED)}
              disabled={isLoading}
            >
              Approve
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={isRejectOpen} onOpenChange={setIsRejectOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reject Bonus</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to reject this bonus? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleStatusUpdate(BonusStatus.REJECTED)}
              disabled={isLoading}
              className='bg-red-600 hover:bg-red-700'
            >
              Reject
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant='ghost' className='h-8 w-8 p-0'>
            <span className='sr-only'>Open menu</span>
            <IconDotsVertical className='h-4 w-4' />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end'>
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => setIsViewOpen(true)}>
            <IconEye className='mr-2 h-4 w-4' /> View Details
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {data.status === BonusStatus.PENDING && (
            <>
              <DropdownMenuItem
                onClick={() => setIsApproveOpen(true)}
                className='text-green-600'
              >
                <IconCheck className='mr-2 h-4 w-4' /> Approve
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setIsRejectOpen(true)}
                className='text-red-600'
              >
                <IconX className='mr-2 h-4 w-4' /> Reject
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};
