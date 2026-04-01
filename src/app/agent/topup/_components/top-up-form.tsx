'use client';

import { ImageUploader } from '@/components/image-uploader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { agentTopUpBalance } from '@/lib/actions/agent.actions';
import { getPaymentIDs } from '@/lib/actions/pay.id.actions';
import { copyToClipboard } from '@/lib/copy';
import { Currency } from '@prisma/client';
import {
  AlertCircle,
  Check,
  ChevronRight,
  Copy,
  QrCode,
  Wallet
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface PaymentID {
  id: string;
  name: string;
  description: string | null;
  network: string | null;
  walletAddress: string;
  qrCode: string | null;
  currency: Currency;
  benefits: string[];
  instructions: string[];
  isActive: boolean;
}

export default function TopUpForm() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);
  const [fetchingPaymentMethods, setFetchingPaymentMethods] = useState(true);
  const [paymentMethods, setPaymentMethods] = useState<PaymentID[]>([]);
  const [selectedPaymentId, setSelectedPaymentId] = useState<string>('');
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [formData, setFormData] = useState({
    amount: '',
    reference: '',
    evidenceUrl: ''
  });

  useEffect(() => {
    async function fetchPaymentMethods() {
      try {
        setFetchingPaymentMethods(true);
        const result = await getPaymentIDs();
        if (result.success && result.data) {
          // Only show active payment methods
          const activeMethods = result.data.filter(
            (pm: PaymentID) => pm.isActive
          );
          setPaymentMethods(activeMethods);
          if (activeMethods.length > 0) {
            setSelectedPaymentId(activeMethods[0].id);
          }
        }
      } catch (error) {
        console.error('Failed to fetch payment methods:', error);
        toast.error('Failed to load payment methods');
      } finally {
        setFetchingPaymentMethods(false);
      }
    }
    fetchPaymentMethods();
  }, []);

  const selectedPayment = paymentMethods.find(
    (pm) => pm.id === selectedPaymentId
  );

  const handleCopyAddress = async () => {
    if (selectedPayment?.walletAddress) {
      try {
        await copyToClipboard(selectedPayment.walletAddress);
        setCopiedAddress(true);
        toast.success('Wallet address copied!');
        setTimeout(() => setCopiedAddress(false), 2000);
      } catch (error) {
        toast.error('Failed to copy address');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!session?.user?.id) {
      toast.error('Session not found');
      return;
    }

    if (!selectedPaymentId || !formData.amount || !formData.reference) {
      toast.error('Please fill in all required fields');
      return;
    }

    const amount = Number.parseFloat(formData.amount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    setLoading(true);

    try {
      const result = await agentTopUpBalance(session.user.id, {
        method: 'BINANCE',
        amount,
        reference: formData.reference,
        evidenceUrl: formData.evidenceUrl || undefined,
        currency: selectedPayment?.currency || Currency.USDT,
        paymentId: selectedPaymentId
      } as any);

      if (result.success) {
        toast.success('Top-up request submitted successfully!');
        setFormData({
          amount: '',
          reference: '',
          evidenceUrl: ''
        });
      } else {
        toast.error(result.error || 'Failed to submit top-up request');
      }
    } catch (error) {
      toast.error('An error occurred while submitting the top-up request');
    } finally {
      setLoading(false);
    }
  };

  // Loading skeleton
  if (fetchingPaymentMethods) {
    return (
      <div className='space-y-2 pb-6'>
        {/* Payment Method Selection Skeleton */}
        <div className='rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900'>
          <Skeleton className='mb-3 h-4 w-32' />
          <Skeleton className='h-14 w-full' />
        </div>

        {/* Payment Details Card Skeleton */}
        <div className='rounded-2xl border border-gray-200 bg-gradient-to-br from-blue-50 to-indigo-50 p-4 shadow-sm dark:from-gray-800 dark:to-gray-900'>
          <div className='mb-4 flex items-center gap-2'>
            <Skeleton className='h-10 w-10 rounded-full' />
            <div className='flex-1 space-y-2'>
              <Skeleton className='h-5 w-32' />
              <Skeleton className='h-3 w-24' />
            </div>
          </div>
          <div className='mb-4 space-y-2'>
            <Skeleton className='h-3 w-24' />
            <Skeleton className='h-12 w-full rounded-lg' />
          </div>
          <div className='mb-4 flex justify-center'>
            <Skeleton className='h-40 w-40 rounded-xl' />
          </div>
          <div className='flex gap-2'>
            <Skeleton className='h-6 w-20 rounded-full' />
            <Skeleton className='h-6 w-16 rounded-full' />
          </div>
        </div>

        {/* Form Fields Skeleton */}
        <div className='rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900'>
          <Skeleton className='mb-2 h-4 w-24' />
          <Skeleton className='h-12 w-full' />
        </div>

        <div className='rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900'>
          <Skeleton className='mb-2 h-4 w-20' />
          <Skeleton className='h-12 w-full' />
        </div>

        {/* Submit Button Skeleton */}
        <Skeleton className='h-14 w-full rounded-xl' />
      </div>
    );
  }

  // Empty state (no payment methods available)
  if (paymentMethods.length === 0) {
    return (
      <div className='rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900'>
        <div className='flex flex-col items-center gap-4 text-center'>
          <AlertCircle className='h-12 w-12 text-gray-400' />
          <div>
            <h3 className='text-lg font-semibold text-gray-900 dark:text-white'>
              No Payment Method Available
            </h3>
            <p className='mt-1 text-sm text-gray-500'>
              Please contact admin to activate a payment method
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='space-y-2 pb-6'>
      {/* Payment Method Selection */}
      <div className='rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900'>
        <Label className='mb-3 block text-sm font-semibold text-gray-900 dark:text-white'>
          Select Payment Method
        </Label>
        <Select value={selectedPaymentId} onValueChange={setSelectedPaymentId}>
          <SelectTrigger className='h-14 w-full text-left'>
            <SelectValue className='h-14 text-left' />
          </SelectTrigger>
          <SelectContent>
            {paymentMethods.map((method) => (
              <SelectItem key={method.id} value={method.id}>
                <div className='flex items-center gap-3'>
                  <Wallet className='h-5 w-5 text-gray-600' />
                  <div className='flex flex-col'>
                    <span className='font-medium'>{method.name}</span>
                    {method.network && (
                      <span className='text-xs text-gray-500'>
                        {method.network}
                      </span>
                    )}
                  </div>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Payment Details Card */}
      {selectedPayment && (
        <div className='rounded-2xl border border-gray-200 bg-gradient-to-br from-blue-50 to-indigo-50 p-4 shadow-sm dark:from-gray-800 dark:to-gray-900'>
          <div className='mb-4 flex items-center gap-2'>
            <div className='flex aspect-square h-10 w-10 items-center justify-center rounded-full bg-blue-600'>
              <Wallet className='h-5 w-5 text-white' />
            </div>
            <div>
              <h3 className='font-semibold text-gray-900 dark:text-white'>
                {selectedPayment.name}
              </h3>
              {selectedPayment.description && (
                <p className='text-xs text-gray-600 dark:text-gray-400'>
                  {selectedPayment.description}
                </p>
              )}
            </div>
          </div>

          {/* Wallet Address */}
          <div className='mb-4 space-y-2'>
            <Label className='text-xs font-medium text-gray-700 dark:text-gray-300'>
              Wallet Address
            </Label>
            <div className='flex items-center gap-2 rounded-lg border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-gray-800'>
              <code className='flex-1 font-mono text-xs break-all text-gray-900 dark:text-gray-100'>
                {selectedPayment.walletAddress}
              </code>
              <Button
                type='button'
                variant='ghost'
                size='sm'
                onClick={handleCopyAddress}
                className='h-8 w-8 shrink-0 p-0'
              >
                {copiedAddress ? (
                  <Check className='h-4 w-4 text-green-600' />
                ) : (
                  <Copy className='h-4 w-4' />
                )}
              </Button>
            </div>
          </div>

          {/* QR Code */}
          {selectedPayment.qrCode && (
            <div className='mb-4 flex justify-center'>
              <div className='border-2 border-white bg-white p-3'>
                <Image
                  src={selectedPayment.qrCode}
                  alt={`${selectedPayment.name} QR Code`}
                  width={150}
                  height={150}
                  className='aspect-square rounded-none object-contain'
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              </div>
            </div>
          )}

          <div className='flex items-center gap-2'>
            {/* Network Badge */}
            {selectedPayment.network && (
              <div className='mb-4'>
                <div className='inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1.5 text-xs font-medium text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'>
                  <span>🌐</span>
                  {selectedPayment.network}
                </div>
              </div>
            )}

            {/* Currency */}
            <div className='mb-4'>
              <div className='inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-medium text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300'>
                <span>💎</span>
                {selectedPayment.currency}
              </div>
            </div>
          </div>

          {/* Benefits */}
          {selectedPayment.benefits.length > 0 && (
            <div className='mb-4'>
              <Label className='mb-2 block text-xs font-medium text-gray-700 dark:text-gray-300'>
                Benefits
              </Label>
              <div className='flex flex-wrap gap-1.5'>
                {selectedPayment.benefits.map((benefit, idx) => (
                  <span
                    key={idx}
                    className='inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-xs text-green-800 dark:bg-green-900/30 dark:text-green-300'
                  >
                    <Check className='h-3 w-3' />
                    {benefit}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Instructions */}
          {selectedPayment.instructions.length > 0 && (
            <div className='rounded-lg border border-blue-200 bg-white p-3 dark:border-blue-800 dark:bg-gray-800'>
              <Label className='mb-2 flex items-center gap-2 text-xs font-medium text-gray-700 dark:text-gray-300'>
                <QrCode className='h-4 w-4' />
                Payment Steps
              </Label>
              <ol className='space-y-1.5'>
                {selectedPayment.instructions.map((instruction, idx) => (
                  <li
                    key={idx}
                    className='flex items-start gap-2 text-xs text-gray-600 dark:text-gray-400'
                  >
                    <span className='mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-semibold text-white'>
                      {idx + 1}
                    </span>
                    <span>{instruction}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}

      {/* Top-up Form */}
      <form onSubmit={handleSubmit} className='space-y-2'>
        {/* Amount */}
        <div className='rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900'>
          <Label
            htmlFor='amount'
            className='mb-2 block text-sm font-semibold text-gray-900 dark:text-white'
          >
            Amount ({selectedPayment?.currency || 'USDT'}) *
          </Label>
          <Input
            id='amount'
            type='number'
            placeholder='0.00'
            value={formData.amount}
            onChange={(e) =>
              setFormData({ ...formData, amount: e.target.value })
            }
            min='0'
            step='0.01'
            required
            className='h-12 text-base'
          />
        </div>

        {/* Reference */}
        <div className='rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900'>
          <Label
            htmlFor='reference'
            className='mb-2 block text-sm font-semibold text-gray-900 dark:text-white'
          >
            TRX ID *
          </Label>
          <Input
            id='reference'
            placeholder='Enter transaction hash'
            value={formData.reference}
            onChange={(e) =>
              setFormData({ ...formData, reference: e.target.value })
            }
            required
            className='h-12 text-base'
          />
          <p className='mt-2 text-xs text-gray-500'>
            Enter the transaction hash from your crypto wallet
          </p>
        </div>

        {/* Evidence Upload */}
        <div className='rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900'>
          <Label className='mb-2 block text-sm font-semibold text-gray-900 dark:text-white'>
            Payment Proof (Optional)
          </Label>
          <ImageUploader
            title='Upload Payment Screenshot'
            maxSize={5}
            onUpload={(url) => setFormData({ ...formData, evidenceUrl: url })}
            className='max-w-full'
            reset={formData.evidenceUrl === ''}
          />
          <p className='mt-2 text-xs text-gray-500'>
            Upload a screenshot for faster verification
          </p>
        </div>

        {/* Security Notice */}
        <div className='rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-900/20'>
          <div className='flex items-start gap-3'>
            <AlertCircle className='mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400' />
            <div className='space-y-1.5'>
              <h4 className='text-sm font-semibold text-amber-900 dark:text-amber-200'>
                Security Notice
              </h4>
              <ul className='space-y-1 text-xs text-amber-800 dark:text-amber-300'>
                <li>• Double-check wallet address before payment</li>
                <li>• Verify network type matches</li>
                <li>• Save transaction reference safely</li>
                <li>• Contact support if you have issues</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <Button
          type='submit'
          className='h-14 w-full rounded-xl text-base font-semibold shadow-lg'
          disabled={loading || !selectedPaymentId}
        >
          {loading ? (
            <div className='flex items-center gap-2'>
              <div className='h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent'></div>
              <span>Submitting...</span>
            </div>
          ) : (
            <div className='flex items-center gap-2'>
              <Check className='h-5 w-5' />
              <span>Submit Top-up Request</span>
              <ChevronRight className='h-5 w-5' />
            </div>
          )}
        </Button>
      </form>
    </div>
  );
}
