'use client';
import { AlertModal } from '@/components/modal/alert-modal';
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
  deleteAdminAction,
  toggleAdminStatus
} from '@/lib/actions/admin.actions';
import { UserRole } from '@prisma/client';
import {
  IconDotsVertical,
  IconEdit,
  IconEye,
  IconTrash,
  IconUserCheck,
  IconUserX
} from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { AdminWithWallet } from './columns';

interface CellActionProps {
  data: AdminWithWallet;
}

export const CellAction: React.FC<CellActionProps> = ({ data }) => {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const onConfirm = async () => {
    setLoading(true);
    try {
      const result = await deleteAdminAction(data.id);
      if (result.success) {
        toast.success('Admin deleted successfully');
        setOpen(false);
        router.refresh();
      } else {
        toast.error(result.error || 'Failed to delete admin');
      }
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const onToggleStatus = () => {
    startTransition(async () => {
      try {
        const result = await toggleAdminStatus(data.id);
        if (result.success) {
          toast.success(
            `Admin ${result.admin?.isActive ? 'activated' : 'deactivated'} successfully`
          );
          router.refresh();
        } else {
          toast.error(result.error || 'Failed to update admin status');
        }
      } catch (error) {
        toast.error('Something went wrong');
      }
    });
  };

  const isProtectedAdmin = data.role === UserRole.SUPER_ADMIN;

  return (
    <>
      <AlertModal
        isOpen={open}
        onClose={() => setOpen(false)}
        onConfirm={onConfirm}
        loading={loading}
        title='Delete Admin'
        description={`Are you sure you want to delete admin "${data.name}"? This action cannot be undone and will also delete their wallet and transaction history.`}
      />
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant='ghost' className='h-8 w-8 p-0'>
            <span className='sr-only'>Open menu</span>
            <IconDotsVertical className='h-4 w-4' />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end'>
          <DropdownMenuLabel>Actions</DropdownMenuLabel>

          <DropdownMenuItem
            disabled={isProtectedAdmin}
            onClick={() => router.push(`/dashboard/admins/${data.id}`)}
          >
            <IconEye className='mr-2 h-4 w-4' /> View Details
          </DropdownMenuItem>

          <DropdownMenuItem
            disabled={isProtectedAdmin}
            onClick={() => router.push(`/dashboard/admins/${data.id}/edit`)}
          >
            <IconEdit className='mr-2 h-4 w-4' /> Edit Admin
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={onToggleStatus}
            disabled={isPending || (isProtectedAdmin && data.isActive)}
          >
            {data.isActive ? (
              <>
                <IconUserX className='mr-2 h-4 w-4' />
                {isProtectedAdmin ? 'Cannot Deactivate' : 'Deactivate'}
              </>
            ) : (
              <>
                <IconUserCheck className='mr-2 h-4 w-4' /> Activate
              </>
            )}
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={() => setOpen(true)}
            disabled={isProtectedAdmin}
            className={`${
              isProtectedAdmin
                ? 'text-muted-foreground cursor-not-allowed'
                : 'text-red-600 focus:text-red-600'
            }`}
          >
            <IconTrash className='mr-2 h-4 w-4' />
            {isProtectedAdmin ? 'Cannot Delete' : 'Delete Admin'}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};
