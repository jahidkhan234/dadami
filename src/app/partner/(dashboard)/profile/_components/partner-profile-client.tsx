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
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  IconUser,
  IconMail,
  IconPhone,
  IconCopy,
  IconCheck,
  IconPlus,
  IconTrash,
  IconCreditCard
} from '@tabler/icons-react';
import { Users, Wallet } from 'lucide-react';
import type { Session } from 'next-auth';
import { useState } from 'react';
import { copyToClipboard } from '@/lib/copy';
import { toast } from 'sonner';
import {
  savePartnerPaymentMethod,
  deletePartnerPaymentMethod
} from '@/lib/actions/partner.actions';
import { useRouter } from 'next/navigation';

type PaymentMethodType = 'BKASH' | 'NAGAD' | 'BINANCE';

interface SavedPaymentMethod {
  id: string;
  type: PaymentMethodType;
  accountNumber: string;
  accountName: string | null;
  isDefault: boolean;
}

interface ProfileData {
  promoCode: string;
  affiliateType: string;
  status: string;
  commissionPercentage: number;
  totalReferrals: number;
  activeReferrals: number;
  totalEarned: number;
  walletBalance: number;
  affiliatesCount: number;
}

interface PartnerProfileClientProps {
  session: Session;
  profileData: ProfileData | null;
  savedPaymentMethods: SavedPaymentMethod[];
}

const PAYMENT_METHODS = [
  { value: 'BKASH' as const, label: 'bKash', icon: '🟥' },
  { value: 'NAGAD' as const, label: 'Nagad', icon: '🟧' },
  { value: 'BINANCE' as const, label: 'Binance', icon: '🟨' }
];

