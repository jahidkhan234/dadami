'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { Channel } from '@prisma/client';
import { ArrowLeft } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

interface DepositFormData {
  amount: string;
  method: Channel;
  reference: string;
  description: string;
}

interface DepositFormStepProps {
  onBack: () => void;
  onSubmit: (data: DepositFormData) => void;
  isProcessing: boolean;
}

const PAYMENT_METHODS = [
  {
    value: Channel.BKASH,
    label: 'bKash',
    color: 'bg-pink-500 text-pink-500',
    image: '/images/payment-methods/bKash.png'
  },
  {
    value: Channel.NAGAD,
    label: 'Nagad',
    color: 'bg-orange-300 text-orange-500',
    image: '/images/payment-methods/nagad.png'
  },
  {
    value: Channel.ROCKET,
    label: 'Rocket',
    color: 'bg-purple-300 text-purple-500',
    image: '/images/payment-methods/rocket.png'
  },
  {
    value: Channel.UPAY,
    label: 'Upay',
    color: 'bg-blue-500 text-blue-500',
    image: '/images/payment-methods/upay.png'
  },
  {
    value: Channel.MANUAL,
    label: 'Cash',
    color: 'bg-green-100 text-green-500',
    image: '/images/payment-methods/cash.png'
  },
  {
    value: Channel.SYSTEM,
    label: 'Other',
    color: 'bg-gray-100 text-green-500',
    image: '/images/payment-methods/other.png'
  }
] as const;

const INITIAL_DEPOSIT_DATA: DepositFormData = {
  amount: '',
  method: 'BKASH' as Channel,
  reference: '',
  description: 'Manual Deposit'
};

export default function DepositFormStep({
  onBack,
  onSubmit,
  isProcessing
}: DepositFormStepProps) {
  const [depositData, setDepositData] =
    useState<DepositFormData>(INITIAL_DEPOSIT_DATA);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(depositData);
  };

  if (isProcessing) {
    return (
      <div className='mt-28 flex h-screen flex-col items-center from-gray-50 to-gray-100'>
        {/* Company Logo */}
        <div className='mb-6 flex items-center space-x-2'>
          <img
            src='/Bet Heven logo final 3-03.png' // replace with your company logo path
            alt='Company Logo'
            className='h-12 w-12 animate-pulse'
          />
          <h1 className='text-2xl font-semibold text-gray-800'>BetHeven</h1>
        </div>

        {/* Spinning Loader */}
        <div className='relative flex items-center justify-center'>
          <div className='h-16 w-16 animate-spin rounded-full border-4 border-gray-200 border-t-blue-500'></div>
          <div className='absolute h-8 w-8 animate-ping rounded-full bg-blue-500 opacity-30'></div>
        </div>

        {/* Status Text */}
        <span className='mt-6 animate-pulse text-lg font-medium text-gray-700'>
          Processing your request...
        </span>

        {/* Optional subtle slogan or info */}
        <p className='mt-2 text-sm text-gray-500'>
          Please wait a moment. This won’t take long.
        </p>
      </div>
    );
  }

  return (
    <div className='h-screen bg-gray-50'>
      <div className='relative flex items-center gap-2'>
        <Button
          variant='ghost'
          size='sm'
          onClick={onBack}
          className='h-8 w-8 rounded-full border p-1'
        >
          <ArrowLeft className='h-4 w-4' />
        </Button>
        <h4 className='text-card-foreground text-base font-medium'>
          Deposit Details
        </h4>
      </div>

      <div className='mt-2'>
        <form id='deposit-form' onSubmit={handleSubmit} className='space-y-6'>
          {/* Amount */}
          <div className='space-y-2'>
            <Label htmlFor='amount' className='text-card-foreground'>
              Amount (BDT) <span className='text-red-500'>*</span>
            </Label>
            <Input
              id='amount'
              type='number'
              placeholder='0.00'
              value={depositData.amount}
              onChange={(e) =>
                setDepositData((prev) => ({
                  ...prev,
                  amount: e.target.value
                }))
              }
              min='0'
              required
              className='h-12 rounded-full text-center text-lg placeholder-black'
            />
          </div>

          {/* Payment Method */}
          <div className='space-y-2'>
            <Label htmlFor='method' className='text-card-foreground'>
              Payment Method *
            </Label>
            <div className='mt-2 flex flex-wrap gap-4'>
              {PAYMENT_METHODS.map((method) => (
                <label
                  key={method.value}
                  className='group flex cursor-pointer flex-col items-center'
                >
                  <input
                    type='radio'
                    name='payment-method'
                    value={method.value}
                    checked={depositData.method === method.value}
                    onChange={() =>
                      setDepositData((prev) => ({
                        ...prev,
                        method: method.value
                      }))
                    }
                    className='peer hidden appearance-none'
                  />
                  <span
                    className={`flex h-8 w-12 items-center justify-center p-2 transition ${
                      depositData.method === method.value
                        ? `${method.color} rounded-sm`
                        : 'text-muted-foreground border-border'
                    } select-none`}
                  >
                    {/* Only icon: just the first letter for demo; replace with icon if needed */}
                    <Image
                      src={method.image}
                      alt={method.label}
                      width={50}
                      height={40}
                      className='h-7 object-contain'
                    />
                  </span>
                  <span
                    className={cn(
                      'mt-1 text-xs',
                      depositData.method === method.value && method.color,
                      'bg-white'
                    )}
                  >
                    {method.label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Reference */}
          <div className='space-y-2'>
            <Label htmlFor='reference' className='text-card-foreground'>
              Trx Id <span className='text-red-500'>*</span>
            </Label>
            <Input
              id='reference'
              placeholder='trx id'
              value={depositData.reference}
              onChange={(e) =>
                setDepositData((prev) => ({
                  ...prev,
                  reference: e.target.value
                }))
              }
              required
              className=''
            />
            <p className='text-muted-foreground text-sm'>
              Enter the <span className='font-bold'>Trx Id</span> from your
              payment
            </p>
          </div>

          {/* Submit Button w with loading state */}
          <Button
            type='submit'
            disabled={isProcessing}
            className='h-12 w-full rounded-full bg-gradient-to-r from-green-600 to-emerald-600 text-base text-white shadow-xl transition-all duration-300 hover:from-green-500 hover:to-emerald-500 hover:shadow-2xl disabled:cursor-not-allowed disabled:from-gray-600 disabled:to-gray-700 disabled:opacity-50 disabled:hover:scale-100'
          >
            {isProcessing ? 'Processing...' : 'Process Deposit'}
          </Button>
        </form>
      </div>
    </div>
  );
}
