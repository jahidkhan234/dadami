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
import {
  IconDotsVertical,
  IconEye,
  IconEdit,
  IconTrash,
  IconToggleLeft,
  IconToggleRight
} from '@tabler/icons-react';
import { useState } from 'react';
import { BonusConfigDetailsModal } from './bonus-config-details-modal';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { BonusConfig } from '@prisma/client';

interface CellActionProps {
  data: BonusConfig;
}

export const CellAction: React.FC<CellActionProps> = ({ data }) => {
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleToggleStatus = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `/api/admin/bonus-configs/${data.id}/toggle`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.ok) {
        toast.success(
          `Bonus config ${data.isActive ? 'deactivated' : 'activated'} successfully`
        );
        router.refresh();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to update bonus config status');
      }
    } catch (error) {
      toast.error('An error occurred while updating bonus config status');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/admin/bonus-configs/${data.id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        toast.success('Bonus config deleted successfully');
        router.refresh();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to delete bonus config');
      }
    } catch (error) {
      toast.error('An error occurred while deleting bonus config');
    } finally {
      setIsLoading(false);
      setIsDeleteOpen(false);
    }
  };

  return (
    <>
      <BonusConfigDetailsModal
        config={data as BonusConfig}
        isOpen={isViewOpen}
        onClose={() => setIsViewOpen(false)}
      />

      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Bonus Config</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this bonus config? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isLoading}
              className='bg-red-600 hover:bg-red-700'
            >
              Delete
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
          <DropdownMenuItem onClick={handleToggleStatus} disabled={isLoading}>
            {data.isActive ? (
              <>
                <IconToggleLeft className='mr-2 h-4 w-4' /> Deactivate
              </>
            ) : (
              <>
                <IconToggleRight className='mr-2 h-4 w-4' /> Activate
              </>
            )}
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => setIsDeleteOpen(true)}
            className='text-red-600'
          >
            <IconTrash className='mr-2 h-4 w-4' /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};
