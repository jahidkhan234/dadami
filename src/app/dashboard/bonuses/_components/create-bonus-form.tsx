'use client';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { createBonusAction } from '@/lib/actions/bonus-admin.actions';
import { BonusSystemType, BonusTargetWallet } from '@prisma/client';
import * as React from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

type FormValues = {
  title: string;
  systemType: BonusSystemType;
  amount: number;
  percentage?: number | null;
  targetWallet: BonusTargetWallet;
  requiresTurnover: boolean;
  turnoverMultiplier?: number | null;
  expiresAt?: string;
};

export function CreateBonusForm() {
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const form = useForm<FormValues>({
    defaultValues: {
      title: '',
      systemType: BonusSystemType.GENERIC,
      amount: 0,
      percentage: undefined,
      targetWallet: BonusTargetWallet.BONUS,
      requiresTurnover: false,
      turnoverMultiplier: undefined,
      expiresAt: ''
    }
  });

  const targetWallet = form.watch('targetWallet');
  const requiresTurnover = form.watch('requiresTurnover');

  const onSubmit = async (values: FormValues) => {
    try {
      setIsSubmitting(true);

      const formData = new FormData();
      formData.set('title', values.title);
      formData.set('systemType', values.systemType);
      formData.set('amount', String(values.amount));
      if (values.percentage !== undefined && values.percentage !== null) {
        formData.set('percentage', String(values.percentage));
      }
      formData.set('targetWallet', values.targetWallet);
      formData.set(
        'requiresTurnover',
        values.requiresTurnover ? 'true' : 'false'
      );
      if (values.expiresAt) {
        formData.set('expiresAt', values.expiresAt);
      }
      if (
        values.targetWallet === BonusTargetWallet.MAIN &&
        values.requiresTurnover &&
        values.turnoverMultiplier !== undefined &&
        values.turnoverMultiplier !== null
      ) {
        formData.set('turnoverMultiplier', String(values.turnoverMultiplier));
      }

      const result = await createBonusAction(formData);
      if (!result?.success) {
        toast.error(result?.message ?? 'Failed to create bonus');
        return;
      }
      toast.success(result.message ?? 'Bonus created successfully');
      form.reset({
        title: '',
        systemType: BonusSystemType.GENERIC,
        amount: 0,
        percentage: undefined,
        targetWallet: BonusTargetWallet.BONUS,
        requiresTurnover: false,
        turnoverMultiplier: undefined,
        expiresAt: ''
      });
    } catch (error) {
      console.error(error);
      toast.error('Failed to create bonus');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className='space-y-4 px-4'
        noValidate
      >
        <FormField
          control={form.control}
          name='title'
          rules={{ required: 'Title is required' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  placeholder='Reload 20% bonus'
                  autoComplete='off'
                />
              </FormControl>
              <FormDescription>
                This is the title of the bonus. It will be displayed to the
                user.
                <br />
                Example: "Welcome Bonus 100% up to 1000"
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name='systemType'
          render={({ field }) => (
            <FormItem>
              <FormLabel>System Type</FormLabel>
              <FormControl>
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={BonusSystemType.GENERIC}>
                      General
                    </SelectItem>
                    <SelectItem value={BonusSystemType.FIRST_DEPOSIT}>
                      First Deposit
                    </SelectItem>
                    <SelectItem value={BonusSystemType.DAILY_LOSS}>
                      Daily Loss
                    </SelectItem>
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name='amount'
          rules={{
            required: 'Amount is required',
            min: { value: 0.01, message: 'Amount must be greater than 0' }
          }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Amount (BDT)</FormLabel>
              <FormControl>
                <Input
                  type='number'
                  step='0.01'
                  min='0'
                  placeholder='100'
                  {...field}
                  onChange={(e) =>
                    field.onChange(
                      e.target.value === ''
                        ? ''
                        : Number.parseFloat(e.target.value)
                    )
                  }
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name='percentage'
          rules={{
            min: { value: 0, message: 'Percentage must be at least 0' }
          }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Percentage (%) (optional)</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  type='number'
                  step='0.01'
                  min='0'
                  placeholder='e.g. 10 for 10%'
                  value={field.value ?? ''}
                  onChange={(e) =>
                    field.onChange(
                      e.target.value === ''
                        ? ''
                        : Number.parseFloat(e.target.value)
                    )
                  }
                />
              </FormControl>
              <FormDescription>
                If set, bonus will be this percentage of the base amount, capped
                by the BDT Amount above. Leave empty to use a fixed amount only.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name='targetWallet'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Target Wallet</FormLabel>
              <FormControl>
                <div className='grid grid-cols-2 gap-2'>
                  <Button
                    type='button'
                    variant={
                      field.value === BonusTargetWallet.MAIN
                        ? 'default'
                        : 'outline'
                    }
                    onClick={() => field.onChange(BonusTargetWallet.MAIN)}
                  >
                    Main Wallet
                  </Button>
                  <Button
                    type='button'
                    variant={
                      field.value === BonusTargetWallet.BONUS
                        ? 'default'
                        : 'outline'
                    }
                    onClick={() => {
                      field.onChange(BonusTargetWallet.BONUS);
                      form.setValue('requiresTurnover', false);
                      form.setValue('turnoverMultiplier', undefined);
                    }}
                  >
                    Bonus Wallet
                  </Button>
                </div>
              </FormControl>
              <p className='text-muted-foreground text-xs'>
                If you send to Bonus Wallet, no turnover is created now.
                Turnover can be applied later when the user transfers Bonus →
                Main.
              </p>
              <FormMessage />
            </FormItem>
          )}
        />

        {targetWallet === BonusTargetWallet.MAIN && (
          <div className='space-y-4 rounded-md border p-3'>
            <FormField
              control={form.control}
              name='requiresTurnover'
              render={({ field }) => (
                <FormItem className='flex items-center justify-between gap-4'>
                  <div>
                    <FormLabel>Requires Turnover</FormLabel>
                    <p className='text-muted-foreground text-xs'>
                      If enabled, turnover is created immediately when this
                      bonus hits the main wallet.
                    </p>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            {requiresTurnover && (
              <FormField
                control={form.control}
                name='turnoverMultiplier'
                rules={{
                  required: 'Turnover multiplier is required',
                  min: {
                    value: 0,
                    message: 'Multiplier must be at least 0'
                  }
                }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Turnover Multiplier</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type='number'
                        step='0.01'
                        min='0'
                        placeholder='10.00'
                        value={field.value ?? ''}
                        onChange={(e) =>
                          field.onChange(
                            e.target.value === ''
                              ? ''
                              : Number.parseFloat(e.target.value)
                          )
                        }
                      />
                    </FormControl>
                    <p className='text-muted-foreground text-xs'>
                      Example: 10.00 means 10x turnover (1000% of the bonus
                      amount).
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
          </div>
        )}

        <FormField
          control={form.control}
          name='expiresAt'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Expires At (optional)</FormLabel>
              <FormControl>
                <Input type='datetime-local' {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type='submit' disabled={isSubmitting} className='w-full'>
          {isSubmitting ? 'Creating...' : 'Create Bonus'}
        </Button>
      </form>
    </Form>
  );
}
