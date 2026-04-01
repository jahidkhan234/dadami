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
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { DataTable } from '@/components/ui/table/data-table';
import { DataTableToolbar } from '@/components/ui/table/data-table-toolbar';
import { Textarea } from '@/components/ui/textarea';
import { useDataTable } from '@/hooks/use-data-table';
import {
  approvePartnerApplication,
  getPartnerApplications,
  rejectPartnerApplication
} from '@/lib/actions/affiliate-admin.actions';
import {
  PartnerApplicationStatus,
  type PartnerApplication
} from '@prisma/client';
import type { ColumnDef } from '@tanstack/react-table';
import { MoreHorizontal } from 'lucide-react';
import { useEffect, useMemo, useState, useTransition } from 'react';
import { toast } from 'sonner';

type Row = PartnerApplication;

function parseMessage(message?: string | null): {
  message: string | null;
  paymentMethod: string | null;
  socialLinks: any;
} {
  if (!message)
    return { message: null, paymentMethod: null, socialLinks: null };
  try {
    const obj = JSON.parse(message);
    if (obj && typeof obj === 'object') {
      return {
        message:
          typeof (obj as any).message === 'string'
            ? (obj as any).message
            : message,
        paymentMethod:
          typeof (obj as any).paymentMethod === 'string'
            ? (obj as any).paymentMethod
            : null,
        socialLinks: (obj as any).socialLinks ?? null
      };
    }
  } catch {}
  return { message, paymentMethod: null, socialLinks: null };
}

const REJECT_REASON_PRESETS = [
  'Low quality traffic source',
  'Incomplete information',
  'Duplicate application',
  'Other'
];

