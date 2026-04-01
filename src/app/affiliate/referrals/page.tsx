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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getMyAffiliateReferralsData } from '@/lib/actions/affiliate.actions';
import {
  Check,
  Copy,
  Loader2,
  TrendingUp,
  User,
  UserPlus,
  Users,
  Wallet
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

type ReferralData = Awaited<ReturnType<typeof getMyAffiliateReferralsData>>;

type ReferredAffiliate = {
  id: string;
  name: string;
  username: string;
  promoCode: string;
  status: string;
  createdAt: string;
  referralsCount: number;
  walletBalance: number;
  totalEarned: number;
  revenue: number;
};

type ReferredUser = {
  id: string;
  registeredAt: string;
  totalBetLoss: number;
  totalCommissionEarned: number;
  user: {
    id: string;
    name: string;
    username: string;
    isActive: boolean;
    createdAt: string;
    balance: number;
  };
};

export default function AffiliateReferralsPage() {
  const [data, setData] = useState<ReferralData | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const result = await getMyAffiliateReferralsData();
      setData(result);
    } catch (error) {
      toast.error('Failed to load referrals data');
    } finally {
      setLoading(false);
    }
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success('Link copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };

  if (loading) {
    return (
      <div className='flex h-96 items-center justify-center'>
        <Loader2 className='h-8 w-8 animate-spin text-emerald-600' />
      </div>
    );
  }

  if (!data?.success) {
    return (
      <div className='flex h-96 items-center justify-center'>
        <p className='text-sm text-slate-500'>Failed to load referrals</p>
      </div>
    );
  }

  return (
    <div className='space-y-4 p-4'>
      {/* Header */}
      <div>
        <h1 className='text-lg font-bold text-slate-900'>My Referrals</h1>
        <p className='text-xs text-slate-500'>
          Manage your referred users and affiliates
        </p>
      </div>

      {/* Summary Cards */}
      <div className='grid grid-cols-2 gap-3 sm:grid-cols-4'>
        <Card>
          <CardContent className='p-3'>
            <Users className='mb-1 h-4 w-4 text-blue-600' />
            <p className='text-lg font-bold text-slate-900'>
              {data.summary.totalReferredUsers}
            </p>
            <p className='text-[10px] text-slate-500'>Referred Users</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className='p-3'>
            <UserPlus className='mb-1 h-4 w-4 text-purple-600' />
            <p className='text-lg font-bold text-slate-900'>
              {data.summary.totalReferredAffiliates}
            </p>
            <p className='text-[10px] text-slate-500'>Referred Affiliates</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className='p-3'>
            <TrendingUp className='mb-1 h-4 w-4 text-emerald-600' />
            <p className='text-lg font-bold text-emerald-600'>
              {formatCurrency(data.summary.totalAffiliateRevenue)}
            </p>
            <p className='text-[10px] text-slate-500'>Affiliate Revenue</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className='p-3'>
            <Wallet className='mb-1 h-4 w-4 text-amber-600' />
            <p className='text-lg font-bold text-amber-600'>
              {formatCurrency(data.summary.totalAffiliateEarnings)}
            </p>
            <p className='text-[10px] text-slate-500'>Affiliate Earnings</p>
          </CardContent>
        </Card>
      </div>

      {/* Affiliate Recruitment Link */}
      <Card className='border-purple-200 bg-purple-50/50'>
        <CardHeader className='pt-3 pb-2'>
          <CardTitle className='flex items-center gap-2 text-sm text-purple-900'>
            <UserPlus className='h-4 w-4' />
            Recruit New Affiliates
          </CardTitle>
          <CardDescription className='text-xs text-purple-700'>
            Share this link with people who want to become affiliates under you
          </CardDescription>
        </CardHeader>
        <CardContent className='pb-3'>
          <div className='flex items-center gap-2'>
            <div className='flex-1 rounded-md border border-purple-200 bg-white px-3 py-2'>
              <p className='truncate text-xs text-slate-700'>
                {data.marketer.affiliateRecruitLink}
              </p>
            </div>
            <Button
              size='sm'
              variant='outline'
              className='gap-1 border-purple-300 text-purple-700 hover:bg-purple-100'
              onClick={() =>
                copyToClipboard(data.marketer.affiliateRecruitLink)
              }
            >
              {copied ? (
                <Check className='h-3.5 w-3.5' />
              ) : (
                <Copy className='h-3.5 w-3.5' />
              )}
              {copied ? 'Copied' : 'Copy'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Referred By */}
      {data.referredByMarketer && (
        <Card className='border-amber-200 bg-amber-50/50'>
          <CardContent className='flex items-center gap-3 p-3'>
            <div className='flex h-8 w-8 items-center justify-center rounded-full bg-amber-200'>
              <User className='h-4 w-4 text-amber-700' />
            </div>
            <div>
              <p className='text-xs text-amber-700'>You were referred by</p>
              <p className='text-sm font-medium text-amber-900'>
                {data.referredByMarketer.name} (@
                {data.referredByMarketer.username})
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabs for Users and Affiliates */}
      <Tabs defaultValue='affiliates' className='w-full'>
        <TabsList className='grid w-full grid-cols-2'>
          <TabsTrigger value='affiliates' className='text-xs'>
            Referred Affiliates ({data.referredAffiliates.length})
          </TabsTrigger>
          <TabsTrigger value='users' className='text-xs'>
            Referred Users ({data.referredUsers.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value='affiliates' className='mt-4'>
          {data.referredAffiliates.length === 0 ? (
            <Card>
              <CardContent className='flex flex-col items-center justify-center py-8 text-center'>
                <UserPlus className='mb-2 h-8 w-8 text-slate-300' />
                <p className='text-sm text-slate-500'>
                  No referred affiliates yet
                </p>
                <p className='text-xs text-slate-400'>
                  Share your affiliate recruit link to get started
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className='space-y-2'>
              {(data.referredAffiliates as ReferredAffiliate[]).map((aff) => (
                <Card key={aff.id}>
                  <CardContent className='p-3'>
                    <div className='flex items-center justify-between'>
                      <div className='flex items-center gap-3'>
                        <div className='flex h-9 w-9 items-center justify-center rounded-full bg-purple-100'>
                          <span className='text-sm font-medium text-purple-700'>
                            {aff.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <div className='flex items-center gap-2'>
                            <p className='text-sm font-medium text-slate-900'>
                              {aff.name}
                            </p>
                            <Badge
                              variant='outline'
                              className={`text-[9px] ${
                                aff.status === 'ACTIVE'
                                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                                  : 'border-amber-300 bg-amber-50 text-amber-700'
                              }`}
                            >
                              {aff.status}
                            </Badge>
                          </div>
                          <div className='flex items-center gap-2 text-[10px] text-slate-500'>
                            <span>@{aff.username}</span>
                            <span>•</span>
                            <span>Code: {aff.promoCode}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className='mt-3 grid grid-cols-4 gap-2 rounded-lg bg-slate-50 p-2'>
                      <div className='text-center'>
                        <p className='text-xs font-medium text-slate-900'>
                          {aff.referralsCount}
                        </p>
                        <p className='text-[9px] text-slate-500'>Users</p>
                      </div>
                      <div className='text-center'>
                        <p className='text-xs font-medium text-emerald-600'>
                          {formatCurrency(aff.revenue)}
                        </p>
                        <p className='text-[9px] text-slate-500'>Revenue</p>
                      </div>
                      <div className='text-center'>
                        <p className='text-xs font-medium text-amber-600'>
                          {formatCurrency(aff.totalEarned)}
                        </p>
                        <p className='text-[9px] text-slate-500'>Earned</p>
                      </div>
                      <div className='text-center'>
                        <p className='text-xs font-medium text-blue-600'>
                          {formatCurrency(aff.walletBalance)}
                        </p>
                        <p className='text-[9px] text-slate-500'>Balance</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value='users' className='mt-4'>
          {data.referredUsers.length === 0 ? (
            <Card>
              <CardContent className='flex flex-col items-center justify-center py-8 text-center'>
                <Users className='mb-2 h-8 w-8 text-slate-300' />
                <p className='text-sm text-slate-500'>No referred users yet</p>
                <p className='text-xs text-slate-400'>
                  Share your promo code to get started
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className='space-y-2'>
              {(data.referredUsers as ReferredUser[]).map((ref) => (
                <Card key={ref.id}>
                  <CardContent className='p-3'>
                    <div className='flex items-center justify-between'>
                      <div className='flex items-center gap-3'>
                        <div className='flex h-8 w-8 items-center justify-center rounded-full bg-blue-100'>
                          <span className='text-xs font-medium text-blue-700'>
                            {ref.user.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className='text-sm font-medium text-slate-900'>
                            {ref.user.name}
                          </p>
                          <div className='flex items-center gap-2 text-[10px] text-slate-500'>
                            <span>@{ref.user.username}</span>
                            <span>•</span>
                            <span>
                              {new Date(ref.registeredAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className='mt-3 grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-2'>
                      <div className='text-center'>
                        <p className='text-xs font-medium text-red-600'>
                          {formatCurrency(ref.totalBetLoss)}
                        </p>
                        <p className='text-[9px] text-slate-500'>Net Loss</p>
                      </div>
                      <div className='text-center'>
                        <p className='text-xs font-medium text-emerald-600'>
                          {formatCurrency(ref.totalCommissionEarned)}
                        </p>
                        <p className='text-[9px] text-slate-500'>Commission</p>
                      </div>
                      <div className='text-center'>
                        <p className='text-xs font-medium text-blue-600'>
                          {formatCurrency(ref.user.balance)}
                        </p>
                        <p className='text-[9px] text-slate-500'>Balance</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
