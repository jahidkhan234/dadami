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
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import {
  getTLAffiliates,
  getTLManagers,
  toggleAffiliateStatusByTL
} from '@/lib/actions/tl.actions';
import {
  IconCash,
  IconLoader2,
  IconLock,
  IconLockOpen,
  IconSearch,
  IconTrendingUp,
  IconUserPlus,
  IconUsers
} from '@tabler/icons-react';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface Affiliate {
  id: string;
  name: string;
  username: string;
  email: string;
  managerName: string;
  managerId: string;
  promoCode: string;
  referralLink: string;
  totalReferrals: number;
  monthlyCommission: number;
  status: 'active' | 'inactive';
  joinedAt: string;
}

interface Manager {
  id: string;
  name: string;
}

export default function TLAffiliatesPage() {
  const searchParams = useSearchParams();
  const managerFromUrl = searchParams.get('manager') || 'all';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedManager, setSelectedManager] =
    useState<string>(managerFromUrl);
  const [affiliates, setAffiliates] = useState<Affiliate[]>([]);
  const [managers, setManagers] = useState<Manager[]>([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  // Update selectedManager when URL changes
  useEffect(() => {
    setSelectedManager(managerFromUrl);
  }, [managerFromUrl]);

  async function loadData() {
    try {
      setLoading(true);
      const [affiliatesResult, managersResult] = await Promise.all([
        getTLAffiliates(),
        getTLManagers()
      ]);

      if (affiliatesResult) {
        setAffiliates(
          affiliatesResult.map((a) => ({
            id: a.id,
            name: a.name,
            username: a.email.split('@')[0],
            email: a.email,
            managerName: a.managerName,
            managerId: a.id,
            promoCode: a.promoCode,
            referralLink: a.referralLink || '',
            totalReferrals: a.referralsCount,
            monthlyCommission: a.totalEarned,
            status:
              a.status === 'ACTIVE'
                ? ('active' as const)
                : ('inactive' as const),
            joinedAt: a.createdAt
          }))
        );
      }

      if (managersResult) {
        setManagers(
          managersResult.map((m) => ({
            id: m.id,
            name: m.name
          }))
        );
      }
    } catch (error) {
      console.error('Failed to load data:', error);
      toast.error('Failed to load affiliates');
    } finally {
      setLoading(false);
    }
  }

  const filteredAffiliates = affiliates.filter((affiliate) => {
    const matchesSearch =
      affiliate.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      affiliate.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      affiliate.email.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesManager =
      selectedManager === 'all' || affiliate.managerId === selectedManager;

    return matchesSearch && matchesManager;
  });

  const totalAffiliates = affiliates.length;
  const activeAffiliates = affiliates.filter(
    (a) => a.status === 'active'
  ).length;
  const totalReferrals = affiliates.reduce(
    (sum, a) => sum + a.totalReferrals,
    0
  );
  const totalCommission = affiliates.reduce(
    (sum, a) => sum + a.monthlyCommission,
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
          <h1 className='text-2xl font-bold text-slate-900'>Affiliates</h1>
          <p className='text-slate-500'>View all affiliates across your team</p>
        </div>
      </div>

      {/* Stats */}
      <div className='grid gap-4 md:grid-cols-4'>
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
            <div className='flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-100'>
              <IconUsers className='h-6 w-6 text-emerald-600' />
            </div>
            <div>
              <p className='text-2xl font-bold text-slate-900'>
                {activeAffiliates}
              </p>
              <p className='text-sm text-slate-500'>Active Affiliates</p>
            </div>
          </CardContent>
        </Card>
        <Card className='border-slate-200'>
          <CardContent className='flex items-center gap-4 p-4'>
            <div className='flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100'>
              <IconTrendingUp className='h-6 w-6 text-purple-600' />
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

      {/* Affiliates Table */}
      <Card className='border-slate-200'>
        <CardHeader>
          <div className='flex flex-col gap-4 md:flex-row md:items-center md:justify-between'>
            <div>
              <CardTitle className='text-lg text-slate-900'>
                All Affiliates
              </CardTitle>
              <CardDescription>
                View affiliates across all managers
              </CardDescription>
            </div>
            <div className='flex flex-col gap-2 sm:flex-row sm:items-center'>
              <Select
                value={selectedManager}
                onValueChange={setSelectedManager}
              >
                <SelectTrigger className='w-full sm:w-48'>
                  <SelectValue placeholder='Filter by manager' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>All Managers</SelectItem>
                  {managers.map((manager) => (
                    <SelectItem key={manager.id} value={manager.id}>
                      {manager.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className='relative w-full sm:w-64'>
                <IconSearch className='absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400' />
                <Input
                  placeholder='Search affiliates...'
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className='pl-9'
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className='overflow-x-auto'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Affiliate</TableHead>
                  <TableHead>Referral Link</TableHead>
                  <TableHead>Manager</TableHead>
                  <TableHead className='text-center'>Referrals</TableHead>
                  <TableHead className='text-right'>Commission</TableHead>
                  <TableHead className='text-center'>Status</TableHead>
                  <TableHead className='text-center'>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAffiliates.length > 0 ? (
                  filteredAffiliates.map((affiliate) => (
                    <TableRow key={affiliate.id}>
                      <TableCell>
                        <div className='flex items-center gap-3'>
                          <div className='flex h-10 w-10 items-center justify-center rounded-full bg-blue-100'>
                            <span className='text-sm font-semibold text-blue-700'>
                              {affiliate.name.charAt(0)}
                            </span>
                          </div>
                          <div>
                            <p className='font-medium text-slate-900'>
                              {affiliate.name}
                            </p>
                            <p className='text-xs text-slate-500'>
                              @{affiliate.username}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className='max-w-[200px]'>
                          <p className='truncate text-xs font-medium text-slate-600'>
                            {affiliate.referralLink}
                          </p>
                          <Button
                            variant='ghost'
                            size='sm'
                            className='h-6 px-2 text-xs text-emerald-600'
                            onClick={() => {
                              navigator.clipboard.writeText(
                                affiliate.referralLink
                              );
                              toast.success('Link copied!');
                            }}
                          >
                            Copy Link
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className='text-sm text-slate-600'>
                          {affiliate.managerName}
                        </span>
                      </TableCell>
                      <TableCell className='text-center'>
                        <span className='font-medium'>
                          {affiliate.totalReferrals}
                        </span>
                      </TableCell>
                      <TableCell className='text-right'>
                        <span className='font-medium text-emerald-600'>
                          ${affiliate.monthlyCommission.toLocaleString()}
                        </span>
                      </TableCell>
                      <TableCell className='text-center'>
                        <Badge
                          variant={
                            affiliate.status === 'active'
                              ? 'default'
                              : 'secondary'
                          }
                          className={
                            affiliate.status === 'active'
                              ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100'
                              : 'bg-slate-100 text-slate-600'
                          }
                        >
                          {affiliate.status}
                        </Badge>
                      </TableCell>
                      <TableCell className='text-center'>
                        <Button
                          variant='outline'
                          size='sm'
                          disabled={togglingId === affiliate.id}
                          className={
                            affiliate.status === 'active'
                              ? 'h-7 border-red-200 text-xs text-red-600 hover:bg-red-50'
                              : 'h-7 border-emerald-200 text-xs text-emerald-600 hover:bg-emerald-50'
                          }
                          onClick={async () => {
                            setTogglingId(affiliate.id);
                            try {
                              const result = await toggleAffiliateStatusByTL(
                                affiliate.id
                              );
                              if (result.success) {
                                setAffiliates((prev) =>
                                  prev.map((a) =>
                                    a.id === affiliate.id
                                      ? {
                                          ...a,
                                          status:
                                            result.newStatus === 'ACTIVE'
                                              ? 'active'
                                              : 'inactive'
                                        }
                                      : a
                                  )
                                );
                                toast.success(
                                  `Affiliate ${result.newStatus === 'ACTIVE' ? 'activated' : 'blocked'}`
                                );
                              } else {
                                toast.error(
                                  result.error || 'Failed to update status'
                                );
                              }
                            } catch {
                              toast.error('Failed to update status');
                            } finally {
                              setTogglingId(null);
                            }
                          }}
                        >
                          {togglingId === affiliate.id ? (
                            <IconLoader2 className='h-3 w-3 animate-spin' />
                          ) : affiliate.status === 'active' ? (
                            <>
                              <IconLock className='mr-1 h-3 w-3' />
                              Block
                            </>
                          ) : (
                            <>
                              <IconLockOpen className='mr-1 h-3 w-3' />
                              Unblock
                            </>
                          )}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className='h-24 text-center text-slate-500'
                    >
                      No affiliates found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