export function AffiliateApplicationsTable() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<PartnerApplicationStatus | 'ALL'>(
    'PENDING'
  );
  const [rows, setRows] = useState<Row[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [viewing, setViewing] = useState<Row | null>(null);
  const [approveDialog, setApproveDialog] = useState<Row | null>(null);
  const [rejectDialog, setRejectDialog] = useState<{
    row: Row;
    reason: string;
  } | null>(null);
  const [approveCommission, setApproveCommission] = useState('25');
  const [approvePromoCode, setApprovePromoCode] = useState('');

  const load = () => {
    setIsLoading(true);
    void (async () => {
      try {
        const items = await getPartnerApplications({
          status: status === 'ALL' ? undefined : status,
          q: q || undefined
        });
        setRows(items as any);
      } catch (e) {
        toast.error('Failed to load applications');
      } finally {
        setIsLoading(false);
      }
    })();
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    if (!qq) return rows;
    return rows.filter((r) =>
      [r.fullName, r.email, r.phone].some((v) => v?.toLowerCase().includes(qq))
    );
  }, [q, rows]);

  const openApprove = (row: Row) => {
    setApproveDialog(row);
    setApproveCommission('25');
    setApprovePromoCode('');
  };

  const submitApprove = (id: string) => {
    const pct = Number(approveCommission);
    startTransition(async () => {
      try {
        const res = await approvePartnerApplication(id, {
          commissionPercentage:
            Number.isFinite(pct) && pct >= 5 && pct <= 50 ? pct : 25,
          promoCode: approvePromoCode.trim() || undefined
        });
        if (!res.success) {
          toast.error('Approve failed');
          return;
        }
        toast.success('Approved');
        setApproveDialog(null);
        load();
      } catch (e: unknown) {
        toast.error((e as Error)?.message || 'Approve failed');
      }
    });
  };

  const openReject = (row: Row) => {
    setRejectDialog({ row, reason: '' });
  };

  const submitReject = (id: string, reason: string) => {
    startTransition(async () => {
      try {
        const res = await rejectPartnerApplication(
          id,
          reason.trim() || undefined
        );
        if (!res.success) {
          toast.error('Reject failed');
          return;
        }
        toast.success('Rejected');
        setRejectDialog(null);
        load();
      } catch (e) {
        toast.error('Reject failed');
      }
    });
  };

  const columns = useMemo<ColumnDef<Row>[]>(
    () => [
      {
        accessorKey: 'fullName',
        header: 'Applicant',
        cell: ({ row }) => {
          const r = row.original;
          return (
            <div className='min-w-[240px]'>
              <div className='font-medium'>{r.fullName}</div>
              <div className='text-muted-foreground text-xs'>
                {r.email} • {r.phone}
              </div>
            </div>
          );
        }
      },
      {
        accessorKey: 'trafficSource',
        header: 'Traffic',
        cell: ({ row }) => (
          <div className='text-muted-foreground text-sm'>
            {row.original.trafficSource}
          </div>
        )
      },
      {
        accessorKey: 'website',
        header: 'Website',
        cell: ({ row }) => (
          <div className='text-muted-foreground text-sm'>
            {row.original.website ?? '—'}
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
        accessorKey: 'createdAt',
        header: 'Applied',
        cell: ({ row }) => (
          <div className='text-muted-foreground text-sm'>
            {new Date(row.original.createdAt).toLocaleString()}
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
                <DropdownMenuItem onClick={() => setViewing(r)}>
                  View
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  disabled={isPending || r.status !== 'PENDING'}
                  onClick={() => openApprove(r)}
                >
                  Approve
                </DropdownMenuItem>
                <DropdownMenuItem
                  disabled={isPending || r.status !== 'PENDING'}
                  className='text-destructive'
                  onClick={() => openReject(r)}
                >
                  Reject
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          );
        }
      }
    ],
    [openApprove, openReject, isPending]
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
            placeholder='Search name/email/phone...'
            className='h-8 w-[280px]'
          />
          <div className='flex gap-2'>
            {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const).map((s) => (
              <Button
                key={s}
                variant={status === s ? 'default' : 'outline'}
                size='sm'
                onClick={() => setStatus(s)}
              >
                {s}
              </Button>
            ))}
          </div>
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

      <Dialog open={!!viewing} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent className='max-w-2xl'>
          <DialogHeader>
            <DialogTitle>Application details</DialogTitle>
          </DialogHeader>
          {viewing && (
            <div className='grid gap-3 text-sm'>
              <div className='grid grid-cols-1 gap-2 md:grid-cols-2'>
                <div>
                  <div className='text-muted-foreground text-xs'>Full name</div>
                  <div className='font-medium'>{viewing.fullName}</div>
                </div>
                <div>
                  <div className='text-muted-foreground text-xs'>Status</div>
                  <div>
                    <Badge variant='secondary'>{viewing.status}</Badge>
                  </div>
                </div>
                <div>
                  <div className='text-muted-foreground text-xs'>Email</div>
                  <div className='font-medium'>{viewing.email}</div>
                </div>
                <div>
                  <div className='text-muted-foreground text-xs'>Phone</div>
                  <div className='font-medium'>{viewing.phone}</div>
                </div>
                <div>
                  <div className='text-muted-foreground text-xs'>Website</div>
                  <div className='font-medium'>{viewing.website ?? '—'}</div>
                </div>
                <div>
                  <div className='text-muted-foreground text-xs'>
                    Traffic source
                  </div>
                  <div className='font-medium'>{viewing.trafficSource}</div>
                </div>
                <div>
                  <div className='text-muted-foreground text-xs'>Applied</div>
                  <div className='font-medium'>
                    {new Date(viewing.createdAt).toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className='text-muted-foreground text-xs'>Reviewed</div>
                  <div className='font-medium'>
                    {viewing.reviewedAt
                      ? new Date(viewing.reviewedAt).toLocaleString()
                      : '—'}
                  </div>
                </div>
              </div>

              <div className='rounded-md border p-3'>
                <div className='text-muted-foreground mb-2 text-xs'>
                  Message / Extra
                </div>
                {(() => {
                  const p = parseMessage(viewing.message);
                  return (
                    <div className='space-y-2'>
                      <div>
                        <div className='text-muted-foreground text-xs'>
                          Message
                        </div>
                        <div className='whitespace-pre-wrap'>
                          {p.message ?? '—'}
                        </div>
                      </div>
                      <div>
                        <div className='text-muted-foreground text-xs'>
                          Payment method
                        </div>
                        <div>{p.paymentMethod ?? '—'}</div>
                      </div>
                      <div>
                        <div className='text-muted-foreground text-xs'>
                          Social links
                        </div>
                        <pre className='bg-muted max-h-[220px] overflow-auto rounded-md p-2 text-xs'>
                          {JSON.stringify(p.socialLinks ?? {}, null, 2)}
                        </pre>
                      </div>
                    </div>
                  );
                })()}
              </div>

              <div className='flex justify-end gap-2'>
                <Button
                  onClick={() => openApprove(viewing)}
                  disabled={isPending || viewing.status !== 'PENDING'}
                >
                  Approve
                </Button>
                <Button
                  variant='destructive'
                  onClick={() => openReject(viewing)}
                  disabled={isPending || viewing.status !== 'PENDING'}
                >
                  Reject
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Approve Application dialog */}
      <Dialog
        open={!!approveDialog}
        onOpenChange={(o) => !o && setApproveDialog(null)}
      >
        <DialogContent className='max-w-md'>
          <DialogHeader>
            <DialogTitle>Approve Application</DialogTitle>
          </DialogHeader>
          {approveDialog && (
            <div className='grid gap-3'>
              <div className='text-sm'>
                Applicant: <strong>{approveDialog.fullName}</strong>
              </div>
              <div className='grid gap-1'>
                <label
                  htmlFor='approve-commission'
                  className='text-muted-foreground text-xs'
                >
                  Commission % (5-50)
                </label>
                <Input
                  id='approve-commission'
                  type='number'
                  min={5}
                  max={50}
                  value={approveCommission}
                  onChange={(e) => setApproveCommission(e.target.value)}
                />
              </div>
              <div className='grid gap-1'>
                <label
                  htmlFor='approve-promo'
                  className='text-muted-foreground text-xs'
                >
                  Promo code (optional, leave blank to auto-generate)
                </label>
                <Input
                  id='approve-promo'
                  value={approvePromoCode}
                  onChange={(e) => setApprovePromoCode(e.target.value)}
                  placeholder='e.g. RAFIQ20'
                />
              </div>
              <div className='flex justify-end gap-2'>
                <Button
                  variant='outline'
                  onClick={() => setApproveDialog(null)}
                  disabled={isPending}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => submitApprove(approveDialog.id)}
                  disabled={isPending}
                >
                  Approve & Create
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Application dialog */}
      <Dialog
        open={!!rejectDialog}
        onOpenChange={(o) => !o && setRejectDialog(null)}
      >
        <DialogContent className='max-w-md'>
          <DialogHeader>
            <DialogTitle>Reject Application</DialogTitle>
          </DialogHeader>
          {rejectDialog && (
            <div className='grid gap-3'>
              <div className='text-sm'>
                Applicant: <strong>{rejectDialog.row.fullName}</strong>
              </div>
              <div className='grid gap-1'>
                <label
                  htmlFor='reject-reason'
                  className='text-muted-foreground text-xs'
                >
                  Reason (optional)
                </label>
                <Textarea
                  id='reject-reason'
                  className='min-h-[80px]'
                  value={rejectDialog.reason}
                  onChange={(e) =>
                    setRejectDialog((p) =>
                      p ? { ...p, reason: e.target.value } : null
                    )
                  }
                  placeholder='e.g. Low quality traffic source'
                />
              </div>
              <div className='flex flex-wrap gap-1'>
                {REJECT_REASON_PRESETS.map((preset) => (
                  <Button
                    key={preset}
                    variant='outline'
                    size='sm'
                    className='text-xs'
                    onClick={() =>
                      setRejectDialog((p) =>
                        p ? { ...p, reason: preset } : null
                      )
                    }
                  >
                    {preset}
                  </Button>
                ))}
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
                  onClick={() =>
                    submitReject(rejectDialog.row.id, rejectDialog.reason)
                  }
                  disabled={isPending}
                >
                  Confirm Rejection
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
