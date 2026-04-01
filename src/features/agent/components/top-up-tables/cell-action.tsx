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
  IconCheck,
  IconCreditCard,
  IconDotsVertical,
  IconEye,
  IconUser,
  IconX
} from '@tabler/icons-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { ApprovalModal } from '../approval-modal';
import { TopUpRequestWithAgent } from './columns';

interface CellActionProps {
  data: TopUpRequestWithAgent;
}

export const CellAction: React.FC<CellActionProps> = ({ data }) => {
  const [loading, setLoading] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [approvalModalOpen, setApprovalModalOpen] = useState(false);
  const router = useRouter();

  const handleVerify = async (
    topUpId: string,
    isApproved: boolean,
    modifyAmount: number
  ) => {
    try {
      const { verifyAgentTopUp } = await import('@/lib/actions/agent.actions');

      const result = await verifyAgentTopUp(topUpId, isApproved, modifyAmount);

      if (result.success) {
        toast.success(
          isApproved
            ? 'Top-up approved successfully'
            : 'Top-up rejected successfully'
        );
        setApprovalModalOpen(false);
        router.refresh();
      } else {
        toast.error(
          (result as { error: string }).error || 'Failed to verify top-up'
        );
      }
    } catch (error) {
      toast.error('Something went wrong');
    }
  };

  const handleViewProof = () => {
    if (data.evidenceImage) {
      window.open(data.evidenceImage, '_blank');
    } else {
      toast.error('No proof document available');
    }
  };

  const isVerified = data.verifiedAt;

  // optional: super admin can refresh exchange rate (if fetched dynamically)
  return (
    <>
      <AlertModal
        isOpen={open}
        onClose={() => setOpen(false)}
        onConfirm={() => handleVerify(data.id, false, 0)}
        loading={loading}
        title='Reject Top-up'
        description={`Are you sure you want to reject this top-up request from agent ${
          data.agent?.username || data.agentUserId
        }? This action cannot be undone.`}
      />

      <ApprovalModal
        data={data}
        approvalModalOpen={approvalModalOpen}
        setApprovalModalOpen={setApprovalModalOpen}
      />

      {/* Action Dropdown */}
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant='ghost' className='h-8 w-8 p-0'>
            <span className='sr-only'>Open menu</span>
            <IconDotsVertical className='h-4 w-4' />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end'>
          <DropdownMenuLabel>Actions</DropdownMenuLabel>

          {data.evidenceImage && (
            <DropdownMenuItem onClick={handleViewProof}>
              <IconEye className='mr-2 h-4 w-4' /> View Proof
            </DropdownMenuItem>
          )}

          <Link href={`/dashboard/agents/${data.agent?.id}`}>
            <DropdownMenuItem>
              <IconUser className='mr-2 h-4 w-4' /> View Agent
            </DropdownMenuItem>
          </Link>

          {!isVerified && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setApprovalModalOpen(true)}
                disabled={isPending}
                className='text-green-600 focus:text-green-600'
              >
                <IconCheck className='mr-2 h-4 w-4' /> Approve TopUp
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setOpen(true)}
                disabled={isPending}
                className='text-red-600 focus:text-red-600'
              >
                <IconX className='mr-2 h-4 w-4' /> Reject TopUp
              </DropdownMenuItem>
            </>
          )}

          {isVerified && (
            <DropdownMenuItem disabled>
              <IconCreditCard className='mr-2 h-4 w-4' />
              {data.verifiedBy ? 'Approved' : 'Rejected'}
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};
