'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { format, parseISO } from 'date-fns';
import {
  AlertCircle,
  ArrowUpRight,
  Calendar,
  CheckCircle,
  Clock,
  CreditCard,
  Info,
  Users,
  Wallet,
  XCircle
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useFormState } from 'react-dom';
import { submitPartnerWithdraw } from '../actions';

type PaymentMethod = 'BKASH' | 'NAGAD' | 'BINANCE' | 'ROCKET' | 'DIRECT';

interface SavedPaymentMethod {
  id: string;
  type: PaymentMethod;
  accountNumber: string;
  accountName: string | null;
  isDefault: boolean;
}

type WithdrawClientProps = {
  wallet: {
    balance: number;
    totalEarned: number;
    totalWithdrawn: number;
    status: string;
  };
  withdrawals: Array<{
    id: string;
    amount: number;
    paymentMethod: string;
    accountDetails: string;
    accountName: string | null;
    status: string;
    requestedAt: string;
    processedAt: string | null;
    notes: string | null;
    rejectionReason: string | null;
  }>;
  config: {
    canWithdrawToday: boolean;
    canWithdrawNow: boolean;
    minWithdrawAmount: number;
    minDepositsPerWeek: number;
    depositsThisWeekCount: number;
    withdrawWeekday: number;
    hasWithdrawRequestThisWeek: boolean;
  };
  userName: string;
  savedPaymentMethods: SavedPaymentMethod[];
};

const PAYMENT_METHODS: {
  value: PaymentMethod;
  label: string;
  placeholder: string;
  icon: string;
}[] = [
  { value: 'BKASH', label: 'bKash', placeholder: '01XXXXXXXXX', icon: '🟥' },
  { value: 'NAGAD', label: 'Nagad', placeholder: '01XXXXXXXXX', icon: '🟧' },
  { value: 'ROCKET', label: 'Rocket', placeholder: '01XXXXXXXXX', icon: '🟣' },
  {
    value: 'BINANCE',
    label: 'Binance',
    placeholder: 'Binance Pay ID / Email',
    icon: '🟨'
  },
  {
    value: 'DIRECT',
    label: 'Direct',
    placeholder: 'Account / Bank details',
    icon: '🏦'
  }
];

const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday'
];

function getStatusStyle(status: string) {
  switch (status) {
    case 'COMPLETED':
      return {
        cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        Icon: CheckCircle
      };
    case 'PENDING':
      return {
        cls: 'bg-amber-50 text-amber-700 border-amber-200',
        Icon: Clock
      };
    case 'PROCESSING':
      return { cls: 'bg-blue-50 text-blue-700 border-blue-200', Icon: Clock };
    case 'CANCELLED':
    case 'FAILED':
      return { cls: 'bg-red-50 text-red-700 border-red-200', Icon: XCircle };
    default:
      return {
        cls: 'bg-slate-50 text-slate-700 border-slate-200',
        Icon: Clock
      };
  }
}

const initialFormState = {
  success: false,
  error: undefined as string | undefined
};

