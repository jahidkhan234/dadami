'use client';

import { Button } from '@/components/ui/button';
import { BulkAssignAgentDialog } from '@/features/withdrawal/components/bulk-assign-agent-dialog';
import { WithdrawalWithDetails } from '@/features/withdrawal/types';
import type { Table } from '@tanstack/react-table';
import { useState } from 'react';

interface AssignBulkWithdrawRQProps<TData> {
  title: string;
  table: Table<TData>;
}

function AssignBulkWithdrawRQ<TData>({
  title,
  table
}: AssignBulkWithdrawRQProps<TData>) {
  const [dialogOpen, setDialogOpen] = useState(false);

  const selectedRows = table.getSelectedRowModel()?.rows;
  const selectedWithdrawals =
    selectedRows?.map((row) => row.original as WithdrawalWithDetails) || [];

  // Calculate total amount
  const selectedDataTotalAmount = selectedWithdrawals.reduce(
    (acc, curr) => acc + (typeof curr?.amount === 'number' ? curr?.amount : 0),
    0
  );

  const isDisabled = selectedRows?.length === 0;

  const handleAssignBulkWithdrawRQ = () => {
    setDialogOpen(true);
  };

  const handleSuccess = () => {
    // Clear selection after successful assignment
    table.resetRowSelection();
  };

  return (
    <>
      <Button
        variant='secondary'
        size='sm'
        onClick={handleAssignBulkWithdrawRQ}
        disabled={isDisabled}
      >
        {title || 'Assign Bulk Withdraw RQ'}
        {selectedDataTotalAmount > 0 && (
          <span className='ml-2'>
            (৳{selectedDataTotalAmount.toLocaleString()})
          </span>
        )}
      </Button>

      <BulkAssignAgentDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        selectedWithdrawals={selectedWithdrawals}
        onSuccess={handleSuccess}
      />
    </>
  );
}

export default AssignBulkWithdrawRQ;
