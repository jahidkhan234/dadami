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
import { PasswordInput } from '@/components/ui/password-input';
import { updateUserPassword } from '@/lib/actions/auth.action';
import { resetPasswordSchema } from '@/zod-schema/reset-password';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

export default function ResetPasswordForm() {
  const t = useTranslations('BettingHomePage');
  const searchParams = useSearchParams();
  const username = searchParams.get('username');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const form = useForm<z.infer<typeof resetPasswordSchema>>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: ''
    },
    mode: 'onTouched'
  });

  const password = form.watch('password');
  const confirmPassword = form.watch('confirmPassword');

  useEffect(() => {
    if (confirmPassword && password !== confirmPassword) {
      form.setError('confirmPassword', {
        type: 'manual',
        message: t('auth.resetPassword.form.errors.passwordsDoNotMatch')
      });
    } else {
      form.clearErrors('confirmPassword');
    }
  }, [password, confirmPassword, form, t]);

  const passwordMatchMessage = useMemo(() => {
    if (password && confirmPassword && password === confirmPassword) {
      return (
        <p className='text-sm text-green-400'>
          {' '}
          {t('auth.resetPassword.form.passwordsMatched')}
        </p>
      );
    }
    return null;
  }, [password, confirmPassword, t]);

  const onSubmit = async (values: z.infer<typeof resetPasswordSchema>) => {
    if (!username) {
      form.setError('root', {
        type: 'manual',
        message: t('auth.resetPassword.form.errors.invalidResetLink')
      });
      return;
    }

    setIsLoading(true);
    try {
      // OTP-only flow: backend checks recent OTP verification
      const response = await updateUserPassword(username, values.password);
      if (!response) {
        form.setError('root', {
          type: 'manual',
          message: t('auth.resetPassword.form.errors.failedToReset')
        });
        setIsLoading(false);
        return;
      }
      router.push('/auth/login');
    } catch (error: any) {
      form.setError('root', {
        type: 'manual',
        message:
          error.message || t('auth.resetPassword.form.errors.errorResetting')
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className='mx-auto w-full max-w-md'>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
          <FormField
            control={form.control}
            name='password'
            render={({ field }) => (
              <FormItem>
                <FormLabel className='font-medium text-green-300'>
                  {t('auth.resetPassword.form.newPassword')}
                </FormLabel>
                <FormControl>
                  <PasswordInput
                    placeholder={t(
                      'auth.resetPassword.form.newPasswordPlaceholder'
                    )}
                    className='h-8 rounded-xs border-green-700/50 bg-[#0a1f0f] px-4 text-white placeholder:text-gray-50/50 focus:border-green-500'
                    {...field}
                  />
                </FormControl>
                <FormMessage className='block text-red-400' />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name='confirmPassword'
            render={({ field }) => (
              <FormItem>
                <FormLabel className='font-medium text-green-300'>
                  {t('auth.resetPassword.form.confirmPassword')}
                </FormLabel>
                <FormControl>
                  <PasswordInput
                    placeholder={t(
                      'auth.resetPassword.form.confirmPasswordPlaceholder'
                    )}
                    className='h-8 rounded-xs border-green-700/50 bg-[#0a1f0f] px-4 text-white placeholder:text-gray-50/50 focus:border-green-500'
                    {...field}
                  />
                </FormControl>
                <FormMessage className='block text-red-400' />
              </FormItem>
            )}
          />

          {passwordMatchMessage}

          {/* Root error message */}
          {form.formState.errors.root && (
            <div className='rounded-lg bg-red-900/30 p-3 text-center'>
              <p className='text-sm text-red-300'>
                {form.formState.errors.root.message}
              </p>
            </div>
          )}

          <Button
            type='submit'
            className='mt-4 h-9 w-full bg-linear-to-r from-green-600 to-green-700 font-semibold text-white transition-all hover:from-green-700 hover:to-green-800 active:scale-[0.98] disabled:opacity-50'
            disabled={isLoading}
          >
            {isLoading ? (
              <div className='flex items-center space-x-2'>
                <div className='h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent'></div>
                <span>{t('auth.resetPassword.form.resetting')}</span>
              </div>
            ) : (
              t('auth.resetPassword.form.resetPassword')
            )}
          </Button>
        </form>
      </Form>
    </div>
  );
}