export default function PartnerWithdrawClient({
  wallet,
  withdrawals,
  config,
  userName,
  savedPaymentMethods
}: WithdrawClientProps) {
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('BKASH');
  const [accountDetails, setAccountDetails] = useState('');
  const [selectedSavedMethod, setSelectedSavedMethod] = useState<string>('');
  const [dialogOpen, setDialogOpen] = useState(false);

  const [formState, formAction] = useFormState(
    submitPartnerWithdraw,
    initialFormState
  );

  useEffect(() => {
    if (formState.success) {
      setDialogOpen(false);
      setAmount('');
      setAccountDetails('');
    }
  }, [formState.success]);

  const totalWithdrawn = withdrawals
    .filter((w) => w.status === 'COMPLETED')
    .reduce((sum, w) => sum + w.amount, 0);

  const pendingAmount = withdrawals
    .filter((w) => w.status === 'PENDING' || w.status === 'PROCESSING')
    .reduce((sum, w) => sum + w.amount, 0);

  const selectedMethodInfo = PAYMENT_METHODS.find(
    (m) => m.value === paymentMethod
  );
  const withdrawDay = DAY_NAMES[config.withdrawWeekday];
  const meetsDepositsRequirement =
    config.depositsThisWeekCount >= config.minDepositsPerWeek;

  // Determine why user can't withdraw
  const getWithdrawBlockReason = () => {
    if (!config.canWithdrawToday)
      return `Withdrawals only available on ${withdrawDay}`;
    if (config.hasWithdrawRequestThisWeek)
      return 'Already requested withdrawal this week';
    if (wallet.balance <= 0) return 'No balance available';
    if (!meetsDepositsRequirement)
      return `Need ${config.minDepositsPerWeek} user deposits this week (have ${config.depositsThisWeekCount})`;
    if (
      config.minWithdrawAmount > 0 &&
      wallet.balance < config.minWithdrawAmount
    ) {
      return `Minimum withdrawal amount is $${config.minWithdrawAmount}`;
    }
    return null;
  };

  const blockReason = getWithdrawBlockReason();

  return (
    <div className='space-y-4 sm:space-y-6'>
      {/* Header */}
      <div className='flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <h1 className='text-xl font-bold text-slate-900 sm:text-2xl'>
            Withdraw
          </h1>
          <p className='text-xs text-slate-500 sm:text-sm'>
            Request withdrawal of your earnings
          </p>
        </div>
      </div>

      {/* Wallet Summary Cards */}
      <div className='grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4'>
        <Card className='border-emerald-100 bg-gradient-to-br from-emerald-50 to-teal-50'>
          <CardContent className='p-3 sm:p-4'>
            <div className='flex items-center gap-2'>
              <Wallet className='h-4 w-4 text-emerald-600 sm:h-5 sm:w-5' />
              <span className='text-xs text-emerald-700'>Available</span>
            </div>
            <p className='mt-1 text-lg font-bold text-emerald-800 sm:mt-2 sm:text-2xl'>
              {'৳'}
              {wallet.balance.toFixed(2)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className='p-3 sm:p-4'>
            <div className='flex items-center gap-2'>
              <ArrowUpRight className='h-4 w-4 text-indigo-600 sm:h-5 sm:w-5' />
              <span className='text-xs text-slate-600'>Total Earned</span>
            </div>
            <p className='mt-1 text-lg font-bold text-slate-900 sm:mt-2 sm:text-2xl'>
              {'৳'}
              {wallet.totalEarned.toFixed(2)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className='p-3 sm:p-4'>
            <div className='flex items-center gap-2'>
              <CreditCard className='h-4 w-4 text-blue-600 sm:h-5 sm:w-5' />
              <span className='text-xs text-slate-600'>Withdrawn</span>
            </div>
            <p className='mt-1 text-lg font-bold text-slate-900 sm:mt-2 sm:text-2xl'>
              {'৳'}
              {totalWithdrawn.toFixed(2)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className='p-3 sm:p-4'>
            <div className='flex items-center gap-2'>
              <Clock className='h-4 w-4 text-amber-600 sm:h-5 sm:w-5' />
              <span className='text-xs text-slate-600'>Pending</span>
            </div>
            <p className='mt-1 text-lg font-bold text-slate-900 sm:mt-2 sm:text-2xl'>
              {'৳'}
              {pendingAmount.toFixed(2)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Withdrawal Rules Card */}
      <Card className='border-indigo-100 bg-gradient-to-r from-indigo-50 to-purple-50'>
        <CardHeader className='pb-2'>
          <CardTitle className='flex items-center gap-2 text-sm text-indigo-700'>
            <Info className='h-4 w-4' />
            Withdrawal Rules
          </CardTitle>
        </CardHeader>
        <CardContent className='space-y-2'>
          <div className='grid grid-cols-1 gap-2 text-xs sm:grid-cols-2 sm:text-sm'>
            <div className='flex items-center gap-2'>
              <Calendar className='h-3.5 w-3.5 text-indigo-500' />
              <span>
                Withdraw Day: <strong>{withdrawDay}</strong>
              </span>
              {config.canWithdrawToday ? (
                <Badge
                  variant='outline'
                  className='ml-auto border-emerald-300 bg-emerald-50 text-emerald-700'
                >
                  Today!
                </Badge>
              ) : (
                <Badge variant='outline' className='ml-auto'>
                  Not Today
                </Badge>
              )}
            </div>
            <div className='flex items-center gap-2'>
              <Users className='h-3.5 w-3.5 text-indigo-500' />
              <span>
                Required Deposits: <strong>{config.minDepositsPerWeek}</strong>
              </span>
              <Badge
                variant='outline'
                className={`ml-auto ${meetsDepositsRequirement ? 'border-emerald-300 bg-emerald-50 text-emerald-700' : 'border-amber-300 bg-amber-50 text-amber-700'}`}
              >
                {config.depositsThisWeekCount}/{config.minDepositsPerWeek}
              </Badge>
            </div>
          </div>
          <p className='text-xs text-slate-500'>
            প্রতি সপ্তাহে {withdrawDay} তে withdraw করতে পারবেন। সপ্তাহে কমপক্ষে{' '}
            {config.minDepositsPerWeek} জন user deposit করলে withdraw eligible
            হবেন।
          </p>
        </CardContent>
      </Card>

      {/* Withdraw Button */}
      <Card>
        <CardContent className='p-4'>
          {blockReason ? (
            <div className='flex flex-col items-center gap-3 py-4 text-center'>
              <AlertCircle className='h-10 w-10 text-amber-500' />
              <div>
                <p className='font-medium text-slate-700'>{blockReason}</p>
                <p className='mt-1 text-xs text-slate-500'>
                  {!config.canWithdrawToday
                    ? `Please come back on ${withdrawDay} to withdraw your earnings.`
                    : !meetsDepositsRequirement
                      ? `You need ${config.minDepositsPerWeek - config.depositsThisWeekCount} more user deposits this week.`
                      : 'Please check the requirements above.'}
                </p>
              </div>
            </div>
          ) : (
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className='w-full' size='lg'>
                  <CreditCard className='mr-2 h-5 w-5' />
                  Request Withdrawal
                </Button>
              </DialogTrigger>
              <DialogContent className='sm:max-w-md'>
                <DialogHeader>
                  <DialogTitle>Withdraw Funds</DialogTitle>
                  <DialogDescription>
                    Available:{' '}
                    <span className='font-semibold text-emerald-600'>
                      {'৳'}
                      {wallet.balance.toFixed(2)}
                    </span>
                  </DialogDescription>
                </DialogHeader>
                <form action={formAction} className='space-y-4'>
                  <div className='space-y-2'>
                    <Label>Amount ($)</Label>
                    <Input
                      type='number'
                      name='amount'
                      placeholder='Enter amount'
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      min={config.minWithdrawAmount}
                      max={wallet.balance}
                      step='0.01'
                      required
                    />
                    <p className='text-xs text-slate-500'>
                      Min: ${config.minWithdrawAmount} | Max: $
                      {wallet.balance.toFixed(2)}
                    </p>
                  </div>

                  <div className='space-y-2'>
                    <Label>Payment Method</Label>
                    <input
                      type='hidden'
                      name='paymentMethod'
                      value={paymentMethod}
                    />
                    <Select
                      value={paymentMethod}
                      onValueChange={(v) => {
                        setPaymentMethod(v as PaymentMethod);
                        setSelectedSavedMethod('');
                        setAccountDetails('');
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PAYMENT_METHODS.map((method) => (
                          <SelectItem key={method.value} value={method.value}>
                            <span className='flex items-center gap-2'>
                              <span>{method.icon}</span>
                              <span>{method.label}</span>
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Saved Payment Methods */}
                  {savedPaymentMethods.filter((m) => m.type === paymentMethod)
                    .length > 0 && (
                    <div className='space-y-2'>
                      <Label>Use Saved Account</Label>
                      <Select
                        value={selectedSavedMethod}
                        onValueChange={(v) => {
                          setSelectedSavedMethod(v);
                          const saved = savedPaymentMethods.find(
                            (m) => m.id === v
                          );
                          if (saved) {
                            setAccountDetails(saved.accountNumber);
                          }
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder='Select saved account or enter new' />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value='new'>Enter New Account</SelectItem>
                          {savedPaymentMethods
                            .filter((m) => m.type === paymentMethod)
                            .map((saved) => (
                              <SelectItem key={saved.id} value={saved.id}>
                                {saved.accountNumber}{' '}
                                {saved.accountName
                                  ? `(${saved.accountName})`
                                  : ''}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div className='space-y-2'>
                    <Label>
                      {paymentMethod === 'BINANCE'
                        ? 'Binance Pay ID / Email'
                        : paymentMethod === 'DIRECT'
                          ? 'Bank / Account Details'
                          : 'Mobile Number'}
                    </Label>
                    <Input
                      type='text'
                      name='accountDetails'
                      placeholder={
                        selectedMethodInfo?.placeholder ||
                        'Enter account details'
                      }
                      value={accountDetails}
                      onChange={(e) => setAccountDetails(e.target.value)}
                      required
                    />
                  </div>

                  <input type='hidden' name='accountName' value={userName} />

                  {formState.error && (
                    <div className='rounded-md bg-red-50 p-3 text-sm text-red-600'>
                      {formState.error}
                    </div>
                  )}

                  <DialogFooter className='gap-2 sm:gap-0'>
                    <Button
                      type='button'
                      variant='outline'
                      onClick={() => setDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button type='submit'>Submit Request</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </CardContent>
      </Card>

      {/* Withdrawal History */}
      <Card>
        <CardHeader>
          <CardTitle className='text-base'>Withdrawal History</CardTitle>
        </CardHeader>
        <CardContent>
          {withdrawals.length === 0 ? (
            <div className='py-8 text-center text-slate-500'>
              <CreditCard className='mx-auto h-10 w-10 text-slate-300' />
              <p className='mt-2 text-sm'>No withdrawal requests yet</p>
            </div>
          ) : (
            <div className='space-y-3'>
              {withdrawals.map((w) => {
                const { cls, Icon } = getStatusStyle(w.status);
                return (
                  <div
                    key={w.id}
                    className='flex items-center justify-between rounded-lg border p-3'
                  >
                    <div className='flex items-center gap-3'>
                      <div className={`rounded-full p-1.5 ${cls}`}>
                        <Icon className='h-4 w-4' />
                      </div>
                      <div>
                        <p className='font-medium'>
                          {'৳'}
                          {w.amount.toFixed(2)}
                        </p>
                        <p className='text-xs text-slate-500'>
                          {w.paymentMethod} • {w.accountDetails}
                        </p>
                      </div>
                    </div>
                    <div className='text-right'>
                      <Badge variant='outline' className={cls}>
                        {w.status}
                      </Badge>
                      <p className='mt-1 text-xs text-slate-500'>
                        {format(parseISO(w.requestedAt), 'dd MMM yyyy')}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
