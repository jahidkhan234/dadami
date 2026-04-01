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
import { submitAffiliateWithdraw } from '../actions';

type PaymentMethod = 'BKASH' | 'NAGAD' | 'BINANCE' | 'ROCKET' | 'DIRECT';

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

export default function WithdrawPage({
  wallet,
  withdrawals,
  config
}: WithdrawClientProps) {
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('BKASH');
  const [accountDetails, setAccountDetails] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  const [formState, formAction] = useFormState(
    submitAffiliateWithdraw,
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
    <div className='flex flex-col gap-4 p-4'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-lg font-bold text-slate-900'>Withdraw</h1>
          <p className='text-xs text-slate-500'>Request commission payout</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button
              size='sm'
              className='gap-1.5 bg-emerald-600 text-xs hover:bg-emerald-700'
              disabled={!config.canWithdrawNow}
            >
              <ArrowUpRight className='h-3.5 w-3.5' />
              Withdraw
            </Button>
          </DialogTrigger>
          <DialogContent className='mx-4 max-w-sm'>
            <DialogHeader>
              <DialogTitle>Request Withdrawal</DialogTitle>
              <DialogDescription className='text-xs'>
                Available Balance: ${wallet.balance.toFixed(2)}
              </DialogDescription>
            </DialogHeader>
            <form action={formAction} className='flex flex-col gap-4 py-3'>
              <div className='flex flex-col gap-1.5'>
                <Label htmlFor='paymentMethod' className='text-xs'>
                  Payment Method
                </Label>
                <Select
                  value={paymentMethod}
                  onValueChange={(v) => setPaymentMethod(v as PaymentMethod)}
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
                <input
                  type='hidden'
                  name='paymentMethod'
                  value={paymentMethod}
                />
              </div>
              <div className='flex flex-col gap-1.5'>
                <Label htmlFor='amount' className='text-xs'>
                  Amount (USD)
                </Label>
                <Input
                  id='amount'
                  name='amount'
                  type='number'
                  step='0.01'
                  placeholder='0.00'
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
              <div className='flex flex-col gap-1.5'>
                <Label htmlFor='accountDetails' className='text-xs'>
                  {paymentMethod === 'BINANCE'
                    ? 'Binance Pay ID / Email'
                    : paymentMethod === 'DIRECT'
                      ? 'Bank / Account Details'
                      : `${selectedMethodInfo?.label} Number`}
                </Label>
                <Input
                  id='accountDetails'
                  name='accountDetails'
                  placeholder={selectedMethodInfo?.placeholder}
                  value={accountDetails}
                  onChange={(e) => setAccountDetails(e.target.value)}
                />
              </div>
              {formState.error && (
                <div className='flex items-center gap-2 rounded-md bg-red-50 p-2 text-xs text-red-700'>
                  <AlertCircle className='h-3.5 w-3.5' />
                  {formState.error}
                </div>
              )}
              <DialogFooter className='flex-row gap-2'>
                <Button
                  variant='outline'
                  type='button'
                  onClick={() => setDialogOpen(false)}
                  className='flex-1 text-xs'
                >
                  Cancel
                </Button>
                <Button
                  type='submit'
                  className='flex-1 bg-emerald-600 text-xs hover:bg-emerald-700'
                  disabled={!amount || !accountDetails || Number(amount) <= 0}
                >
                  Submit
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Wallet Summary Cards */}
      <div className='grid grid-cols-3 gap-3'>
        <Card>
          <CardContent className='p-3'>
            <Wallet className='mb-1 h-4 w-4 text-emerald-600' />
            <p className='text-sm font-bold text-emerald-600'>
              ${wallet.balance.toFixed(2)}
            </p>
            <p className='text-[10px] text-slate-500'>Available</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className='p-3'>
            <CheckCircle className='mb-1 h-4 w-4 text-blue-600' />
            <p className='text-sm font-bold text-blue-600'>
              ${totalWithdrawn.toFixed(0)}
            </p>
            <p className='text-[10px] text-slate-500'>Withdrawn</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className='p-3'>
            <Clock className='mb-1 h-4 w-4 text-amber-600' />
            <p className='text-sm font-bold text-amber-600'>
              ${pendingAmount.toFixed(2)}
            </p>
            <p className='text-[10px] text-slate-500'>Pending</p>
          </CardContent>
        </Card>
      </div>

      {/* Withdrawal Rules */}
      <Card className='border-blue-200 bg-blue-50/50'>
        <CardHeader className='pt-3 pb-2'>
          <CardTitle className='flex items-center gap-2 text-sm text-blue-900'>
            <Info className='h-4 w-4' />
            Withdrawal Rules
          </CardTitle>
        </CardHeader>
        <CardContent className='pb-3'>
          <div className='space-y-2 text-xs'>
            <div className='flex items-center gap-2'>
              <Calendar
                className={`h-3.5 w-3.5 ${config.canWithdrawToday ? 'text-emerald-600' : 'text-slate-400'}`}
              />
              <span
                className={
                  config.canWithdrawToday
                    ? 'text-emerald-700'
                    : 'text-slate-600'
                }
              >
                Withdrawals only on <strong>{withdrawDay}</strong>
                {config.canWithdrawToday && ' (Today!)'}
              </span>
              {config.canWithdrawToday && (
                <CheckCircle className='h-3 w-3 text-emerald-600' />
              )}
            </div>
            <div className='flex items-center gap-2'>
              <Users
                className={`h-3.5 w-3.5 ${meetsDepositsRequirement ? 'text-emerald-600' : 'text-slate-400'}`}
              />
              <span
                className={
                  meetsDepositsRequirement
                    ? 'text-emerald-700'
                    : 'text-slate-600'
                }
              >
                Minimum <strong>{config.minDepositsPerWeek}</strong> user
                deposits per week
                <span className='ml-1'>
                  ({config.depositsThisWeekCount}/{config.minDepositsPerWeek})
                </span>
              </span>
              {meetsDepositsRequirement && (
                <CheckCircle className='h-3 w-3 text-emerald-600' />
              )}
            </div>
            <div className='flex items-center gap-2'>
              <CreditCard className='h-3.5 w-3.5 text-slate-400' />
              <span className='text-slate-600'>
                Payment via <strong>bKash</strong>, <strong>Nagad</strong>, or{' '}
                <strong>Binance</strong>
              </span>
            </div>
            {config.hasWithdrawRequestThisWeek && (
              <div className='flex items-center gap-2 text-amber-700'>
                <AlertCircle className='h-3.5 w-3.5' />
                <span>You've already requested withdrawal this week</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Block Reason Alert */}
      {blockReason && (
        <div className='flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800'>
          <AlertCircle className='h-4 w-4 flex-shrink-0' />
          <span>{blockReason}</span>
        </div>
      )}

      {/* Withdrawal History */}
      <div>
        <h2 className='mb-3 text-sm font-semibold text-slate-900'>
          Withdrawal History
        </h2>
        {withdrawals.length === 0 ? (
          <Card>
            <CardContent className='flex flex-col items-center justify-center py-8 text-center'>
              <Wallet className='mb-2 h-8 w-8 text-slate-300' />
              <p className='text-sm text-slate-500'>
                No withdrawal requests yet
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className='flex flex-col gap-2'>
            {withdrawals.map((wr) => {
              const { cls, Icon } = getStatusStyle(wr.status);
              return (
                <Card key={wr.id}>
                  <CardContent className='flex items-center justify-between p-3'>
                    <div className='flex items-center gap-3'>
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-full ${
                          wr.status === 'COMPLETED'
                            ? 'bg-emerald-100'
                            : wr.status === 'PENDING'
                              ? 'bg-amber-100'
                              : 'bg-slate-100'
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 ${
                            wr.status === 'COMPLETED'
                              ? 'text-emerald-600'
                              : wr.status === 'PENDING'
                                ? 'text-amber-600'
                                : 'text-slate-600'
                          }`}
                        />
                      </div>
                      <div>
                        <p className='text-sm font-semibold text-slate-900'>
                          ${wr.amount.toFixed(2)}
                        </p>
                        <div className='flex items-center gap-2 text-[10px] text-slate-500'>
                          <span>
                            {format(parseISO(wr.requestedAt), 'MMM dd, yyyy')}
                          </span>
                          <span>•</span>
                          <span>{wr.paymentMethod}</span>
                        </div>
                        {wr.rejectionReason && (
                          <p className='mt-1 text-[10px] text-red-600'>
                            {wr.rejectionReason}
                          </p>
                        )}
                      </div>
                    </div>
                    <Badge className={`text-[10px] ${cls}`}>{wr.status}</Badge>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
