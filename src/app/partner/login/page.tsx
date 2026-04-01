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
import { normalizeUsername } from '@/lib/auth/username';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronLeft, Users } from 'lucide-react';
import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

const loginSchema = z.object({
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Only letters, numbers, and underscores allowed'),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

const inputCls =
  'h-12 rounded-lg border border-[#3a3a3a] bg-[#1a1a1a] px-4 text-white placeholder:text-gray-500 focus:border-[#4f46e5] focus:ring-0 focus:outline-none';

export default function PartnerLoginPage() {
  const [isLoading, setIsLoading] = useState(false);

  const loginForm = useForm<z.infer<typeof loginSchema>>({
    mode: 'onChange',
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' }
  });

  async function onLogin(values: z.infer<typeof loginSchema>) {
    setIsLoading(true);
    try {
      loginForm.clearErrors('root');
      const username = normalizeUsername(values.username);

      const { signOut: nextSignOut } = await import('next-auth/react');
      await nextSignOut({ redirect: false });

      const res = await signIn('credentials', {
        redirect: false,
        username,
        password: values.password
      });

      if (res?.error) {
        loginForm.setError('root', {
          type: 'server',
          message: 'Invalid username or password'
        });
        toast.error('Invalid username or password');
        return;
      }

      toast.success('Login successful!');
      window.location.href = '/partner/dashboard';
    } catch (e: any) {
      const msg = typeof e?.message === 'string' ? e.message : 'Login failed';
      loginForm.setError('root', { type: 'server', message: msg });
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className='min-h-screen bg-[#0f0f17]'>
      {/* Top bar */}
      <div className='flex items-center justify-between border-b border-[#2a2a3a] bg-[#1a1a2a] px-4 py-3'>
        <Link href='/' className='flex items-center gap-2'>
          <ChevronLeft className='h-4 w-4 text-gray-400' />
          <div className='flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600'>
            <span className='text-xs font-bold text-white'>BH</span>
          </div>
          <span className='text-base font-bold text-white'>
            BetHeven Partners
          </span>
        </Link>
      </div>

      <div className='mx-auto max-w-md px-4 py-12'>
        <div className='rounded-2xl border border-[#2a2a3a] bg-[#1a1a2a] p-6 shadow-xl'>
          <div className='mb-6 text-center'>
            <Users className='mx-auto mb-3 h-10 w-10 text-indigo-400' />
            <h1 className='text-xl font-bold text-white'>Partner Sign In</h1>
            <p className='mt-1 text-sm text-gray-400'>
              Enter your credentials to access your dashboard
            </p>
          </div>

          <Form {...loginForm}>
            <form
              onSubmit={loginForm.handleSubmit(onLogin)}
              className='space-y-5'
            >
              {loginForm.formState.errors.root && (
                <div className='rounded-lg bg-red-900/30 p-3 text-center'>
                  <p className='text-sm text-red-300'>
                    {loginForm.formState.errors.root.message}
                  </p>
                </div>
              )}

              <FormField
                control={loginForm.control}
                name='username'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-sm text-gray-300'>
                      Username
                    </FormLabel>
                    <FormControl>
                      <Input
                        type='text'
                        placeholder='Enter your username'
                        className={inputCls}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className='text-xs text-red-400' />
                  </FormItem>
                )}
              />

              <FormField
                control={loginForm.control}
                name='password'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-sm text-gray-300'>
                      Password
                    </FormLabel>
                    <FormControl>
                      <PasswordInput
                        placeholder='Enter your password'
                        className={inputCls}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className='text-xs text-red-400' />
                  </FormItem>
                )}
              />

              <Button
                type='submit'
                disabled={isLoading}
                className='h-12 w-full rounded-lg bg-indigo-600 text-sm font-semibold text-white hover:bg-indigo-700'
              >
                {isLoading ? (
                  <span className='flex items-center gap-2'>
                    <span className='h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent' />
                    Signing in...
                  </span>
                ) : (
                  'SIGN IN'
                )}
              </Button>
            </form>
          </Form>

          <p className='mt-5 text-center text-xs text-gray-500'>
            Don&apos;t have an account?{' '}
            <Link
              href='/partner/register'
              className='text-indigo-400 hover:underline'
            >
              Register here
            </Link>
          </p>
        </div>

        <p className='mt-6 text-center text-xs text-gray-600'>
          By signing in you agree to our Terms & Conditions.
        </p>
      </div>
    </div>
  );
}
