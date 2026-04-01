'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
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
import { DataTable } from '@/components/ui/table/data-table';
import { DataTableToolbar } from '@/components/ui/table/data-table-toolbar';
import { Textarea } from '@/components/ui/textarea';
import { useDataTable } from '@/hooks/use-data-table';
import {
  adminApproveAffiliateWithdrawalRequest,
  adminMarkAffiliateWithdrawalPaidRequest,
  adminReconcileAffiliateWeek,
  adminRejectAffiliateWithdrawalRequest,
  listAffiliateWithdrawalRequests
} from '@/lib/actions/affiliate-admin.actions';
import type { ColumnDef } from '@tanstack/react-table';
import { MoreHorizontal } from 'lucide-react';
import { useEffect, useState, useTransition } from 'react';
import { toast } from 'sonner';

type Row = Awaited<ReturnType<typeof listAffiliateWithdrawalRequests>>[number];

const REJECT_REASON_PRESETS = [
  'Insufficient balance',
  'Invalid account details',
  'Account verification required',
  'Other'
];

export function AffiliateWithdrawalsTable() {
  const [rows, setRows] = useState<Row[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [viewing, setViewing] = useState<Row | null>(null);
  const [rejectDialog, setRejectDialog] = useState<{
    row: Row;
    reason: string;
  } | null>(null);

  const load = () => {
    setIsLoading(true);
    void (async () => {
      try {
        const data = await listAffiliateWithdrawalRequests();
        setRows(data);
      } catch {
        toast.error('Failed to load withdrawals');
      } finally {
        setIsLoading(false);
      }
    })();
  };

  useEffect(() => {
    load();
  }, []);

  const approve = (id: string) => {
    startTransition(async () => {
      try {
        await adminApproveAffiliateWithdrawalRequest(id);
        toast.success('Approved');
        load();
      } catch (e: any) {
        toast.error(e?.message || 'Failed');
      }
    });
  };

  const submitReject = (id: string) => {
    const reason = rejectDialog?.reason.trim() || undefined;
    startTransition(async () => {
      try {
        await adminRejectAffiliateWithdrawalRequest(id, reason);
        toast.success('Rejected');
        setRejectDialog(null);
        load();
      } catch (e: any) {
        toast.error(e?.message || 'Failed');
      }
    });
  };

  const paid = (id: string) => {
    startTransition(async () => {
      try {
        await adminMarkAffiliateWithdrawalPaidRequest(id);
        toast.success('Marked paid');
        load();
      } catch (e: any) {
        toast.error(e?.message || 'Failed');
      }
    });
  };

  const reconcile = (marketerId: string) => {
    startTransition(async () => {
      try {
        await adminReconcileAffiliateWeek(marketerId);
        toast.success('Week reconciled');
        load();
      } catch (e: any) {
        toast.error(e?.message || 'Failed');
      }
    });
  };

  const columns: ColumnDef<Row>[] = [
    {
      accessorKey: 'user',
      header: 'User',
      cell: ({ row }) => (
        <div className='min-w-[240px]'>
          <div className='font-medium'>
            {row.original.user?.name} (@{row.original.user?.username})
          </div>
          <div className='text-muted-foreground text-xs'>
            {row.original.user?.email}
          </div>
        </div>
      )
    },
    {
      accessorKey: 'amount',
      header: 'Amount',
      cell: ({ row }) => (
        <div className='font-medium'>
          ৳{row.original.amount.toLocaleString()}
        </div>
      )
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => (
        <Badge variant='secondary'>{row.original.status}</Badge>
      )
    },
    {
      accessorKey: 'paymentMethod',
      header: 'Method',
      cell: ({ row }) => (
        <div className='text-muted-foreground text-sm'>
          {row.original.paymentMethod}
        </div>
      )
    },
    {
      accessorKey: 'requestedAt',
      header: 'Requested',
      cell: ({ row }) => (
        <div className='text-muted-foreground text-sm'>
          {new Date(row.original.requestedAt).toLocaleString()}
        </div>
      )
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const r = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='ghost' size='icon' className='h-8 w-8'>
                <MoreHorizontal className='h-4 w-4' />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => setViewing(r)}>
                View
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                disabled={isPending || r.status !== 'PENDING'}
                onClick={() => approve(r.id)}
              >
                Approve
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={isPending}
                onClick={() => reconcile(r.marketerId)}
              >
                Reconcile week
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={
                  isPending ||
                  (r.status !== 'PENDING' && r.status !== 'PROCESSING')
                }
                onClick={() => paid(r.id)}
              >
                Mark paid
              </DropdownMenuItem>
              <DropdownMenuItem
                className='text-destructive'
                disabled={isPending || r.status === 'COMPLETED'}
                onClick={() => setRejectDialog({ row: r, reason: '' })}
              >
                Reject
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      }
    }
  ];

  const { table } = useDataTable({
    data: rows,
    columns,
    pageCount: 1,
    shallow: false
  });

  return (
    <div className='flex min-h-[calc(100vh-220px)] flex-col space-y-3'>
      <DataTable table={table}>
        <DataTableToolbar table={table}>
          <Button
            variant='outline'
            size='sm'
            onClick={load}
            disabled={isLoading}
          >
            Refresh
          </Button>
          <div className='text-muted-foreground ml-2 text-xs'>
            {isLoading ? 'Loading...' : `${rows.length} results`}
          </div>
        </DataTableToolbar>
      </DataTable>

      <Dialog open={!!viewing} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent className='max-w-2xl'>
          <DialogHeader>
            <DialogTitle>Withdrawal request details</DialogTitle>
          </DialogHeader>
          {viewing && (
            <div className='grid gap-3 text-sm'>
              <div className='grid grid-cols-1 gap-2 md:grid-cols-2'>
                <div>
                  <div className='text-muted-foreground text-xs'>
                    Affiliate user
                  </div>
                  <div className='font-medium'>
                    {viewing.user?.name} (@{viewing.user?.username})
                  </div>
                </div>
                <div>
                  <div className='text-muted-foreground text-xs'>Status</div>
                  <div>
                    <Badge variant='secondary'>{viewing.status}</Badge>
                  </div>
                </div>
                <div>
                  <div className='text-muted-foreground text-xs'>Amount</div>
                  <div className='font-medium'>
                    ৳{viewing.amount.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className='text-muted-foreground text-xs'>
                    Payment method
                  </div>
                  <div className='font-medium'>{viewing.paymentMethod}</div>
                </div>
                <div>
                  <div className='text-muted-foreground text-xs'>
                    Account name
                  </div>
                  <div className='font-medium'>{viewing.accountName}</div>
                </div>
                <div>
                  <div className='text-muted-foreground text-xs'>
                    Account details
                  </div>
                  <div className='font-medium'>{viewing.accountDetails}</div>
                </div>
                <div>
                  <div className='text-muted-foreground text-xs'>Requested</div>
                  <div className='font-medium'>
                    {new Date(viewing.requestedAt).toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className='text-muted-foreground text-xs'>Processed</div>
                  <div className='font-medium'>
                    {viewing.processedAt
                      ? new Date(viewing.processedAt).toLocaleString()
                      : '—'}
                  </div>
                </div>
              </div>
              <div className='flex justify-end gap-2'>
                <Button
                  onClick={() => approve(viewing.id)}
                  disabled={isPending || viewing.status !== 'PENDING'}
                >
                  Approve
                </Button>
                <Button
                  variant='outline'
                  onClick={() => reconcile(viewing.marketerId)}
                  disabled={isPending}
                >
                  Reconcile
                </Button>
                <Button
                  variant='outline'
                  onClick={() => paid(viewing.id)}
                  disabled={
                    isPending ||
                    (viewing.status !== 'PENDING' &&
                      viewing.status !== 'PROCESSING')
                  }
                >
                  Paid
                </Button>
                <Button
                  variant='destructive'
                  onClick={() => setRejectDialog({ row: viewing, reason: '' })}
                  disabled={isPending || viewing.status === 'COMPLETED'}
                >
                  Reject
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog
        open={!!rejectDialog}
        onOpenChange={(o) => !o && setRejectDialog(null)}
      >
        <DialogContent className='max-w-md'>
          <DialogHeader>
            <DialogTitle>Reject Withdrawal Request</DialogTitle>
          </DialogHeader>
          {rejectDialog && (
            <div className='grid gap-3'>
              <div className='text-sm'>
                Rejecting withdrawal request for{' '}
                <strong>৳{rejectDialog.row.amount.toLocaleString()}</strong>
              </div>
              <div className='grid gap-2'>
                <label className='text-muted-foreground text-xs'>
                  Reason (optional)
                </label>
                <div className='flex flex-wrap gap-2'>
                  {REJECT_REASON_PRESETS.map((preset) => (
                    <Button
                      key={preset}
                      variant='outline'
                      size='sm'
                      className='h-7 text-xs'
                      onClick={() =>
                        setRejectDialog({ ...rejectDialog, reason: preset })
                      }
                    >
                      {preset}
                    </Button>
                  ))}
                </div>
                <Textarea
                  value={rejectDialog.reason}
                  onChange={(e) =>
                    setRejectDialog({ ...rejectDialog, reason: e.target.value })
                  }
                  placeholder='Enter rejection reason (optional)'
                  className='min-h-[80px]'
                />
              </div>
              <div className='flex justify-end gap-2'>
                <Button
                  variant='outline'
                  onClick={() => setRejectDialog(null)}
                  disabled={isPending}
                >
                  Cancel
                </Button>
                <Button
                  variant='destructive'
                  onClick={() => submitReject(rejectDialog.row.id)}
                  disabled={isPending}
                >
                  Confirm Reject
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
