'use client';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { forgotPasswordFormSchema } from '@/zod-schema/forgot-password-form.schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { User } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const ForgotPasswordForm = () => {
  const t = useTranslations('BettingHomePage');
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const form = useForm<z.infer<typeof forgotPasswordFormSchema>>({
    mode: 'onChange',
    resolver: zodResolver(forgotPasswordFormSchema),
    defaultValues: {
      username: ''
    }
  });

  async function onSubmit(values: z.infer<typeof forgotPasswordFormSchema>) {
    setIsLoading(true);
    const { username } = values;

    try {
      const response = await fetch('/api/auth/check-username-exists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username })
      });

      const data = await response.json();
      console.log('Response from check-username-exists:', data);

      if (!response.ok) {
        throw new Error(
          data.error || t('auth.forgotPassword.form.errors.failedToSendOTP')
        );
      }

      router.push(`/auth/forgot-password/otp?username=${username}`);
    } catch (error: any) {
      form.setError('root', {
        type: 'manual',
        message: error.message
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className='z-40 mx-auto w-full max-w-md'>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
          {/* Username */}
          <div className='rounded-xl border border-green-500/20 bg-green-900/10 p-5 pb-7'>
            <div className='mb-4 flex items-center space-x-2'>
              <User className='size-4 text-green-400' />
              <h3 className='text-base font-semibold text-white'>
                {t('auth.forgotPassword.form.compareDetails')}
              </h3>
            </div>
            <div className='space-y-2'>
              <FormField
                control={form.control}
                name='username'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='font-medium text-green-300'>
                      {t('auth.forgotPassword.form.username')}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type='text'
                        placeholder={t(
                          'auth.forgotPassword.form.usernamePlaceholder'
                        )}
                        className='h-8 rounded-xs border-green-700/50 bg-[#0a1f0f] px-4 text-white placeholder:text-gray-50/50 focus:border-green-500'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className='text-red-400' />
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Submit Button */}
          <Button
            type='submit'
            className='mt-4 h-9 w-full bg-linear-to-r from-green-600 to-green-700 font-semibold text-white transition-all hover:from-green-700 hover:to-green-800 active:scale-[0.98] disabled:opacity-50'
            disabled={isLoading}
          >
            {isLoading ? (
              <div className='flex items-center space-x-2'>
                <div className='h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent'></div>
                <span>{t('auth.forgotPassword.form.submitting')}</span>
              </div>
            ) : (
              t('auth.forgotPassword.form.submit')
            )}
          </Button>

          {/* This field will be visible after sending verification code in email */}
          {/* <div className='space-y-1 pt-4 text-center'>
            <p className='text-white'>
              Check your email's inbox{' '}
              <Link
                href='#'
                className='font-semibold text-green-300/80 transition-colors duration-200 hover:text-green-300 hover:underline'
              >
                Here will be the email's inbox link
              </Link>
            </p>
          </div> */}
          <FormMessage className='text-red-400'>
            {form.formState.errors.root?.message}
          </FormMessage>
        </form>
      </Form>
    </div>
  );
};

export default ForgotPasswordForm;
