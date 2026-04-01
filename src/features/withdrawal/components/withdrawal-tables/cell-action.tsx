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
  unassignWithdrawalFromAgent,
  updateWithdrawalStatus
} from '@/lib/actions/withdrawal.actions';
import {
  IconArrowBackUp,
  IconDotsVertical,
  IconEye,
  IconSettings,
  IconUserCheck,
  IconUserX
} from '@tabler/icons-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { WithdrawalWithDetails } from '../../types';
import { AssignAgentDialog } from '../assign-agent-dialog';
import { StatusUpdateDialog } from '../status-update-dialog';
import { WithdrawalDetailsModal } from '../withdrawal-details-modal';

interface CellActionProps {
  data: WithdrawalWithDetails;
  onRefresh?: () => void;
}

export const CellAction: React.FC<CellActionProps> = ({ data, onRefresh }) => {
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [unassignLoading, setUnassignLoading] = useState(false);

  const onViewDetails = () => {
    setDetailsModalOpen(true);
  };

  const onAssignAgent = () => {
    setAssignDialogOpen(true);
  };

  const onUpdateStatus = () => {
    setStatusDialogOpen(true);
  };

  const onApprove = async () => {
    try {
      const result = await updateWithdrawalStatus({
        withdrawalId: data.id,
        status: 'COMPLETED',
        notes: 'Withdrawal approved by admin'
      });

      if (result.success) {
        toast.success('Withdrawal approved successfully');
        onRefresh?.();
      } else {
        toast.error(result.error || 'Failed to approve withdrawal');
      }
    } catch (error) {
      toast.error('Failed to approve withdrawal');
    }
  };

  const onReject = async () => {
    try {
      const result = await updateWithdrawalStatus({
        withdrawalId: data.id,
        status: 'CANCELLED',
        notes: 'Withdrawal rejected by admin'
      });

      if (result.success) {
        toast.success('Withdrawal rejected successfully');
        onRefresh?.();
      } else {
        toast.error(result.error || 'Failed to reject withdrawal');
      }
    } catch (error) {
      toast.error('Failed to reject withdrawal');
    }
  };

  const onAssignSuccess = () => {
    onRefresh?.();
  };

  const onStatusUpdateSuccess = () => {
    onRefresh?.();
  };

  const canAssign = ['PENDING', 'ASSIGNED'].includes(data.status);
  const isAssigned = data.status === 'ASSIGNED';
  const canApprove = ['ASSIGNED', 'PROCESSING'].includes(data.status);
  const canReject = ['PENDING', 'ASSIGNED', 'PROCESSING'].includes(data.status);
  const canUpdateStatus = [
    'PENDING',
    'ASSIGNED',
    'PROCESSING',
    'DISPUTED'
  ].includes(data.status);
  const canUnassign = data.status === 'ASSIGNED';

  const onUnassign = async () => {
    setUnassignLoading(true);
    try {
      const result = await unassignWithdrawalFromAgent({
        withdrawalId: data.id
      });

      if (result.success) {
        toast.success('Withdrawal returned to queue');
        onRefresh?.();
      } else {
        toast.error(result.error || 'Failed to unassign withdrawal');
      }
    } catch (error) {
      toast.error('Failed to unassign withdrawal');
    } finally {
      setUnassignLoading(false);
    }
  };

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant='ghost' className='h-8 w-8 p-0'>
            <span className='sr-only'>Open menu</span>
            <IconDotsVertical className='h-4 w-4' />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end'>
          <DropdownMenuLabel>Actions</DropdownMenuLabel>

          <DropdownMenuItem onClick={onViewDetails}>
            <IconEye className='mr-2 h-4 w-4' /> View Details
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          {canAssign && (
            <DropdownMenuItem onClick={onAssignAgent}>
              <IconUserCheck className='mr-2 h-4 w-4' />
              {isAssigned ? 'Change Assigned Agent' : 'Assign Agent'}
            </DropdownMenuItem>
          )}

          {canUnassign && (
            <DropdownMenuItem onClick={onUnassign} disabled={unassignLoading}>
              <IconArrowBackUp className='mr-2 h-4 w-4' />
              {unassignLoading ? 'Returning...' : 'Assign Back'}
            </DropdownMenuItem>
          )}

          {canApprove && (
            <DropdownMenuItem onClick={onApprove}>
              <IconUserCheck className='mr-2 h-4 w-4' /> Approve
            </DropdownMenuItem>
          )}

          {canReject && (
            <DropdownMenuItem onClick={onReject}>
              <IconUserX className='mr-2 h-4 w-4' /> Reject
            </DropdownMenuItem>
          )}

          {canUpdateStatus && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onUpdateStatus}>
                <IconSettings className='mr-2 h-4 w-4' /> Update Status
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Modals */}
      <WithdrawalDetailsModal
        open={detailsModalOpen}
        onOpenChange={setDetailsModalOpen}
        withdrawalId={data.id}
      />

      <AssignAgentDialog
        open={assignDialogOpen}
        onOpenChange={setAssignDialogOpen}
        withdrawalId={data.id}
        withdrawalAmount={data.amount}
        onSuccess={onAssignSuccess}
        currentAgentId={data.assignedAgent?.id}
        currentAgentName={
          data.assignedAgent?.name || data.assignedAgent?.username
        }
        currentStatus={data.status}
      />

      <StatusUpdateDialog
        open={statusDialogOpen}
        onOpenChange={setStatusDialogOpen}
        withdrawalId={data.id}
        currentStatus={data.status}
        onSuccess={onStatusUpdateSuccess}
      />
    </>
  );
};
