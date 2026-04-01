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
import { PasswordInput } from '@/components/ui/password-input';
import { loginFormSchema } from '@/zod-schema/login-form.schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { normalizeUsername } from '@/lib/auth/username';
import { cn } from '@/lib/utils';
import { User } from 'lucide-react';
import { signIn } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export default function LoginFormMobile() {
  const t = useTranslations('BettingHomePage');
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const form = useForm<z.infer<typeof loginFormSchema>>({
    mode: 'onChange',
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      username: '',
      password: ''
    }
  });

  async function onSubmit(values: z.infer<typeof loginFormSchema>) {
    setIsLoading(true);
    try {
      form.clearErrors('root');

      const username = normalizeUsername(values.username);
      const password = values.password;
      const res = await signIn('credentials', {
        redirect: false,
        username,
        password
      });

      if (res?.error) {
        // Show server error (requested), but keep a reasonable fallback too.
        const msg = res.error || t('auth.login.errors.userNotFound');
        form.setError('root', { type: 'server', message: msg });
        toast.error(msg);
        return;
      }

      toast.success(t('auth.login.success'));
      router.push('/');
      router.refresh();
    } catch (e: any) {
      const msg =
        typeof e?.message === 'string'
          ? e.message
          : t('auth.login.errors.userNotFound');
      form.setError('root', { type: 'server', message: msg });
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className='mx-auto w-full max-w-md'>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className={cn('space-y-4')}
        >
          {/* Root error message */}
          {form.formState.errors.root && (
            <div className='rounded-lg bg-red-900/30 p-3 text-center'>
              <p className='text-red-300'>
                {form.formState.errors.root.message}
              </p>
            </div>
          )}
          {/* Username */}
          <div className='rounded-xl bg-white/10 p-5 pb-7 shadow-2xl backdrop-blur-3xl'>
            <div className='mb-4 flex items-center space-x-2'>
              <User className='size-4 text-[#0a1f0f]' />
              <h3 className='text-base font-semibold text-[#0a1f0f]'>
                {t('auth.login.formTitle')}
              </h3>
            </div>
            <div className='space-y-2'>
              <FormField
                control={form.control}
                name='username'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='font-medium text-[#0a1f0f]'>
                      {t('auth.login.username')}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type='text'
                        placeholder={t('auth.login.usernamePlaceholder')}
                        className='h-8 rounded-xs border-green-700/50 bg-[#0a1f0f] px-4 text-white placeholder:text-gray-50/50 focus:border-green-500'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className='text-red-400' />
                  </FormItem>
                )}
              />

              {/* Password */}
              <FormField
                control={form.control}
                name='password'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='font-medium text-[#0a1f0f]'>
                      {t('auth.login.password')}
                    </FormLabel>
                    <FormControl>
                      <PasswordInput
                        placeholder={t('auth.login.passwordPlaceholder')}
                        className='h-8 rounded-xs border-green-700/50 bg-[#0a1f0f] px-4 text-white placeholder:text-gray-50/50 focus:border-green-500'
                        {...field}
                      />
                    </FormControl>
                    {/* Forgot Password Link */}
                    <div className='flex justify-between'>
                      <div className=''>
                        <FormMessage className='block text-red-400' />
                      </div>
                      <div className=''>
                        <Link
                          href='/auth/forgot-password'
                          className='text-[#0a1f0f]/90 transition-colors duration-200 hover:text-[#0a1f0f] hover:underline'
                        >
                          {t('auth.login.forgotPassword')}
                        </Link>
                      </div>
                    </div>
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Submit Button */}
          <Button
            type='submit'
            className='mt-4 h-9 w-full bg-gradient-to-r from-green-600 to-green-700 font-semibold text-white transition-all hover:from-green-700 hover:to-green-800 active:scale-[0.98] disabled:opacity-50'
            disabled={isLoading}
          >
            {isLoading ? (
              <div className='flex items-center space-x-2'>
                <div className='h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent'></div>
                <span>{t('auth.login.loggingIn')}</span>
              </div>
            ) : (
              t('auth.login.logIn')
            )}
          </Button>

          {/* Auth Footer Links */}
          <div className='space-y-1 pt-4 text-center'>
            <p className='text-white'>
              {t('auth.login.noAccount')}{' '}
              <Link
                href='/auth/register'
                className='font-semibold text-green-300/80 transition-colors duration-200 hover:text-green-300 hover:underline'
              >
                {t('auth.login.signUp')}
              </Link>
            </p>
          </div>
        </form>
      </Form>
    </div>
  );
}
