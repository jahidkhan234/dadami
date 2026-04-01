'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { IconLoader2, IconWallet } from '@tabler/icons-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  ResponsiveModal,
  ResponsiveModalContent,
  ResponsiveModalDescription,
  ResponsiveModalFooter,
  ResponsiveModalHeader,
  ResponsiveModalTitle
} from '@/components/ui/responsive-modal';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';

import {
  createPayoutAccount,
  type DeviceWithAccounts
} from '@/lib/actions/payout.actions';
import { Channel, MobileBankingType } from '@prisma/client';

interface AddPayoutAccountModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  devices: DeviceWithAccounts[];
}

const formSchema = z.object({
  provider: z.nativeEnum(Channel),
  mobileBankingType: z.nativeEnum(MobileBankingType),
  accountLabel: z.string().optional(),
  accountNumber: z.string().min(1, 'Account number is required'),
  accountName: z.string().min(1, 'Account name is required'),
  deviceId: z.string().min(1, 'Please select a device')
});

type FormValues = z.infer<typeof formSchema>;

const providerOptions: {
  value: Channel;
  label: string;
  types: MobileBankingType[];
}[] = [
  {
    value: Channel.BKASH,
    label: 'bKash',
    types: [
      MobileBankingType.PERSONAL,
      MobileBankingType.AGENT,
      MobileBankingType.MERCHANT
    ]
  },
  {
    value: Channel.NAGAD,
    label: 'Nagad',
    types: [
      MobileBankingType.PERSONAL,
      MobileBankingType.AGENT,
      MobileBankingType.MERCHANT
    ]
  },
  {
    value: Channel.ROCKET,
    label: 'Rocket',
    types: [MobileBankingType.PERSONAL, MobileBankingType.AGENT]
  },
  {
    value: Channel.UPAY,
    label: 'Upay',
    types: [MobileBankingType.PERSONAL, MobileBankingType.AGENT]
  }
];

export function AddPayoutAccountModal({
  isOpen,
  onOpenChange,
  onSuccess,
  devices
}: AddPayoutAccountModalProps) {
  const {
    handleSubmit,
    register,
    setValue,
    watch,
    formState: { errors, isSubmitting },
    reset
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      provider: Channel.BKASH,
      mobileBankingType: MobileBankingType.PERSONAL,
      accountLabel: '',
      accountNumber: '',
      accountName: '',
      deviceId: ''
    }
  });

  const provider = watch('provider');
  const selectedProvider =
    providerOptions.find((p) => p.value === provider) || providerOptions[0];

  const onSubmit = async (values: FormValues) => {
    try {
      if (!devices.length) {
        toast.error('Add a device first before adding a payout number');
        return;
      }

      const payload = {
        ...values,
        requiresDevice: true // we always link to a device in this flow
      };

      const res = await createPayoutAccount(payload);

      if (res.success) {
        toast.success('Payout account added successfully');
        reset();
        onOpenChange(false);
        onSuccess();
      } else {
        toast.error(res.error ?? 'Failed to add payout account');
      }
    } catch (err) {
      toast.error('An unexpected error occurred');
    }
  };

  return (
    <ResponsiveModal open={isOpen} onOpenChange={onOpenChange}>
      <ResponsiveModalContent
        side='bottom'
        className='max-h-[90vh] border-slate-200 bg-white px-3 pt-3 pb-4 shadow-xl dark:border-slate-800 dark:bg-slate-900'
      >
        <ResponsiveModalHeader className='pb-2'>
          <div className='flex items-center gap-3'>
            <div className='flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-900/30'>
              <IconWallet className='h-5 w-5 text-emerald-600 dark:text-emerald-300' />
            </div>
            <div>
              <ResponsiveModalTitle className='text-base'>
                Add payout number
              </ResponsiveModalTitle>
              <ResponsiveModalDescription className='text-xs'>
                Link a mobile banking number to receive payouts.
              </ResponsiveModalDescription>
            </div>
          </div>
        </ResponsiveModalHeader>

        <form onSubmit={handleSubmit(onSubmit)} className='space-y-4 text-sm'>
          {/* Provider */}
          <div className='space-y-1.5'>
            <Label>Provider</Label>
            <Select
              value={watch('provider')}
              onValueChange={(val) => {
                const providerValue = val as Channel;
                setValue('provider', providerValue);
                const allowedTypes = providerOptions.find(
                  (p) => p.value === providerValue
                )?.types || [MobileBankingType.PERSONAL];
                setValue('mobileBankingType', allowedTypes[0]);
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {providerOptions.map((p) => (
                  <SelectItem key={p.value} value={p.value}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Label (optional) */}
          <div className='space-y-1.5'>
            <Label>Display label (optional)</Label>
            <Input
              placeholder='e.g. bKash Personal 1'
              {...register('accountLabel')}
            />
          </div>

          {/* Account number */}
          <div className='space-y-1.5'>
            <Label>
              Account number <span className='text-red-500'>*</span>
            </Label>
            <Input
              placeholder='017XXXXXXXX'
              inputMode='numeric'
              {...register('accountNumber')}
            />
            {errors.accountNumber && (
              <p className='text-xs text-red-500'>
                {errors.accountNumber.message}
              </p>
            )}
          </div>

          {/* Account name */}
          <div className='space-y-1.5'>
            <Label>
              Account name <span className='text-red-500'>*</span>
            </Label>
            <Input
              placeholder='e.g. Faisal Rahman'
              {...register('accountName')}
            />
            {errors.accountName && (
              <p className='text-xs text-red-500'>
                {errors.accountName.message}
              </p>
            )}
          </div>

          {/* Banking type */}
          <div className='space-y-1.5'>
            <Label>Account type</Label>
            <Select
              value={watch('mobileBankingType')}
              onValueChange={(val) =>
                setValue('mobileBankingType', val as MobileBankingType)
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {selectedProvider.types.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type.charAt(0) + type.slice(1).toLowerCase()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Device selection - always visible */}
          <div className='space-y-1.5'>
            <Label>
              Link to device <span className='text-red-500'>*</span>
            </Label>
            {devices.length ? (
              <>
                <Select
                  value={watch('deviceId')}
                  onValueChange={(val) => setValue('deviceId', val)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder='Select device' />
                  </SelectTrigger>
                  <SelectContent>
                    {devices.map((d) => (
                      <SelectItem key={d.id} value={d.id}>
                        {d.name || d.deviceName || 'Unnamed device'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.deviceId && (
                  <p className='text-xs text-red-500'>
                    {errors.deviceId.message}
                  </p>
                )}
              </>
            ) : (
              <p className='text-xs text-amber-600'>
                No devices found. Please add a device first.
              </p>
            )}
          </div>

          <ResponsiveModalFooter>
            <div className='flex w-full flex-col gap-2'>
              <Button
                type='submit'
                disabled={isSubmitting}
                className='w-full'
                variant='secondary'
              >
                {isSubmitting ? (
                  <>
                    <IconLoader2 className='mr-2 h-4 w-4 animate-spin' />
                    Saving…
                  </>
                ) : (
                  'Add payout number'
                )}
              </Button>

              <Button
                type='button'
                disabled={isSubmitting}
                variant='destructive'
                size='sm'
                className='w-full'
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
            </div>
          </ResponsiveModalFooter>
        </form>
      </ResponsiveModalContent>
    </ResponsiveModal>
  );
}
