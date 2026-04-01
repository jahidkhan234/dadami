'use client';
import { AlertModal } from '@/components/modal/alert-modal';
import { BalanceManagementModal } from '@/features/user/components/balance-management-modal';
import { ChangePasswordModal } from '@/features/user/components/change-password-modal';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { deleteUserAction, toggleUserStatus } from '@/lib/actions/user.actions';
import {
  IconDotsVertical,
  IconEdit,
  IconEye,
  IconLock,
  IconTrash,
  IconUserCheck,
  IconUserX,
  IconWallet
} from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { UserWithWallet } from './columns';

interface CellActionProps {
  data: UserWithWallet;
}

export const CellAction: React.FC<CellActionProps> = ({ data }) => {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [balanceManagementOpen, setBalanceManagementOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const onConfirm = async () => {
    setLoading(true);
    try {
      const result = await deleteUserAction(data.id);
      if (result.success) {
        toast.success('User deleted successfully');
        setOpen(false);
        router.refresh();
      } else {
        toast.error(result.error || 'Failed to delete user');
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
        const result = await toggleUserStatus(data.id);
        if (result.success) {
          toast.success(
            `User ${result.user?.isActive ? 'activated' : 'deactivated'} successfully`
          );
          router.refresh();
        } else {
          toast.error(result.error || 'Failed to update user status');
        }
      } catch (error) {
        toast.error('Something went wrong');
      }
    });
  };

  return (
    <>
      <AlertModal
        isOpen={open}
        onClose={() => setOpen(false)}
        onConfirm={onConfirm}
        loading={loading}
        title='Delete User'
        description='Are you sure you want to delete this user? This action cannot be undone and will also delete their wallet and transaction history.'
      />
      <ChangePasswordModal
        isOpen={changePasswordOpen}
        onClose={() => setChangePasswordOpen(false)}
        userId={data.id}
        userName={data.name}
      />
      <BalanceManagementModal
        isOpen={balanceManagementOpen}
        onClose={() => setBalanceManagementOpen(false)}
        userId={data.id}
        userName={data.name}
        currentBalance={data.wallet?.balance || 0}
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
            onClick={() => router.push(`/dashboard/users/${data.id}`)}
          >
            <IconEye className='mr-2 h-4 w-4' /> View Details
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={() => router.push(`/dashboard/users/${data.id}/edit`)}
          >
            <IconEdit className='mr-2 h-4 w-4' /> Edit User
          </DropdownMenuItem>

          {/* change password  only new password not current password  */}
          <DropdownMenuItem onClick={() => setChangePasswordOpen(true)}>
            <IconLock className='mr-2 h-4 w-4' /> Change Password
          </DropdownMenuItem>

          {/* balance management no transaction history  */}
          <DropdownMenuItem onClick={() => setBalanceManagementOpen(true)}>
            <IconWallet className='mr-2 h-4 w-4' /> Manage Balance
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={onToggleStatus} disabled={isPending}>
            {data.isActive ? (
              <>
                <IconUserX className='mr-2 h-4 w-4' /> Deactivate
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
            className='text-red-600 focus:text-red-600'
          >
            <IconTrash className='mr-2 h-4 w-4' /> Delete User
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};
