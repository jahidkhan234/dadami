'use client';

import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { getPartnerAffiliates } from '@/lib/actions/partner.actions';
import {
  IconCash,
  IconLoader2,
  IconSearch,
  IconTrendingUp,
  IconUserPlus,
  IconUsers
} from '@tabler/icons-react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface Affiliate {
  id: string;
  name: string;
  username: string;
  email: string;
  promoCode: string;
  totalReferrals: number;
  monthlyCommission: number;
  status: 'active' | 'inactive';
  joinedAt: string;
}

export default function PartnerAffiliatesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [affiliates, setAffiliates] = useState<Affiliate[]>([]);
  const [loading, setLoading] = useState(true);

  const isManager = session?.user?.role === 'AFFILIATE_MANAGER';

  // Redirect non-managers
  useEffect(() => {
    if (status === 'loading') return;
    if (!isManager) {
      router.push('/partner/dashboard');
    }
  }, [isManager, status, router]);

  useEffect(() => {
    if (isManager) {
      loadAffiliates();
    }
  }, [isManager]);

  async function loadAffiliates() {
    try {
      setLoading(true);
      const result = await getPartnerAffiliates();
      if (result.success && result.data) {
        setAffiliates(result.data);
      }
    } catch (error) {
      console.error('Failed to load affiliates:', error);
      toast.error('Failed to load affiliates');
    } finally {
      setLoading(false);
    }
  }

  if (!isManager) {
    return null;
  }

  if (loading) {
    return (
      <div className='flex h-96 items-center justify-center'>
        <IconLoader2 className='h-8 w-8 animate-spin text-indigo-600' />
      </div>
    );
  }

  const filteredAffiliates = affiliates.filter(
    (affiliate) =>
      affiliate.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      affiliate.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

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

  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-2xl font-bold text-slate-900'>My Affiliates</h1>
        <p className='text-slate-500'>
          Manage affiliates under your supervision
        </p>
      </div>

      {/* Stats */}
      <div className='grid gap-4 md:grid-cols-4'>
        <Card className='border-slate-200'>
          <CardContent className='flex items-center gap-4 p-4'>
            <div className='flex h-12 w-12 items-center justify-center rounded-lg bg-indigo-100'>
              <IconUserPlus className='h-6 w-6 text-indigo-600' />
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
              <p className='text-sm text-slate-500'>Active</p>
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
                ৳{totalCommission.toLocaleString()}
              </p>
              <p className='text-sm text-slate-500'>Team Commission</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Affiliates Table */}
      <Card className='border-slate-200'>
        <CardHeader>
          <div className='flex flex-col gap-4 md:flex-row md:items-center md:justify-between'>
            <div>
              <CardTitle className='text-lg'>All Affiliates</CardTitle>
              <CardDescription>Affiliates assigned to you</CardDescription>
            </div>
            <div className='relative w-full md:w-64'>
              <IconSearch className='absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400' />
              <Input
                placeholder='Search affiliates...'
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className='pl-9'
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Affiliate</TableHead>
                <TableHead className='text-center'>Referrals</TableHead>
                <TableHead className='text-right'>Commission</TableHead>
                <TableHead className='text-center'>Status</TableHead>
                <TableHead className='text-center'>Joined</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAffiliates.length > 0 ? (
                filteredAffiliates.map((affiliate) => (
                  <TableRow key={affiliate.id}>
                    <TableCell>
                      <div className='flex items-center gap-3'>
                        <div className='flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100'>
                          <span className='text-sm font-semibold text-indigo-700'>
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
                    <TableCell className='text-center font-medium'>
                      {affiliate.totalReferrals}
                    </TableCell>
                    <TableCell className='text-right font-medium text-emerald-600'>
                      ${affiliate.monthlyCommission.toLocaleString()}
                    </TableCell>
                    <TableCell className='text-center'>
                      <Badge
                        className={
                          affiliate.status === 'active'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }
                      >
                        {affiliate.status}
                      </Badge>
                    </TableCell>
                    <TableCell className='text-center text-sm text-slate-500'>
                      {new Date(affiliate.joinedAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className='h-24 text-center text-slate-500'
                  >
                    No affiliates found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
