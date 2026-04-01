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
import { updateKycStatus } from '@/lib/actions/agent.actions';
import { KycStatus } from '@prisma/client';
import {
  IconCreditCard,
  IconDeviceMobile,
  IconDotsVertical,
  IconEdit,
  IconEye,
  IconLock,
  IconTrash,
  IconUserCheck,
  IconUserX,
  IconWallet
} from '@tabler/icons-react';

import { ChangePasswordModal } from '@/features/user/components/change-password-modal';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { AgentWithProfile } from './columns';

interface CellActionProps {
  data: AgentWithProfile;
}

export const CellAction: React.FC<CellActionProps> = ({ data }) => {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const router = useRouter();

  const onConfirm = async () => {
    setLoading(true);
    try {
      const { deleteAgentAction } = await import('@/lib/actions/agent.actions');
      const result = await deleteAgentAction(data.id);
      if (result.success) {
        toast.success('Agent deleted successfully');
        setOpen(false);
        router.refresh();
      } else {
        toast.error(result.error || 'Failed to delete agent');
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
        const { toggleAgentStatus } = await import(
          '@/lib/actions/agent.actions'
        );
        const result = await toggleAgentStatus(data.id);
        if (result.success) {
          toast.success(
            `Agent ${data.isActive ? 'deactivated' : 'activated'} successfully`
          );
          router.refresh();
        } else {
          toast.error(result.error || 'Failed to update agent status');
        }
      } catch (error) {
        toast.error('Something went wrong');
      }
    });
  };

  const onKycStatus = async (status: KycStatus) => {
    try {
      const result = await updateKycStatus(data?.agentProfile!.id, status);
      if (result.success) {
        toast.success('KYC status updated successfully');
        router.refresh();
      } else {
        toast.error(result.error || 'Failed to update KYC status');
      }
    } catch (error) {
      toast.error('Something went wrong');
    }
  };

  return (
    <>
      <AlertModal
        isOpen={open}
        onClose={() => setOpen(false)}
        onConfirm={onConfirm}
        loading={loading}
        title='Delete Agent'
        description={`Are you sure you want to delete agent "${data.name}"? This action cannot be undone and will also delete their wallet and transaction history.`}
      />
      <ChangePasswordModal
        isOpen={changePasswordOpen}
        onClose={() => setChangePasswordOpen(false)}
        userId={data.id}
        userName={data.name}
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
          <DropdownMenuItem asChild>
            <Link href={`/dashboard/agents/${data.id}`}>
              <IconEye className='mr-2 h-4 w-4' /> View Details
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={`/dashboard/agents/${data.id}/edit`}>
              <IconEdit className='mr-2 h-4 w-4' /> Edit Agent
            </Link>
          </DropdownMenuItem>
          {/* change password  only new password not current password  */}
          <DropdownMenuItem onClick={() => setChangePasswordOpen(true)}>
            <IconLock className='mr-2 h-4 w-4' /> Change Password
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={() => router.push(`/dashboard/agents/${data.id}/wallet`)}
          >
            <IconWallet className='mr-2 h-4 w-4' /> Manage Wallet
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={() => router.push(`/dashboard/agents/${data.id}/top-ups`)}
          >
            <IconCreditCard className='mr-2 h-4 w-4' /> Top-up Requests
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={() => router.push(`/dashboard/agents/${data.id}/devices`)}
          >
            <IconDeviceMobile className='mr-2 h-4 w-4' /> Manage Devices &
            Numbers
          </DropdownMenuItem>

          <DropdownMenuSeparator />
          <DropdownMenuLabel>KYC Status</DropdownMenuLabel>
          <DropdownMenuItem
            onClick={() => onKycStatus(KycStatus.APPROVED)}
            disabled={data.agentProfile?.kycStatus === KycStatus.APPROVED}
            className={
              data.agentProfile?.kycStatus === KycStatus.APPROVED
                ? 'bg-green-50 text-green-700'
                : ''
            }
          >
            <IconUserCheck className='mr-2 h-4 w-4' /> Approve KYC
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => onKycStatus(KycStatus.REJECTED)}
            disabled={data.agentProfile?.kycStatus === KycStatus.REJECTED}
            className={
              data.agentProfile?.kycStatus === KycStatus.REJECTED
                ? 'bg-red-50 text-red-700'
                : ''
            }
          >
            <IconUserX className='mr-2 h-4 w-4' /> Reject KYC
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => onKycStatus(KycStatus.PENDING)}
            disabled={data.agentProfile?.kycStatus === KycStatus.PENDING}
            className={
              data.agentProfile?.kycStatus === KycStatus.PENDING
                ? 'bg-yellow-50 text-yellow-700'
                : ''
            }
          >
            <IconCreditCard className='mr-2 h-4 w-4' /> Set as Pending
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={onToggleStatus} disabled={isPending}>
            {data.isActive ? (
              <>
                <IconUserX className='mr-2 h-4 w-4' />
                Deactivate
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
            <IconTrash className='mr-2 h-4 w-4' />
            Delete Agent
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};
