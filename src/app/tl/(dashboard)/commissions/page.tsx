'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  IconCash,
  IconWallet,
  IconClock,
  IconCheck,
  IconDownload,
  IconLoader2
} from '@tabler/icons-react';
import { useState, useEffect } from 'react';
import { getTLCommissions } from '@/lib/actions/tl.actions';
import { toast } from 'sonner';

interface Commission {
  id: string;
  type: string;
  source: string;
  amount: number;
  status: 'paid' | 'pending';
  date: string;
}

interface Payout {
  id: string;
  amount: number;
  method: string;
  status: 'completed' | 'pending';
  requestedAt: string;
  processedAt: string | null;
}

export default function TLCommissionsPage() {
  const [selectedPeriod, setSelectedPeriod] = useState('this_month');
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [selectedPeriod]);

  async function loadData() {
    try {
      setLoading(true);
      const result = await getTLCommissions();
      if (result) {
        setCommissions(
          result.map((c) => ({
            id: c.id,
            type: c.type,
            source: c.source,
            amount: c.amount,
            status: c.status,
            date: c.date
          }))
        );
      }
    } catch (error) {
      console.error('Failed to load commissions:', error);
      toast.error('Failed to load commissions');
    } finally {
      setLoading(false);
    }
  }

  const totalEarned = commissions.reduce((sum, c) => sum + c.amount, 0);
  const pendingAmount = commissions
    .filter((c) => c.status === 'pending')
    .reduce((sum, c) => sum + c.amount, 0);
  const paidAmount = commissions
    .filter((c) => c.status === 'paid')
    .reduce((sum, c) => sum + c.amount, 0);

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
          <h1 className='text-2xl font-bold text-slate-900'>Commissions</h1>
          <p className='text-slate-500'>Track your earnings and payouts</p>
        </div>
        <div className='flex items-center gap-3'>
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className='w-40'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='this_week'>This Week</SelectItem>
              <SelectItem value='this_month'>This Month</SelectItem>
              <SelectItem value='last_month'>Last Month</SelectItem>
              <SelectItem value='all_time'>All Time</SelectItem>
            </SelectContent>
          </Select>
          <Button className='bg-emerald-600 hover:bg-emerald-700'>
            <IconWallet className='mr-2 h-4 w-4' />
            Request Payout
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className='grid gap-4 md:grid-cols-3'>
        <Card className='border-slate-200'>
          <CardContent className='flex items-center gap-4 p-6'>
            <div className='flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-100'>
              <IconCash className='h-7 w-7 text-emerald-600' />
            </div>
            <div>
              <p className='text-3xl font-bold text-slate-900'>
                ${totalEarned.toLocaleString()}
              </p>
              <p className='text-sm text-slate-500'>Total Earned</p>
            </div>
          </CardContent>
        </Card>
        <Card className='border-slate-200'>
          <CardContent className='flex items-center gap-4 p-6'>
            <div className='flex h-14 w-14 items-center justify-center rounded-xl bg-amber-100'>
              <IconClock className='h-7 w-7 text-amber-600' />
            </div>
            <div>
              <p className='text-3xl font-bold text-slate-900'>
                ${pendingAmount.toLocaleString()}
              </p>
              <p className='text-sm text-slate-500'>Pending</p>
            </div>
          </CardContent>
        </Card>
        <Card className='border-slate-200'>
          <CardContent className='flex items-center gap-4 p-6'>
            <div className='flex h-14 w-14 items-center justify-center rounded-xl bg-blue-100'>
              <IconCheck className='h-7 w-7 text-blue-600' />
            </div>
            <div>
              <p className='text-3xl font-bold text-slate-900'>
                ${paidAmount.toLocaleString()}
              </p>
              <p className='text-sm text-slate-500'>Paid</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Commission History */}
      <Card className='border-slate-200'>
        <CardHeader>
          <div className='flex items-center justify-between'>
            <div>
              <CardTitle className='text-lg'>Commission History</CardTitle>
              <CardDescription>All commission earnings</CardDescription>
            </div>
            <Button variant='outline' size='sm'>
              <IconDownload className='mr-2 h-4 w-4' />
              Export
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Source</TableHead>
                <TableHead className='text-right'>Amount</TableHead>
                <TableHead className='text-center'>Status</TableHead>
                <TableHead className='text-center'>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {commissions.length > 0 ? (
                commissions.map((commission) => (
                  <TableRow key={commission.id}>
                    <TableCell className='font-medium'>
                      {commission.type}
                    </TableCell>
                    <TableCell className='text-slate-600'>
                      {commission.source}
                    </TableCell>
                    <TableCell className='text-right font-medium text-emerald-600'>
                      ${commission.amount.toLocaleString()}
                    </TableCell>
                    <TableCell className='text-center'>
                      <Badge
                        className={
                          commission.status === 'paid'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-700'
                        }
                      >
                        {commission.status}
                      </Badge>
                    </TableCell>
                    <TableCell className='text-center text-sm text-slate-500'>
                      {new Date(commission.date).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className='h-24 text-center text-slate-500'
                  >
                    No commissions yet
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Payout History */}
      <Card className='border-slate-200'>
        <CardHeader>
          <CardTitle className='text-lg'>Payout History</CardTitle>
          <CardDescription>Your payout requests and status</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Amount</TableHead>
                <TableHead>Method</TableHead>
                <TableHead className='text-center'>Status</TableHead>
                <TableHead className='text-center'>Requested</TableHead>
                <TableHead className='text-center'>Processed</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payouts.length > 0 ? (
                payouts.map((payout) => (
                  <TableRow key={payout.id}>
                    <TableCell className='font-medium'>
                      ${payout.amount.toLocaleString()}
                    </TableCell>
                    <TableCell className='text-slate-600'>
                      {payout.method}
                    </TableCell>
                    <TableCell className='text-center'>
                      <Badge
                        className={
                          payout.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-700'
                        }
                      >
                        {payout.status}
                      </Badge>
                    </TableCell>
                    <TableCell className='text-center text-sm text-slate-500'>
                      {new Date(payout.requestedAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className='text-center text-sm text-slate-500'>
                      {payout.processedAt
                        ? new Date(payout.processedAt).toLocaleDateString()
                        : '-'}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className='h-24 text-center text-slate-500'
                  >
                    No payouts yet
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
