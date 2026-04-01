'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { ArrowLeft } from 'lucide-react';

import type { Channel } from '@prisma/client';
import { PROVIDER_LABELS, PROVIDER_LOGOS, PROVIDER_THEMES } from './lib/types';

const PRESET_AMOUNTS = [200, 500, 1000, 2000, 10000, 20000];

// ZOD Validation
const amountSchema = z.object({
  amount: z
    .number({ required_error: 'Amount is required' })
    .min(200, 'Minimum amount is 200')
    .max(20000, 'Maximum amount is 20,000')
});

interface Props {
  provider: Channel;
  onSubmit: (amount: number) => void;
  isLoading: boolean;
  onBack: () => void;
}

export function AmountSelector({
  provider,
  onSubmit,
  isLoading,
  onBack
}: Props) {
  const theme = PROVIDER_THEMES[provider];

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isValid }
  } = useForm<z.infer<typeof amountSchema>>({
    resolver: zodResolver(amountSchema),
    mode: 'onChange',
    defaultValues: { amount: undefined }
  });

  const selectedAmount = watch('amount');

  const handlePreset = (amt: number) => {
    setValue('amount', amt, { shouldValidate: true });
  };

  const submitHandler = (data: z.infer<typeof amountSchema>) => {
    onSubmit(data.amount);
  };

  return (
    <div className='mx-auto max-w-md space-y-6'>
      {/* Header */}
      <div className='flex items-center justify-between gap-4'>
        <div className='flex items-center gap-2'>
          <Button variant='secondary' size='icon' onClick={onBack}>
            <ArrowLeft className='size-6' />
          </Button>
          <div className='flex flex-col items-start'>
            <h1 className={cn('text-xl font-bold', theme.color)}>
              Select Amount
            </h1>
            <p className='text-muted-foreground text-sm'>
              For {PROVIDER_LABELS[provider]}
            </p>
          </div>
        </div>

        <img
          src={PROVIDER_LOGOS[provider]}
          alt={provider}
          className='h-10 w-auto object-contain'
        />
      </div>

      {/* CARD */}
      <Card
        className='border-t-4'
        style={{
          borderTopColor: theme.bg.replace('bg-[', '').replace(']', '')
        }}
      >
        <CardHeader>
          <CardTitle>Deposit Amount</CardTitle>
        </CardHeader>

        <CardContent className='space-y-6'>
          {/* PRESETS */}
          <div className='grid grid-cols-3 gap-3'>
            {PRESET_AMOUNTS.map((amt) => (
              <Button
                key={amt}
                type='button'
                variant='outline'
                onClick={() => handlePreset(amt)}
                className={cn(
                  'h-12 font-semibold transition-colors',
                  selectedAmount === amt &&
                    cn('border-transparent text-white', theme.bg)
                )}
              >
                ৳ {amt.toLocaleString()}
              </Button>
            ))}
          </div>

          {/* CUSTOM AMOUNT */}
          <div className='space-y-2'>
            <Label>Custom Amount</Label>
            <div className='relative'>
              <span className='text-muted-foreground absolute top-1/2 left-3 -translate-y-1/2 font-bold'>
                ৳
              </span>
              <Input
                type='number'
                placeholder='Enter amount'
                className='h-12 pl-8 text-lg'
                {...register('amount', { valueAsNumber: true })}
              />
            </div>

            {errors.amount && (
              <p className='text-sm text-red-500'>{errors.amount.message}</p>
            )}
          </div>

          {/* SUBMIT BUTTON */}
          <Button
            size='lg'
            disabled={!isValid || isLoading}
            className={cn(
              'w-full text-lg font-bold text-white transition-all',
              theme.bg,
              isLoading && 'cursor-not-allowed opacity-60'
            )}
            onClick={handleSubmit(submitHandler)}
          >
            {isLoading ? 'Processing...' : 'Continue'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
