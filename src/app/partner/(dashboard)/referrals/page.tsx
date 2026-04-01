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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import {
  getPartnerProfileData,
  getPartnerReferrals
} from '@/lib/actions/partner.actions';
import { copyToClipboard } from '@/lib/copy';
import {
  IconCash,
  IconCheck,
  IconCopy,
  IconLink,
  IconLoader2,
  IconSearch,
  IconUsers
} from '@tabler/icons-react';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface Referral {
  id: string;
  name: string;
  username: string;
  registeredAt: string;
  totalDeposit: number;
  status: 'active' | 'inactive';
}

export default function PartnerReferralsPage() {
  const { data: session } = useSession();
  const [copiedLink, setCopiedLink] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);
  const [promoCode, setPromoCode] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const [referralsResult, profileResult] = await Promise.all([
        getPartnerReferrals(),
        getPartnerProfileData()
      ]);

      if (referralsResult.success && referralsResult.data) {
        setReferrals(referralsResult.data);
      }

      if (profileResult.success && profileResult.data) {
        setPromoCode(
          profileResult.data.promoCode || session?.user?.username || ''
        );
      }
    } catch (error) {
      console.error('Failed to load data:', error);
      toast.error('Failed to load referrals');
    } finally {
      setLoading(false);
    }
  }

  const referralLink = `https://betheven.com/ref/${promoCode || session?.user?.username}`;

  const handleCopyLink = async () => {
    await copyToClipboard(referralLink);
    setCopiedLink(true);
    toast.success('Referral link copied!');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const filteredReferrals = referrals.filter(
    (r) =>
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalReferrals = referrals.length;
  const activeReferrals = referrals.filter((r) => r.status === 'active').length;
  const totalDeposits = referrals.reduce((sum, r) => sum + r.totalDeposit, 0);

  if (loading) {
    return (
      <div className='flex h-96 items-center justify-center'>
        <IconLoader2 className='h-8 w-8 animate-spin text-indigo-600' />
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-2xl font-bold text-slate-900'>My Referrals</h1>
        <p className='text-slate-500'>Track your direct referrals</p>
      </div>

      {/* Referral Link Card */}
      <Card className='border-slate-200 bg-gradient-to-r from-indigo-50 to-purple-50'>
        <CardContent className='flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between'>
          <div className='flex items-center gap-3'>
            <div className='flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100'>
              <IconLink className='h-6 w-6 text-indigo-600' />
            </div>
            <div>
              <p className='font-medium text-slate-900'>Your Referral Link</p>
              <p className='text-sm text-slate-500'>
                Share this link to earn commissions
              </p>
            </div>
          </div>
          <div className='flex gap-2'>
            <Input
              value={referralLink}
              readOnly
              className='w-full bg-white md:w-80'
            />
            <Button
              onClick={handleCopyLink}
              className='bg-indigo-600 hover:bg-indigo-700'
            >
              {copiedLink ? (
                <IconCheck className='h-4 w-4' />
              ) : (
                <IconCopy className='h-4 w-4' />
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className='grid gap-4 md:grid-cols-3'>
        <Card className='border-slate-200'>
          <CardContent className='flex items-center gap-4 p-4'>
            <div className='flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100'>
              <IconUsers className='h-6 w-6 text-blue-600' />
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
            <div className='flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-100'>
              <IconUsers className='h-6 w-6 text-emerald-600' />
            </div>
            <div>
              <p className='text-2xl font-bold text-slate-900'>
                {activeReferrals}
              </p>
              <p className='text-sm text-slate-500'>Active Users</p>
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
                ৳{totalDeposits.toLocaleString()}
              </p>
              <p className='text-sm text-slate-500'>Total Deposits</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Referrals Table */}
      <Card className='border-slate-200'>
        <CardHeader>
          <div className='flex flex-col gap-4 md:flex-row md:items-center md:justify-between'>
            <div>
              <CardTitle className='text-lg'>Referred Users</CardTitle>
              <CardDescription>Users registered via your link</CardDescription>
            </div>
            <div className='relative w-full md:w-64'>
              <IconSearch className='absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400' />
              <Input
                placeholder='Search users...'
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
                <TableHead>User</TableHead>
                <TableHead className='text-center'>Registered</TableHead>
                <TableHead className='text-right'>Total Deposit</TableHead>
                <TableHead className='text-center'>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredReferrals.length > 0 ? (
                filteredReferrals.map((referral) => (
                  <TableRow key={referral.id}>
                    <TableCell>
                      <div>
                        <p className='font-medium text-slate-900'>
                          {referral.name}
                        </p>
                        <p className='text-xs text-slate-500'>
                          @{referral.username}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className='text-center text-sm text-slate-500'>
                      {new Date(referral.registeredAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className='text-right font-medium'>
                      ${referral.totalDeposit.toLocaleString()}
                    </TableCell>
                    <TableCell className='text-center'>
                      <Badge
                        className={
                          referral.status === 'active'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }
                      >
                        {referral.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className='h-24 text-center text-slate-500'
                  >
                    No referrals yet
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
