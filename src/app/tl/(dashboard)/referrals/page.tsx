'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import {
  IconLink,
  IconCopy,
  IconCheck,
  IconUsers,
  IconCash,
  IconQrcode,
  IconLoader2
} from '@tabler/icons-react';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { copyToClipboard } from '@/lib/copy';
import { toast } from 'sonner';
import { getTLReferrals, getTLProfileData } from '@/lib/actions/tl.actions';

interface Referral {
  id: string;
  name: string;
  username: string;
  registeredAt: string;
  totalDeposit: number;
  status: 'active' | 'inactive';
}

export default function TLReferralsPage() {
  const { data: session } = useSession();
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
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
        getTLReferrals(),
        getTLProfileData()
      ]);

      if (referralsResult) {
        setReferrals(
          referralsResult.map((r) => ({
            id: r.id,
            name: r.userName,
            username: r.userEmail.split('@')[0],
            registeredAt: r.registeredAt,
            totalDeposit: r.totalBetLoss,
            status: 'active' as const
          }))
        );
      }

      if (profileResult?.affiliate) {
        setPromoCode(
          profileResult.affiliate.promoCode ||
            session?.user?.username?.toUpperCase() ||
            'TL001'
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

  const handleCopyCode = async () => {
    await copyToClipboard(promoCode);
    setCopiedCode(true);
    toast.success('Promo code copied!');
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const totalReferrals = referrals.length;
  const activeReferrals = referrals.filter((r) => r.status === 'active').length;
  const totalDeposits = referrals.reduce((sum, r) => sum + r.totalDeposit, 0);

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
      <div>
        <h1 className='text-2xl font-bold text-slate-900'>My Referrals</h1>
        <p className='text-slate-500'>
          Track your direct referrals and share your link
        </p>
      </div>

      {/* Referral Link & Code Cards */}
      <div className='grid gap-4 md:grid-cols-2'>
        <Card className='border-slate-200'>
          <CardHeader className='pb-3'>
            <CardTitle className='flex items-center gap-2 text-base'>
              <IconLink className='h-5 w-5 text-emerald-500' />
              Referral Link
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='flex gap-2'>
              <Input
                value={referralLink}
                readOnly
                className='bg-slate-50 text-sm'
              />
              <Button size='sm' onClick={handleCopyLink}>
                {copiedLink ? (
                  <IconCheck className='h-4 w-4' />
                ) : (
                  <IconCopy className='h-4 w-4' />
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className='border-slate-200'>
          <CardHeader className='pb-3'>
            <CardTitle className='flex items-center gap-2 text-base'>
              <IconQrcode className='h-5 w-5 text-purple-500' />
              Promo Code
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='flex items-center gap-2'>
              <div className='flex-1 rounded-lg border border-dashed border-purple-300 bg-purple-50 p-3 text-center'>
                <span className='font-mono text-xl font-bold text-purple-700'>
                  {promoCode}
                </span>
              </div>
              <Button size='sm' variant='outline' onClick={handleCopyCode}>
                {copiedCode ? (
                  <IconCheck className='h-4 w-4' />
                ) : (
                  <IconCopy className='h-4 w-4' />
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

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
                ${totalDeposits.toLocaleString()}
              </p>
              <p className='text-sm text-slate-500'>Total Deposits</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Referrals Table */}
      <Card className='border-slate-200'>
        <CardHeader>
          <CardTitle className='text-lg'>Referred Users</CardTitle>
          <CardDescription>
            Users who registered using your referral link
          </CardDescription>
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
              {referrals.length > 0 ? (
                referrals.map((referral) => (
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
