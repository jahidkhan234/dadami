'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AffiliateStatus, WithdrawalStatus } from '@prisma/client';
import { format } from 'date-fns';
import {
  ArrowLeft,
  Copy,
  DollarSign,
  Edit,
  Link2,
  Mail,
  Phone,
  User,
  Users,
  Wallet
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

type AffiliateDetailContentProps = {
  affiliate: {
    id: string;
    userId: string;
    user: {
      id: string;
      name: string | null;
      username: string | null;
      email: string | null;
      phone: string | null;
      profileImage: string | null;
      createdAt: string;
      isActive: boolean;
    } | null;
    promoCode: string;
    referralLink: string;
    commissionPercentage: number;
    status: AffiliateStatus;
    socialLinks: any;
    metadata: any;
    wallet: {
      balance: number;
      totalEarned: number;
      totalWithdrawn: number;
      status: string;
    } | null;
    referrals: Array<{
      id: string;
      promoCode: string;
      registeredAt: string;
      totalBetLoss: number;
      totalCommissionEarned: number;
      referredUser: {
        id: string;
        name: string | null;
        username: string | null;
        email: string | null;
        createdAt: string;
        isActive: boolean;
        wallet: { balance: number } | null;
      };
    }>;
    referralsCount: number;
    withdrawalRequests: Array<{
      id: string;
      amount: number;
      paymentMethod: string;
      accountDetails: string;
      accountName: string | null;
      status: WithdrawalStatus;
      requestedAt: string;
      processedAt: string | null;
      rejectionReason: string | null;
    }>;
    commissions: Array<{
      id: string;
      weekStartDate: string;
      weekEndDate: string;
      totalNetLoss: number;
      commissionPercentage: number;
      commissionAmount: number;
      status: string;
      paidAt: string | null;
    }>;
    partnerApplication: {
      id: string;
      fullName: string | null;
      email: string | null;
      phone: string | null;
      website: string | null;
      trafficSource: string | null;
      status: string;
      appliedAt: string;
    } | null;
    createdAt: string;
    updatedAt: string;
  };
};

const getStatusBadge = (status: AffiliateStatus) => {
  const variants: Record<
    AffiliateStatus,
    'default' | 'secondary' | 'destructive' | 'outline'
  > = {
    ACTIVE: 'default',
    INACTIVE: 'secondary',
    SUSPENDED: 'destructive',
    PENDING_APPROVAL: 'outline'
  };
  return <Badge variant={variants[status] || 'secondary'}>{status}</Badge>;
};

const getWithdrawalStatusBadge = (status: WithdrawalStatus) => {
  const variants: Record<
    WithdrawalStatus,
    'default' | 'secondary' | 'destructive' | 'outline'
  > = {
    PENDING: 'outline',
    PROCESSING: 'default',
    COMPLETED: 'default',
    CANCELLED: 'destructive'
  };
  return <Badge variant={variants[status] || 'secondary'}>{status}</Badge>;
};

export function AffiliateDetailContent({
  affiliate
}: AffiliateDetailContentProps) {
  const router = useRouter();

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  return (
    <div className='space-y-6'>
      {/* Header Actions */}
      <div className='flex items-center justify-between'>
        <Button
          variant='outline'
          size='sm'
          onClick={() => router.push('/dashboard/affiliates')}
        >
          <ArrowLeft className='mr-2 h-4 w-4' />
          Back to Affiliates
        </Button>
        <Link href={`/dashboard/affiliates/${affiliate.id}/edit`}>
          <Button>
            <Edit className='mr-2 h-4 w-4' />
            Edit
          </Button>
        </Link>
      </div>

      {/* User Info Card */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <User className='h-5 w-5' />
            User Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='grid gap-4 md:grid-cols-2'>
            <div className='space-y-2'>
              <div className='text-muted-foreground text-sm'>Name</div>
              <div className='font-medium'>{affiliate.user?.name || '—'}</div>
            </div>
            <div className='space-y-2'>
              <div className='text-muted-foreground text-sm'>Username</div>
              <div className='font-medium'>
                @{affiliate.user?.username || '—'}
              </div>
            </div>
            <div className='space-y-2'>
              <div className='text-muted-foreground flex items-center gap-1 text-sm'>
                <Mail className='h-3 w-3' />
                Email
              </div>
              <div className='font-medium'>{affiliate.user?.email || '—'}</div>
            </div>
            <div className='space-y-2'>
              <div className='text-muted-foreground flex items-center gap-1 text-sm'>
                <Phone className='h-3 w-3' />
                Phone
              </div>
              <div className='font-medium'>{affiliate.user?.phone || '—'}</div>
            </div>
            <div className='space-y-2'>
              <div className='text-muted-foreground text-sm'>Status</div>
              <div>{getStatusBadge(affiliate.status)}</div>
            </div>
            <div className='space-y-2'>
              <div className='text-muted-foreground text-sm'>
                Account Active
              </div>
              <div>
                <Badge
                  variant={affiliate.user?.isActive ? 'default' : 'secondary'}
                >
                  {affiliate.user?.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            </div>
            <div className='space-y-2'>
              <div className='text-muted-foreground text-sm'>Created At</div>
              <div className='font-medium'>
                {format(
                  new Date(affiliate.user?.createdAt || affiliate.createdAt),
                  'PPpp'
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Affiliate Details Card */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Link2 className='h-5 w-5' />
            Affiliate Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='grid gap-4 md:grid-cols-2'>
            <div className='space-y-2'>
              <div className='text-muted-foreground text-sm'>Promo Code</div>
              <div className='flex items-center gap-2'>
                <span className='font-mono font-medium'>
                  {affiliate.promoCode}
                </span>
                <Button
                  variant='ghost'
                  size='icon'
                  className='h-6 w-6'
                  onClick={() =>
                    copyToClipboard(affiliate.promoCode, 'Promo code')
                  }
                >
                  <Copy className='h-3 w-3' />
                </Button>
              </div>
            </div>
            <div className='space-y-2'>
              <div className='text-muted-foreground text-sm'>Commission</div>
              <div className='font-medium'>
                {affiliate.commissionPercentage}%
              </div>
            </div>
            <div className='space-y-2 md:col-span-2'>
              <div className='text-muted-foreground text-sm'>Referral Link</div>
              <div className='flex items-center gap-2'>
                <span className='truncate font-mono text-sm'>
                  {affiliate.referralLink}
                </span>
                <Button
                  variant='ghost'
                  size='icon'
                  className='h-6 w-6'
                  onClick={() =>
                    copyToClipboard(affiliate.referralLink, 'Referral link')
                  }
                >
                  <Copy className='h-3 w-3' />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Wallet Card */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Wallet className='h-5 w-5' />
            Wallet Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          {affiliate.wallet ? (
            <div className='grid gap-4 md:grid-cols-3'>
              <div className='space-y-2'>
                <div className='text-muted-foreground text-sm'>Balance</div>
                <div className='text-2xl font-bold'>
                  ৳{affiliate.wallet.balance.toLocaleString()}
                </div>
              </div>
              <div className='space-y-2'>
                <div className='text-muted-foreground text-sm'>
                  Total Earned
                </div>
                <div className='text-xl font-semibold'>
                  ৳{affiliate.wallet.totalEarned.toLocaleString()}
                </div>
              </div>
              <div className='space-y-2'>
                <div className='text-muted-foreground text-sm'>
                  Total Withdrawn
                </div>
                <div className='text-xl font-semibold'>
                  ৳{affiliate.wallet.totalWithdrawn.toLocaleString()}
                </div>
              </div>
            </div>
          ) : (
            <div className='text-muted-foreground'>No wallet found</div>
          )}
        </CardContent>
      </Card>

      {/* Tabs for Referrals, Withdrawals, Commissions */}
      <Tabs defaultValue='referrals' className='w-full'>
        <TabsList>
          <TabsTrigger value='referrals'>
            <Users className='mr-2 h-4 w-4' />
            Referrals ({affiliate.referralsCount})
          </TabsTrigger>
          <TabsTrigger value='withdrawals'>
            <DollarSign className='mr-2 h-4 w-4' />
            Withdrawals ({affiliate.withdrawalRequests.length})
          </TabsTrigger>
          <TabsTrigger value='commissions'>
            <Wallet className='mr-2 h-4 w-4' />
            Commissions ({affiliate.commissions.length})
          </TabsTrigger>
          {affiliate.partnerApplication && (
            <TabsTrigger value='application'>Application</TabsTrigger>
          )}
        </TabsList>

        <TabsContent value='referrals' className='space-y-4'>
          <Card>
            <CardHeader>
              <CardTitle>Recent Referrals</CardTitle>
            </CardHeader>
            <CardContent>
              {affiliate.referrals.length > 0 ? (
                <div className='space-y-4'>
                  {affiliate.referrals.map((referral) => (
                    <div key={referral.id} className='rounded-lg border p-4'>
                      <div className='grid gap-2 md:grid-cols-2'>
                        <div>
                          <div className='text-muted-foreground text-xs'>
                            User
                          </div>
                          <div className='font-medium'>
                            {referral.referredUser.name} (@
                            {referral.referredUser.username})
                          </div>
                        </div>
                        <div>
                          <div className='text-muted-foreground text-xs'>
                            Registered
                          </div>
                          <div className='text-sm'>
                            {format(new Date(referral.registeredAt), 'PPpp')}
                          </div>
                        </div>
                        <div>
                          <div className='text-muted-foreground text-xs'>
                            Total Bet Loss
                          </div>
                          <div className='font-medium'>
                            ৳{referral.totalBetLoss.toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <div className='text-muted-foreground text-xs'>
                            Commission Earned
                          </div>
                          <div className='font-medium text-green-600'>
                            ৳{referral.totalCommissionEarned.toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className='text-muted-foreground'>No referrals yet</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value='withdrawals' className='space-y-4'>
          <Card>
            <CardHeader>
              <CardTitle>Withdrawal Requests</CardTitle>
            </CardHeader>
            <CardContent>
              {affiliate.withdrawalRequests.length > 0 ? (
                <div className='space-y-4'>
                  {affiliate.withdrawalRequests.map((withdrawal) => (
                    <div key={withdrawal.id} className='rounded-lg border p-4'>
                      <div className='grid gap-2 md:grid-cols-2'>
                        <div>
                          <div className='text-muted-foreground text-xs'>
                            Amount
                          </div>
                          <div className='text-xl font-bold'>
                            ৳{withdrawal.amount.toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <div className='text-muted-foreground text-xs'>
                            Status
                          </div>
                          <div>
                            {getWithdrawalStatusBadge(withdrawal.status)}
                          </div>
                        </div>
                        <div>
                          <div className='text-muted-foreground text-xs'>
                            Payment Method
                          </div>
                          <div className='font-medium'>
                            {withdrawal.paymentMethod}
                          </div>
                        </div>
                        <div>
                          <div className='text-muted-foreground text-xs'>
                            Requested
                          </div>
                          <div className='text-sm'>
                            {format(new Date(withdrawal.requestedAt), 'PPpp')}
                          </div>
                        </div>
                        {withdrawal.accountName && (
                          <div>
                            <div className='text-muted-foreground text-xs'>
                              Account Name
                            </div>
                            <div className='font-medium'>
                              {withdrawal.accountName}
                            </div>
                          </div>
                        )}
                        <div className='md:col-span-2'>
                          <div className='text-muted-foreground text-xs'>
                            Account Details
                          </div>
                          <div className='font-mono text-sm'>
                            {withdrawal.accountDetails}
                          </div>
                        </div>
                        {withdrawal.rejectionReason && (
                          <div className='md:col-span-2'>
                            <div className='text-muted-foreground text-xs'>
                              Rejection Reason
                            </div>
                            <div className='text-destructive text-sm'>
                              {withdrawal.rejectionReason}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className='text-muted-foreground'>
                  No withdrawal requests
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value='commissions' className='space-y-4'>
          <Card>
            <CardHeader>
              <CardTitle>Commission History</CardTitle>
            </CardHeader>
            <CardContent>
              {affiliate.commissions.length > 0 ? (
                <div className='space-y-4'>
                  {affiliate.commissions.map((commission) => (
                    <div key={commission.id} className='rounded-lg border p-4'>
                      <div className='grid gap-2 md:grid-cols-2'>
                        <div>
                          <div className='text-muted-foreground text-xs'>
                            Week
                          </div>
                          <div className='font-medium'>
                            {format(new Date(commission.weekStartDate), 'PP')} -{' '}
                            {format(new Date(commission.weekEndDate), 'PP')}
                          </div>
                        </div>
                        <div>
                          <div className='text-muted-foreground text-xs'>
                            Status
                          </div>
                          <div>
                            <Badge variant='secondary'>
                              {commission.status}
                            </Badge>
                          </div>
                        </div>
                        <div>
                          <div className='text-muted-foreground text-xs'>
                            Total Net Loss
                          </div>
                          <div className='font-medium'>
                            ৳{commission.totalNetLoss.toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <div className='text-muted-foreground text-xs'>
                            Commission
                          </div>
                          <div className='font-medium text-green-600'>
                            ৳{commission.commissionAmount.toLocaleString()} (
                            {commission.commissionPercentage}%)
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className='text-muted-foreground'>
                  No commission history
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {affiliate.partnerApplication && (
          <TabsContent value='application' className='space-y-4'>
            <Card>
              <CardHeader>
                <CardTitle>Original Application</CardTitle>
              </CardHeader>
              <CardContent>
                <div className='grid gap-4 md:grid-cols-2'>
                  <div>
                    <div className='text-muted-foreground text-xs'>
                      Full Name
                    </div>
                    <div className='font-medium'>
                      {affiliate.partnerApplication.fullName || '—'}
                    </div>
                  </div>
                  <div>
                    <div className='text-muted-foreground text-xs'>Email</div>
                    <div className='font-medium'>
                      {affiliate.partnerApplication.email || '—'}
                    </div>
                  </div>
                  <div>
                    <div className='text-muted-foreground text-xs'>Phone</div>
                    <div className='font-medium'>
                      {affiliate.partnerApplication.phone || '—'}
                    </div>
                  </div>
                  <div>
                    <div className='text-muted-foreground text-xs'>
                      Traffic Source
                    </div>
                    <div className='font-medium'>
                      {affiliate.partnerApplication.trafficSource || '—'}
                    </div>
                  </div>
                  {affiliate.partnerApplication.website && (
                    <div className='md:col-span-2'>
                      <div className='text-muted-foreground text-xs'>
                        Website
                      </div>
                      <div className='font-medium'>
                        {affiliate.partnerApplication.website}
                      </div>
                    </div>
                  )}
                  <div>
                    <div className='text-muted-foreground text-xs'>
                      Applied At
                    </div>
                    <div className='font-medium'>
                      {format(
                        new Date(affiliate.partnerApplication.appliedAt),
                        'PPpp'
                      )}
                    </div>
                  </div>
                  <div>
                    <div className='text-muted-foreground text-xs'>Status</div>
                    <div>
                      <Badge variant='secondary'>
                        {affiliate.partnerApplication.status}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
