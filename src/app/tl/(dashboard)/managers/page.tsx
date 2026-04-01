'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { getTLManagers, toggleManagerStatus } from '@/lib/actions/tl.actions';
import {
  IconBan,
  IconCash,
  IconCheck,
  IconCopy,
  IconDotsVertical,
  IconEye,
  IconLoader2,
  IconMail,
  IconSearch,
  IconUserPlus,
  IconUsers
} from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface Manager {
  id: string;
  name: string;
  username: string;
  email: string;
  promoCode: string;
  referralLink: string;
  affiliateCount: number;
  totalReferrals: number;
  monthlyCommission: number;
  status: 'active' | 'inactive';
  joinedAt: string;
}

export default function TLManagersPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [managers, setManagers] = useState<Manager[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [selectedManager, setSelectedManager] = useState<Manager | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    loadManagers();
  }, []);

  async function loadManagers() {
    try {
      setLoading(true);
      const result = await getTLManagers();
      if (result) {
        setManagers(
          result.map((m) => ({
            id: m.id,
            name: m.name,
            username: m.email.split('@')[0],
            email: m.email,
            promoCode: m.promoCode,
            referralLink: m.referralLink || '',
            affiliateCount: m.affiliatesCount,
            totalReferrals: m.referralsCount,
            monthlyCommission: m.totalEarned,
            status:
              m.status === 'ACTIVE'
                ? ('active' as const)
                : ('inactive' as const),
            joinedAt: m.createdAt
          }))
        );
      }
    } catch (error) {
      console.error('Failed to load managers:', error);
      toast.error('Failed to load managers');
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleStatus(managerId: string, currentStatus: string) {
    try {
      setActionLoading(managerId);
      const result = await toggleManagerStatus(managerId);
      if (result.success) {
        toast.success(
          `Manager ${result.newStatus === 'ACTIVE' ? 'activated' : 'deactivated'} successfully`
        );
        loadManagers();
      } else {
        toast.error(result.error || 'Failed to update manager status');
      }
    } catch (error) {
      console.error('Failed to toggle status:', error);
      toast.error('Failed to update manager status');
    } finally {
      setActionLoading(null);
    }
  }

  function handleViewDetails(manager: Manager) {
    setSelectedManager(manager);
    setDetailsOpen(true);
  }

  function handleViewAffiliates(managerId: string) {
    router.push(`/tl/affiliates?manager=${managerId}`);
  }

  function copyToClipboard(text: string, label: string) {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied!`);
  }

  const filteredManagers = managers.filter(
    (manager) =>
      manager.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      manager.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      manager.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalAffiliates = managers.reduce(
    (sum, m) => sum + m.affiliateCount,
    0
  );
  const totalReferrals = managers.reduce((sum, m) => sum + m.totalReferrals, 0);
  const totalCommission = managers.reduce(
    (sum, m) => sum + m.monthlyCommission,
    0
  );

  if (loading) {
    return (
      <div className='flex h-96 items-center justify-center'>
        <IconLoader2 className='h-8 w-8 animate-spin text-emerald-600' />
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div className='flex flex-col gap-4 md:flex-row md:items-center md:justify-between'>
        <div>
          <h1 className='text-2xl font-bold text-slate-900'>Managers</h1>
          <p className='text-slate-500'>
            Manage your affiliate managers and their teams
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className='grid gap-4 md:grid-cols-4'>
        <Card className='border-slate-200'>
          <CardContent className='flex items-center gap-4 p-4'>
            <div className='flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-100'>
              <IconUsers className='h-6 w-6 text-emerald-600' />
            </div>
            <div>
              <p className='text-2xl font-bold text-slate-900'>
                {managers.length}
              </p>
              <p className='text-sm text-slate-500'>Total Managers</p>
            </div>
          </CardContent>
        </Card>
        <Card className='border-slate-200'>
          <CardContent className='flex items-center gap-4 p-4'>
            <div className='flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100'>
              <IconUserPlus className='h-6 w-6 text-blue-600' />
            </div>
            <div>
              <p className='text-2xl font-bold text-slate-900'>
                {totalAffiliates}
              </p>
              <p className='text-sm text-slate-500'>Total Affiliates</p>
            </div>
          </CardContent>
        </Card>
        <Card className='border-slate-200'>
          <CardContent className='flex items-center gap-4 p-4'>
            <div className='flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100'>
              <IconUsers className='h-6 w-6 text-purple-600' />
            </div>
            <div>
              <p className='text-2xl font-bold text-slate-900'>
                {totalReferrals}
              </p>
              <p className='text-sm text-slate-500'>Total Referrals</p>
            </div>
          </CardContent>
        </Card>
        <Card className='border-slate-200'>
          <CardContent className='flex items-center gap-4 p-4'>
            <div className='flex h-12 w-12 items-center justify-center rounded-lg bg-amber-100'>
              <IconCash className='h-6 w-6 text-amber-600' />
            </div>
            <div>
              <p className='text-2xl font-bold text-slate-900'>
                ${totalCommission.toLocaleString()}
              </p>
              <p className='text-sm text-slate-500'>Total Commission</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Managers Table */}
      <Card className='border-slate-200'>
        <CardHeader>
          <div className='flex flex-col gap-4 md:flex-row md:items-center md:justify-between'>
            <div>
              <CardTitle className='text-lg text-slate-900'>
                All Managers
              </CardTitle>
              <CardDescription>
                View and manage all affiliate managers under you
              </CardDescription>
            </div>
            <div className='relative w-full md:w-72'>
              <IconSearch className='absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400' />
              <Input
                placeholder='Search managers...'
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className='pl-9'
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className='overflow-x-auto'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Manager</TableHead>
                  <TableHead>Referral Link</TableHead>
                  <TableHead className='text-center'>Affiliates</TableHead>
                  <TableHead className='text-center'>Referrals</TableHead>
                  <TableHead className='text-right'>Commission</TableHead>
                  <TableHead className='text-center'>Status</TableHead>
                  <TableHead className='text-right'>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredManagers.length > 0 ? (
                  filteredManagers.map((manager) => (
                    <TableRow key={manager.id}>
                      <TableCell>
                        <div className='flex items-center gap-3'>
                          <div className='flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100'>
                            <span className='text-sm font-semibold text-emerald-700'>
                              {manager.name.charAt(0)}
                            </span>
                          </div>
                          <div>
                            <p className='font-medium text-slate-900'>
                              {manager.name}
                            </p>
                            <p className='text-xs text-slate-500'>
                              @{manager.username}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className='max-w-[200px]'>
                          <p className='truncate text-xs font-medium text-slate-600'>
                            {manager.referralLink}
                          </p>
                          <Button
                            variant='ghost'
                            size='sm'
                            className='h-6 px-2 text-xs text-emerald-600'
                            onClick={() => {
                              navigator.clipboard.writeText(
                                manager.referralLink
                              );
                              toast.success('Link copied!');
                            }}
                          >
                            Copy Link
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell className='text-center'>
                        <span className='font-medium'>
                          {manager.affiliateCount}
                        </span>
                      </TableCell>
                      <TableCell className='text-center'>
                        <span className='font-medium'>
                          {manager.totalReferrals}
                        </span>
                      </TableCell>
                      <TableCell className='text-right'>
                        <span className='font-medium text-emerald-600'>
                          ${manager.monthlyCommission.toLocaleString()}
                        </span>
                      </TableCell>
                      <TableCell className='text-center'>
                        <Badge
                          variant={
                            manager.status === 'active'
                              ? 'default'
                              : 'secondary'
                          }
                          className={
                            manager.status === 'active'
                              ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100'
                              : 'bg-slate-100 text-slate-600'
                          }
                        >
                          {manager.status}
                        </Badge>
                      </TableCell>
                      <TableCell className='text-right'>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant='ghost'
                              size='sm'
                              className='h-8 w-8 p-0'
                              disabled={actionLoading === manager.id}
                            >
                              {actionLoading === manager.id ? (
                                <IconLoader2 className='h-4 w-4 animate-spin' />
                              ) : (
                                <IconDotsVertical className='h-4 w-4' />
                              )}
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align='end'>
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => handleViewDetails(manager)}
                            >
                              <IconEye className='mr-2 h-4 w-4' />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleViewAffiliates(manager.id)}
                            >
                              <IconUsers className='mr-2 h-4 w-4' />
                              View Affiliates
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {manager.status === 'active' ? (
                              <DropdownMenuItem
                                className='text-red-600'
                                onClick={() =>
                                  handleToggleStatus(manager.id, manager.status)
                                }
                              >
                                <IconBan className='mr-2 h-4 w-4' />
                                Deactivate
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem
                                className='text-emerald-600'
                                onClick={() =>
                                  handleToggleStatus(manager.id, manager.status)
                                }
                              >
                                <IconCheck className='mr-2 h-4 w-4' />
                                Activate
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className='h-24 text-center text-slate-500'
                    >
                      No managers found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Manager Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className='max-w-md'>
          <DialogHeader>
            <DialogTitle>Manager Details</DialogTitle>
            <DialogDescription>
              View detailed information about this manager
            </DialogDescription>
          </DialogHeader>
          {selectedManager && (
            <div className='space-y-4'>
              {/* Name & Status */}
              <div className='flex items-center justify-between'>
                <div className='flex items-center gap-3'>
                  <div className='flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100'>
                    <span className='text-lg font-semibold text-emerald-700'>
                      {selectedManager.name.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <p className='font-medium'>{selectedManager.name}</p>
                    <p className='text-sm text-slate-500'>
                      @{selectedManager.username}
                    </p>
                  </div>
                </div>
                <Badge
                  variant={
                    selectedManager.status === 'active'
                      ? 'default'
                      : 'secondary'
                  }
                  className={
                    selectedManager.status === 'active'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-slate-100 text-slate-600'
                  }
                >
                  {selectedManager.status}
                </Badge>
              </div>

              {/* Contact Info */}
              <div className='space-y-2 rounded-lg border p-3'>
                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-2 text-sm'>
                    <IconMail className='h-4 w-4 text-slate-400' />
                    <span>{selectedManager.email}</span>
                  </div>
                  <Button
                    variant='ghost'
                    size='sm'
                    className='h-6 px-2'
                    onClick={() =>
                      copyToClipboard(selectedManager.email, 'Email')
                    }
                  >
                    <IconCopy className='h-3 w-3' />
                  </Button>
                </div>
              </div>

              {/* Referral Link */}
              <div className='space-y-2 rounded-lg border p-3'>
                <p className='text-xs font-medium text-slate-500'>
                  Referral Link
                </p>
                <div className='flex items-center justify-between gap-2'>
                  <span className='truncate font-mono text-sm'>
                    {selectedManager.referralLink}
                  </span>
                  <Button
                    variant='ghost'
                    size='sm'
                    className='h-6 shrink-0 px-2'
                    onClick={() =>
                      copyToClipboard(
                        selectedManager.referralLink,
                        'Referral link'
                      )
                    }
                  >
                    <IconCopy className='h-3 w-3' />
                  </Button>
                </div>
                <p className='text-xs text-slate-500'>
                  Promo Code: <strong>{selectedManager.promoCode}</strong>
                </p>
              </div>

              {/* Stats */}
              <div className='grid grid-cols-3 gap-3'>
                <div className='rounded-lg bg-slate-50 p-3 text-center'>
                  <p className='text-lg font-bold text-slate-900'>
                    {selectedManager.affiliateCount}
                  </p>
                  <p className='text-xs text-slate-500'>Affiliates</p>
                </div>
                <div className='rounded-lg bg-slate-50 p-3 text-center'>
                  <p className='text-lg font-bold text-slate-900'>
                    {selectedManager.totalReferrals}
                  </p>
                  <p className='text-xs text-slate-500'>Referrals</p>
                </div>
                <div className='rounded-lg bg-slate-50 p-3 text-center'>
                  <p className='text-lg font-bold text-emerald-600'>
                    ${selectedManager.monthlyCommission}
                  </p>
                  <p className='text-xs text-slate-500'>Commission</p>
                </div>
              </div>

              {/* Joined Date */}
              <p className='text-center text-xs text-slate-500'>
                Joined:{' '}
                {new Date(selectedManager.joinedAt).toLocaleDateString()}
              </p>

              {/* Actions */}
              <div className='flex gap-2'>
                <Button
                  className='flex-1'
                  variant='outline'
                  onClick={() => {
                    setDetailsOpen(false);
                    handleViewAffiliates(selectedManager.id);
                  }}
                >
                  <IconUsers className='mr-2 h-4 w-4' />
                  View Affiliates
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
