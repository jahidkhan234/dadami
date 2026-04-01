'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { IconDeviceMobile, IconLoader2 } from '@tabler/icons-react';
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

import { createDevice } from '@/lib/actions/payout.actions';

const schema = z.object({
  name: z.string().min(1, 'Device nickname is required'),
  email: z.string().email('Valid email is required')
});

type FormValues = z.infer<typeof schema>;

interface AddDeviceModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function AddDeviceModal({
  isOpen,
  onOpenChange,
  onSuccess
}: AddDeviceModalProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      email: ''
    }
  });

  const onSubmit = async (values: FormValues) => {
    try {
      const res = await createDevice(values);

      if (res.success) {
        toast.success('Device added successfully');
        reset();
        onOpenChange(false);
        onSuccess();
      } else {
        toast.error(res.error || 'Failed to add device');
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
            <div className='flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-900/30'>
              <IconDeviceMobile className='h-5 w-5 text-indigo-600 dark:text-indigo-300' />
            </div>
            <div>
              <ResponsiveModalTitle className='text-base'>
                Add new device
              </ResponsiveModalTitle>
              <ResponsiveModalDescription className='text-xs'>
                This device will receive SMS for payment confirmation.
              </ResponsiveModalDescription>
            </div>
          </div>
        </ResponsiveModalHeader>

        <form onSubmit={handleSubmit(onSubmit)} className='space-y-4'>
          <div className='space-y-2'>
            <Label htmlFor='deviceName'>
              Device nickname <span className='text-red-500'>*</span>
            </Label>
            <Input
              id='deviceName'
              placeholder='e.g. Dhaka bKash phone'
              disabled={isSubmitting}
              {...register('name')}
            />
            {errors.name && (
              <p className='text-xs text-red-500'>{errors.name.message}</p>
            )}
          </div>

          <div className='space-y-2'>
            <Label htmlFor='deviceEmail'>
              Device email <span className='text-red-500'>*</span>
            </Label>
            <Input
              id='deviceEmail'
              type='email'
              placeholder='Email used in SMS reader app'
              disabled={isSubmitting}
              {...register('email')}
            />
            {errors.email && (
              <p className='text-xs text-red-500'>{errors.email.message}</p>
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
                    Adding…
                  </>
                ) : (
                  'Add device'
                )}
              </Button>
              <Button
                type='button'
                variant='destructive'
                size='sm'
                className='w-full'
                disabled={isSubmitting}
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
