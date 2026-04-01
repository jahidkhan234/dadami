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
import { Input } from '@/components/ui/input';
import { DataTable } from '@/components/ui/table/data-table';
import { DataTableToolbar } from '@/components/ui/table/data-table-toolbar';
import { useDataTable } from '@/hooks/use-data-table';
import {
  adjustAffiliateBalance,
  adminReconcileAffiliateWeek,
  listAffiliates,
  updateAffiliateCommission,
  updateAffiliateStatus
} from '@/lib/actions/affiliate-admin.actions';
import { changeUserPassword } from '@/lib/actions/user.actions';
import { AffiliateStatus } from '@prisma/client';
import type { ColumnDef } from '@tanstack/react-table';
import { MoreHorizontal } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState, useTransition } from 'react';
import { toast } from 'sonner';

type Row = Awaited<ReturnType<typeof listAffiliates>>[number];

export function AffiliatesTable() {
  const [q, setQ] = useState('');
  const [rows, setRows] = useState<Row[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  const [modal, setModal] = useState<
    | null
    | { type: 'commission'; marketer: Row }
    | { type: 'adjust'; marketer: Row }
    | { type: 'resetPassword'; marketer: Row }
  >(null);
  const [commission, setCommission] = useState('');
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustType, setAdjustType] = useState<'add' | 'deduct'>('add');
  const [adjustReason, setAdjustReason] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const load = () => {
    setIsLoading(true);
    void (async () => {
      try {
        const data = await listAffiliates();
        setRows(data);
      } catch {
        toast.error('Failed to load affiliates');
      } finally {
        setIsLoading(false);
      }
    })();
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    if (!qq) return rows;
    return rows.filter((r) =>
      [
        r.user?.name,
        r.user?.username,
        r.user?.email,
        r.user?.phone,
        r.promoCode
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(qq))
    );
  }, [q, rows]);

  const submitCommission = (marketerId: string) => {
    const pct = Number(commission);
    startTransition(async () => {
      try {
        await updateAffiliateCommission(marketerId, pct);
        toast.success('Updated');
        setModal(null);
        load();
      } catch (e: any) {
        toast.error(e?.message || 'Failed');
      }
    });
  };

  const toggleStatus = (id: string, current: AffiliateStatus) => {
    const next = current === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    startTransition(async () => {
      try {
        await updateAffiliateStatus(id, next as AffiliateStatus);
        toast.success('Updated');
        load();
      } catch (e: any) {
        toast.error(e?.message || 'Failed');
      }
    });
  };

  const submitAdjust = (marketerId: string) => {
    const raw = Number(adjustAmount);
    const amt = Number.isFinite(raw)
      ? adjustType === 'deduct'
        ? -Math.abs(raw)
        : Math.abs(raw)
      : 0;
    const reason = adjustReason.trim() ? adjustReason.trim() : undefined;
    startTransition(async () => {
      try {
        await adjustAffiliateBalance({ marketerId, amount: amt, reason });
        toast.success('Adjusted');
        setModal(null);
        setAdjustAmount('');
        setAdjustReason('');
        load();
      } catch (e: unknown) {
        toast.error((e as Error)?.message || 'Failed');
      }
    });
  };

  const reconcile = (id: string) => {
    startTransition(async () => {
      try {
        await adminReconcileAffiliateWeek(id);
        toast.success('Week reconciled');
        load();
      } catch (e: any) {
        toast.error(e?.message || 'Failed');
      }
    });
  };

  const submitResetPassword = (userId?: string) => {
    if (!userId) return;
    const pwd = newPassword;
    startTransition(async () => {
      const res = await changeUserPassword(userId, pwd);
      if (!res.success) {
        toast.error(res.error || 'Failed');
        return;
      }
      toast.success('Password updated');
      setModal(null);
      setNewPassword('');
    });
  };

  const columns = useMemo<ColumnDef<Row>[]>(
    () => [
      {
        accessorKey: 'user',
        header: 'Affiliate',
        cell: ({ row }) => {
          const r = row.original;
          return (
            <div className='min-w-[240px]'>
              <div className='font-medium'>
                {r.user?.name} (@{r.user?.username})
              </div>
              <div className='text-muted-foreground text-xs'>
                {r.user?.email} • {r.user?.phone}
              </div>
            </div>
          );
        }
      },
      {
        accessorKey: 'promoCode',
        header: 'Promo',
        cell: ({ row }) => (
          <div className='font-mono text-sm'>{row.original.promoCode}</div>
        )
      },
      {
        accessorKey: 'commissionPercentage',
        header: 'Commission',
        cell: ({ row }) => (
          <div className='text-sm'>{row.original.commissionPercentage}%</div>
        )
      },
      {
        accessorKey: 'wallet',
        header: 'Balance',
        cell: ({ row }) => (
          <div className='text-sm'>
            ৳{(row.original.wallet?.balance ?? 0).toLocaleString()}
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
                <DropdownMenuItem asChild>
                  <Link href={`/dashboard/affiliates/${r.id}`}>
                    View Details
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    setCommission(String(r.commissionPercentage));
                    setModal({ type: 'commission', marketer: r });
                  }}
                >
                  Set commission %
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setModal({ type: 'adjust', marketer: r })}
                >
                  Balance adjustment
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => reconcile(r.id)}>
                  Reconcile week
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() =>
                    toggleStatus(r.id, r.status as AffiliateStatus)
                  }
                >
                  {r.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    setNewPassword('');
                    setModal({ type: 'resetPassword', marketer: r });
                  }}
                >
                  Reset password
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          );
        }
      }
    ],
    [reconcile, toggleStatus]
  );

  const { table } = useDataTable({
    data: filtered,
    columns,
    pageCount: 1,
    shallow: false
  });

  return (
    <div className='flex min-h-[calc(100vh-220px)] flex-col space-y-3'>
      <DataTable table={table}>
        <DataTableToolbar table={table}>
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder='Search affiliate...'
            className='h-8 w-[280px]'
          />
          <Button
            variant='outline'
            size='sm'
            onClick={load}
            disabled={isLoading}
          >
            Refresh
          </Button>
          <div className='text-muted-foreground ml-2 text-xs'>
            {isLoading ? 'Loading...' : `${filtered.length} results`}
          </div>
        </DataTableToolbar>
      </DataTable>

      {/* Action modals */}
      <Dialog
        open={modal?.type === 'commission'}
        onOpenChange={(o) => !o && setModal(null)}
      >
        <DialogContent className='max-w-md'>
          <DialogHeader>
            <DialogTitle>Set commission</DialogTitle>
          </DialogHeader>
          {modal?.type === 'commission' && (
            <div className='grid gap-3'>
              <Input
                value={commission}
                onChange={(e) => setCommission(e.target.value)}
                placeholder='0-100'
              />
              <Button
                onClick={() => submitCommission(modal.marketer.id)}
                disabled={isPending}
              >
                Confirm
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={modal?.type === 'adjust'}
        onOpenChange={(o) => !o && setModal(null)}
      >
        <DialogContent className='max-w-md'>
          <DialogHeader>
            <DialogTitle>Adjust Balance</DialogTitle>
          </DialogHeader>
          {modal?.type === 'adjust' && (
            <div className='grid gap-3'>
              <div className='text-sm'>
                Current balance:{' '}
                <strong>
                  ৳{(modal.marketer.wallet?.balance ?? 0).toLocaleString()}
                </strong>
              </div>
              <div className='grid gap-2'>
                <span className='text-muted-foreground text-xs'>Type</span>
                <div className='flex gap-4'>
                  <label className='flex items-center gap-2'>
                    <input
                      type='radio'
                      name='adjustType'
                      checked={adjustType === 'add'}
                      onChange={() => setAdjustType('add')}
                      className='h-4 w-4'
                    />
                    Add
                  </label>
                  <label className='flex items-center gap-2'>
                    <input
                      type='radio'
                      name='adjustType'
                      checked={adjustType === 'deduct'}
                      onChange={() => setAdjustType('deduct')}
                      className='h-4 w-4'
                    />
                    Deduct
                  </label>
                </div>
              </div>
              <div className='grid gap-1'>
                <label
                  htmlFor='adjust-amount'
                  className='text-muted-foreground text-xs'
                >
                  Amount (positive number)
                </label>
                <Input
                  id='adjust-amount'
                  type='number'
                  min={0}
                  step={0.01}
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(e.target.value)}
                  placeholder='0'
                />
              </div>
              <div className='grid gap-1'>
                <label
                  htmlFor='adjust-reason'
                  className='text-muted-foreground text-xs'
                >
                  Reason (optional)
                </label>
                <Input
                  id='adjust-reason'
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  placeholder='Reason (optional)'
                />
              </div>
              <div className='flex justify-end gap-2'>
                <Button
                  variant='outline'
                  onClick={() => setModal(null)}
                  disabled={isPending}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => submitAdjust(modal.marketer.id)}
                  disabled={isPending}
                >
                  Confirm Adjustment
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={modal?.type === 'resetPassword'}
        onOpenChange={(o) => !o && setModal(null)}
      >
        <DialogContent className='max-w-md'>
          <DialogHeader>
            <DialogTitle>Reset password</DialogTitle>
          </DialogHeader>
          {modal?.type === 'resetPassword' && (
            <div className='grid gap-3'>
              <Input
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder='New password'
              />
              <Button
                onClick={() => submitResetPassword(modal.marketer.user?.id)}
                disabled={isPending}
              >
                Confirm
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
