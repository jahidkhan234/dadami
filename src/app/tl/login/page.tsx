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
import { cn } from '@/lib/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { Shield } from 'lucide-react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

const tlLoginSchema = z.object({
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Only letters, numbers, and underscores allowed'),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

export default function TLLoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof tlLoginSchema>>({
    mode: 'onChange',
    resolver: zodResolver(tlLoginSchema),
    defaultValues: {
      username: '',
      password: ''
    }
  });

  async function onSubmit(values: z.infer<typeof tlLoginSchema>) {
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
        form.setError('root', {
          type: 'server',
          message: res.error || 'Invalid credentials'
        });
        toast.error(res.error || 'Invalid credentials');
        return;
      }

      toast.success('Login successful!');
      // Use hard redirect to ensure session cookie is properly read
      window.location.href = '/tl/dashboard';
    } catch (e: any) {
      const msg = typeof e?.message === 'string' ? e.message : 'Login failed';
      form.setError('root', { type: 'server', message: msg });
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className='flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900'>
      <div className='w-full max-w-md px-6'>
        {/* Header */}
        <div className='mb-8 text-center'>
          <div className='mb-4 flex justify-center'>
            <div className='flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20'>
              <Shield className='h-8 w-8 text-emerald-400' />
            </div>
          </div>
          <h1 className='text-2xl font-bold text-white'>Team Leader Portal</h1>
          <p className='mt-2 text-slate-400'>
            Sign in to manage your affiliate team
          </p>
        </div>

        {/* Login Form */}
        <div className='rounded-2xl border border-slate-700/50 bg-slate-800/50 p-6 shadow-xl backdrop-blur-sm'>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className={cn('space-y-5')}
            >
              {/* Root error message */}
              {form.formState.errors.root && (
                <div className='rounded-lg bg-red-900/30 p-3 text-center'>
                  <p className='text-sm text-red-300'>
                    {form.formState.errors.root.message}
                  </p>
                </div>
              )}

              {/* Username */}
              <FormField
                control={form.control}
                name='username'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-slate-300'>Username</FormLabel>
                    <FormControl>
                      <Input
                        type='text'
                        placeholder='Enter your username'
                        className='h-11 border-slate-600 bg-slate-700/50 text-white placeholder:text-slate-400 focus:border-emerald-500 focus:ring-emerald-500/20'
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
                    <FormLabel className='text-slate-300'>Password</FormLabel>
                    <FormControl>
                      <PasswordInput
                        placeholder='Enter your password'
                        className='h-11 border-slate-600 bg-slate-700/50 text-white placeholder:text-slate-400 focus:border-emerald-500 focus:ring-emerald-500/20'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className='text-red-400' />
                  </FormItem>
                )}
              />

              {/* Submit Button */}
              <Button
                type='submit'
                disabled={isLoading}
                className='h-11 w-full bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50'
              >
                {isLoading ? (
                  <span className='flex items-center gap-2'>
                    <span className='h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent' />
                    Signing in...
                  </span>
                ) : (
                  'Sign In'
                )}
              </Button>
            </form>
          </Form>
        </div>

        {/* Footer */}
        <p className='mt-6 text-center text-sm text-slate-500'>
          This portal is for authorized Team Leaders only.
        </p>
      </div>
    </div>
  );
}