export default function PartnerProfileClient({
  session,
  profileData,
  savedPaymentMethods
}: PartnerProfileClientProps) {
  const router = useRouter();
  const [copiedCode, setCopiedCode] = useState(false);
  const [addPaymentOpen, setAddPaymentOpen] = useState(false);
  const [newPaymentType, setNewPaymentType] =
    useState<PaymentMethodType>('BKASH');
  const [newAccountNumber, setNewAccountNumber] = useState('');
  const [newAccountName, setNewAccountName] = useState('');
  const [saving, setSaving] = useState(false);

  const isManager = session?.user?.role === 'AFFILIATE_MANAGER';
  const roleLabel = isManager ? 'Manager' : 'Affiliate';
  const promoCode =
    profileData?.promoCode || session?.user?.username?.toUpperCase() || 'CODE';

  const handleCopyCode = async () => {
    await copyToClipboard(promoCode);
    setCopiedCode(true);
    toast.success('Promo code copied!');
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleSavePaymentMethod = async () => {
    if (!newAccountNumber.trim()) {
      toast.error('Please enter account number');
      return;
    }

    setSaving(true);
    try {
      const result = await savePartnerPaymentMethod({
        type: newPaymentType,
        accountNumber: newAccountNumber.trim(),
        accountName: newAccountName.trim() || null
      });

      if (result.success) {
        toast.success('Payment method saved!');
        setAddPaymentOpen(false);
        setNewAccountNumber('');
        setNewAccountName('');
        router.refresh();
      } else {
        toast.error(result.message || 'Failed to save');
      }
    } catch {
      toast.error('Failed to save payment method');
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePaymentMethod = async (id: string) => {
    try {
      const result = await deletePartnerPaymentMethod(id);
      if (result.success) {
        toast.success('Payment method deleted');
        router.refresh();
      } else {
        toast.error(result.message || 'Failed to delete');
      }
    } catch {
      toast.error('Failed to delete');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-2xl font-bold text-slate-900'>Profile</h1>
        <p className='text-slate-500'>Manage your account information</p>
      </div>

      <div className='grid gap-6 lg:grid-cols-3'>
        {/* Profile Card */}
        <Card className='border-slate-200 lg:col-span-1'>
          <CardContent className='flex flex-col items-center p-6'>
            <div className='relative'>
              <Avatar className='h-24 w-24'>
                <AvatarFallback className='bg-indigo-100 text-2xl font-bold text-indigo-700'>
                  {session?.user?.name?.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <span className='absolute right-1 bottom-1 h-4 w-4 rounded-full border-2 border-white bg-indigo-500' />
            </div>
            <h2 className='mt-4 text-xl font-semibold text-slate-900'>
              {session?.user?.name}
            </h2>
            <p className='text-slate-500'>@{session?.user?.username}</p>
            <Badge
              className={`mt-3 ${isManager ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}
            >
              <Users className='mr-1 h-3 w-3' />
              {roleLabel}
            </Badge>

            <Separator className='my-6' />

            <div className='w-full'>
              <Label className='text-sm text-slate-500'>Your Promo Code</Label>
              <div className='mt-2 flex items-center justify-between rounded-lg border border-indigo-200 bg-indigo-50 p-3'>
                <span className='font-mono text-xl font-bold text-indigo-700'>
                  {promoCode}
                </span>
                <Button
                  variant='ghost'
                  size='sm'
                  className='text-indigo-600 hover:text-indigo-700'
                  onClick={handleCopyCode}
                >
                  {copiedCode ? (
                    <IconCheck className='h-4 w-4' />
                  ) : (
                    <IconCopy className='h-4 w-4' />
                  )}
                </Button>
              </div>
            </div>

            {profileData && (
              <div className='mt-4 w-full'>
                <Label className='text-sm text-slate-500'>
                  Commission Rate
                </Label>
                <div className='mt-2 rounded-lg bg-emerald-50 p-3 text-center'>
                  <span className='text-2xl font-bold text-emerald-700'>
                    {profileData.commissionPercentage}%
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Profile Information */}
        <Card className='border-slate-200 lg:col-span-2'>
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
            <CardDescription>Your personal details</CardDescription>
          </CardHeader>
          <CardContent className='space-y-6'>
            <div className='grid gap-4 md:grid-cols-2'>
              <div className='space-y-2'>
                <Label htmlFor='name'>Full Name</Label>
                <div className='flex items-center gap-2'>
                  <IconUser className='h-4 w-4 text-slate-400' />
                  <Input
                    id='name'
                    defaultValue={session?.user?.name || ''}
                    disabled
                    className='bg-slate-50'
                  />
                </div>
              </div>

              <div className='space-y-2'>
                <Label htmlFor='username'>Username</Label>
                <div className='flex items-center gap-2'>
                  <span className='text-slate-400'>@</span>
                  <Input
                    id='username'
                    defaultValue={session?.user?.username || ''}
                    disabled
                    className='bg-slate-50'
                  />
                </div>
              </div>

              <div className='space-y-2'>
                <Label htmlFor='email'>Email</Label>
                <div className='flex items-center gap-2'>
                  <IconMail className='h-4 w-4 text-slate-400' />
                  <Input
                    id='email'
                    type='email'
                    defaultValue={session?.user?.email || ''}
                    disabled
                    className='bg-slate-50'
                  />
                </div>
              </div>

              <div className='space-y-2'>
                <Label htmlFor='phone'>Phone</Label>
                <div className='flex items-center gap-2'>
                  <IconPhone className='h-4 w-4 text-slate-400' />
                  <Input
                    id='phone'
                    type='tel'
                    defaultValue={session?.user?.phone || ''}
                    disabled
                    className='bg-slate-50'
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Account Statistics */}
        <Card className='border-slate-200 lg:col-span-3'>
          <CardHeader>
            <CardTitle>Account Statistics</CardTitle>
            <CardDescription>Your real-time performance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='grid gap-4 md:grid-cols-4'>
              {isManager && (
                <div className='rounded-lg bg-purple-50 p-4 text-center'>
                  <p className='text-2xl font-bold text-purple-700'>
                    {profileData?.affiliatesCount || 0}
                  </p>
                  <p className='text-sm text-purple-600'>My Affiliates</p>
                </div>
              )}
              <div className='rounded-lg bg-blue-50 p-4 text-center'>
                <p className='text-2xl font-bold text-blue-700'>
                  {profileData?.totalReferrals || 0}
                </p>
                <p className='text-sm text-blue-600'>Total Referrals</p>
              </div>
              <div className='rounded-lg bg-emerald-50 p-4 text-center'>
                <p className='text-2xl font-bold text-emerald-700'>
                  {profileData?.activeReferrals || 0}
                </p>
                <p className='text-sm text-emerald-600'>Active Users</p>
              </div>
              <div className='rounded-lg bg-amber-50 p-4 text-center'>
                <p className='text-2xl font-bold text-amber-700'>
                  {formatCurrency(profileData?.walletBalance || 0)}
                </p>
                <p className='text-sm text-amber-600'>Available Balance</p>
              </div>
              <div className='rounded-lg bg-indigo-50 p-4 text-center'>
                <p className='text-2xl font-bold text-indigo-700'>
                  {formatCurrency(profileData?.totalEarned || 0)}
                </p>
                <p className='text-sm text-indigo-600'>Total Earnings</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Saved Payment Methods */}
        <Card className='border-slate-200 lg:col-span-3'>
          <CardHeader className='flex flex-row items-center justify-between'>
            <div>
              <CardTitle className='flex items-center gap-2'>
                <Wallet className='h-5 w-5' />
                Saved Payment Methods
              </CardTitle>
              <CardDescription>Your withdrawal payment details</CardDescription>
            </div>
            <Dialog open={addPaymentOpen} onOpenChange={setAddPaymentOpen}>
              <DialogTrigger asChild>
                <Button size='sm'>
                  <IconPlus className='mr-1 h-4 w-4' />
                  Add New
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Payment Method</DialogTitle>
                  <DialogDescription>
                    Save your payment details for faster withdrawals
                  </DialogDescription>
                </DialogHeader>
                <div className='space-y-4 py-4'>
                  <div className='space-y-2'>
                    <Label>Payment Type</Label>
                    <Select
                      value={newPaymentType}
                      onValueChange={(v) =>
                        setNewPaymentType(v as PaymentMethodType)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PAYMENT_METHODS.map((m) => (
                          <SelectItem key={m.value} value={m.value}>
                            <span className='flex items-center gap-2'>
                              <span>{m.icon}</span>
                              <span>{m.label}</span>
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className='space-y-2'>
                    <Label>Account Number / ID</Label>
                    <Input
                      placeholder={
                        newPaymentType === 'BINANCE'
                          ? 'Binance Pay ID or Email'
                          : '01XXXXXXXXX'
                      }
                      value={newAccountNumber}
                      onChange={(e) => setNewAccountNumber(e.target.value)}
                    />
                  </div>
                  <div className='space-y-2'>
                    <Label>Account Name (Optional)</Label>
                    <Input
                      placeholder='Name on account'
                      value={newAccountName}
                      onChange={(e) => setNewAccountName(e.target.value)}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant='outline'
                    onClick={() => setAddPaymentOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleSavePaymentMethod} disabled={saving}>
                    {saving ? 'Saving...' : 'Save'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            {savedPaymentMethods.length === 0 ? (
              <div className='flex flex-col items-center justify-center py-8 text-center'>
                <IconCreditCard className='mb-2 h-10 w-10 text-slate-300' />
                <p className='text-sm text-slate-500'>
                  No saved payment methods
                </p>
                <p className='text-xs text-slate-400'>
                  Add your payment details for faster withdrawals
                </p>
              </div>
            ) : (
              <div className='grid gap-3 md:grid-cols-2 lg:grid-cols-3'>
                {savedPaymentMethods.map((pm) => {
                  const methodInfo = PAYMENT_METHODS.find(
                    (m) => m.value === pm.type
                  );
                  return (
                    <div
                      key={pm.id}
                      className='flex items-center justify-between rounded-lg border p-3'
                    >
                      <div className='flex items-center gap-3'>
                        <span className='text-2xl'>{methodInfo?.icon}</span>
                        <div>
                          <p className='font-medium'>{methodInfo?.label}</p>
                          <p className='text-sm text-slate-500'>
                            {pm.accountNumber}
                          </p>
                          {pm.accountName && (
                            <p className='text-xs text-slate-400'>
                              {pm.accountName}
                            </p>
                          )}
                        </div>
                      </div>
                      <Button
                        variant='ghost'
                        size='sm'
                        className='text-red-500 hover:bg-red-50 hover:text-red-600'
                        onClick={() => handleDeletePaymentMethod(pm.id)}
                      >
                        <IconTrash className='h-4 w-4' />
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
