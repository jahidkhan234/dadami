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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

const registerSchema = z.object({
  tlCode: z.string().min(2, 'TL / Manager code is required'),
  name: z.string().min(2, 'Full name is required'),
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Only letters, numbers, and underscores allowed'),
  email: z.string().email('Valid email is required'),
  phone: z.string().min(7, 'Phone number is required'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Must contain at least one number'),
  messengerType: z.string().optional(),
  messengerUsername: z.string().optional(),
  country: z.string().optional(),
  paymentMethod: z.string().optional(),
  paymentAccount: z.string().optional()
});

const MESSENGER_OPTIONS = [
  { value: 'telegram', label: 'Telegram' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'viber', label: 'Viber' },
  { value: 'skype', label: 'Skype' }
];

const COUNTRY_OPTIONS = [
  { value: 'BD', label: 'Bangladesh' },
  { value: 'IN', label: 'India' },
  { value: 'PK', label: 'Pakistan' },
  { value: 'NP', label: 'Nepal' },
  { value: 'LK', label: 'Sri Lanka' },
  { value: 'MM', label: 'Myanmar' },
  { value: 'TH', label: 'Thailand' },
  { value: 'VN', label: 'Vietnam' },
  { value: 'PH', label: 'Philippines' },
  { value: 'ID', label: 'Indonesia' },
  { value: 'MY', label: 'Malaysia' },
  { value: 'KH', label: 'Cambodia' },
  { value: 'AF', label: 'Afghanistan' },
  { value: 'AE', label: 'UAE' },
  { value: 'SA', label: 'Saudi Arabia' },
  { value: 'QA', label: 'Qatar' },
  { value: 'KW', label: 'Kuwait' },
  { value: 'OM', label: 'Oman' },
  { value: 'BH_C', label: 'Bahrain' },
  { value: 'TR', label: 'Turkey' },
  { value: 'NG', label: 'Nigeria' },
  { value: 'GH', label: 'Ghana' },
  { value: 'KE', label: 'Kenya' },
  { value: 'ZA', label: 'South Africa' },
  { value: 'EG', label: 'Egypt' },
  { value: 'BR', label: 'Brazil' },
  { value: 'US', label: 'United States' },
  { value: 'GB', label: 'United Kingdom' },
  { value: 'RU', label: 'Russia' },
  { value: 'OTHER', label: 'Other' }
];

const PAYMENT_METHODS = [
  { value: 'bkash', label: 'bKash' },
  { value: 'nagad', label: 'Nagad' },
  { value: 'rocket', label: 'Rocket' },
  { value: 'usdt', label: 'USDT (Crypto)' },
  { value: 'bank', label: 'Bank Transfer' }
];

const inputCls =
  'h-12 rounded-lg border border-[#3a3a3a] bg-[#1a1a1a] px-4 text-white placeholder:text-gray-500 focus:border-[#4f46e5] focus:ring-0 focus:outline-none';

export default function PartnerRegisterPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [registerSuccess, setRegisterSuccess] = useState(false);
  const [registeredUsername, setRegisteredUsername] = useState('');

  const registerForm = useForm<z.infer<typeof registerSchema>>({
    mode: 'onTouched',
    resolver: zodResolver(registerSchema),
    defaultValues: {
      tlCode: '',
      name: '',
      username: '',
      email: '',
      phone: '',
      password: '',
      messengerType: '',
      messengerUsername: '',
      country: 'BD',
      paymentMethod: '',
      paymentAccount: ''
    }
  });

  // Read URL params for pre-filled TL code
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('tl') || params.get('ref') || '';
    if (code) {
      registerForm.setValue('tlCode', code);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onRegister(values: z.infer<typeof registerSchema>) {
    setIsLoading(true);
    try {
      registerForm.clearErrors('root');

      const res = await fetch('/api/partner/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          username: values.username.trim().toLowerCase()
        })
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        const errMsg = data.error || 'Registration failed.';
        registerForm.setError('root', { type: 'server', message: errMsg });

        if (typeof errMsg === 'string') {
          const lower = errMsg.toLowerCase();
          if (lower.includes('username'))
            registerForm.setError('username', { message: errMsg });
          else if (lower.includes('email'))
            registerForm.setError('email', { message: errMsg });
          else if (
            lower.includes('tl') ||
            lower.includes('manager') ||
            lower.includes('code')
          )
            registerForm.setError('tlCode', { message: errMsg });
        }
        toast.error(errMsg);
        return;
      }

      setRegisteredUsername(data.username || values.username);
      setRegisterSuccess(true);
      toast.success('Registration successful!');
    } catch (e: any) {
      const msg =
        typeof e?.message === 'string' ? e.message : 'Registration failed';
      registerForm.setError('root', { type: 'server', message: msg });
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  }

  /* ── Success screen ── */
  if (registerSuccess) {
    return (
      <div className='flex min-h-screen items-center justify-center bg-[#0f0f17]'>
        <div className='w-full max-w-sm rounded-2xl border border-[#2a2a3a] bg-[#1a1a2a] p-8 text-center shadow-2xl'>
          <CheckCircle2 className='mx-auto mb-4 h-16 w-16 text-emerald-400' />
          <h2 className='mb-2 text-2xl font-bold text-white'>
            Registration Complete!
          </h2>
          <p className='mb-1 text-sm text-gray-400'>
            Your partner account has been created.
          </p>
          <p className='mb-6 text-sm text-gray-400'>
            Username:{' '}
            <span className='font-mono font-semibold text-indigo-300'>
              {registeredUsername}
            </span>
          </p>
          <Link href='/partner/login'>
            <Button className='w-full bg-indigo-600 text-white hover:bg-indigo-700'>
              Sign In Now
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  /* ── Registration form ── */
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
        <Link
          href='/partner/login'
          className='text-sm text-gray-400 hover:text-white'
        >
          Sign In
        </Link>
      </div>

      <div className='mx-auto max-w-lg px-4 py-8'>
        <div className='rounded-2xl border border-[#2a2a3a] bg-[#1a1a2a] p-6 shadow-xl'>
          <div className='mb-6'>
            <h1 className='text-xl font-bold text-white'>
              Partner Registration
            </h1>
            <p className='mt-1 text-sm text-gray-400'>
              Join BetHeven Partners and start earning commission
            </p>
          </div>

          <Form {...registerForm}>
            <form
              onSubmit={registerForm.handleSubmit(onRegister)}
              className='space-y-4'
            >
              {registerForm.formState.errors.root && (
                <div className='rounded-lg bg-red-900/30 p-3 text-center'>
                  <p className='text-sm text-red-300'>
                    {registerForm.formState.errors.root.message}
                  </p>
                </div>
              )}

              {/* TL / Manager Code */}
              <FormField
                control={registerForm.control}
                name='tlCode'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-sm text-gray-300'>
                      TL / Manager Code{' '}
                      <span className='text-indigo-400'>*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        className={cn(inputCls, 'uppercase')}
                        placeholder='Enter TL or Manager code'
                      />
                    </FormControl>
                    <FormMessage className='text-xs text-red-400' />
                  </FormItem>
                )}
              />

              {/* Full Name */}
              <FormField
                control={registerForm.control}
                name='name'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-sm text-gray-300'>
                      Full Name <span className='text-indigo-400'>*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        className={inputCls}
                        placeholder='Your full name'
                      />
                    </FormControl>
                    <FormMessage className='text-xs text-red-400' />
                  </FormItem>
                )}
              />

              {/* Username */}
              <FormField
                control={registerForm.control}
                name='username'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-sm text-gray-300'>
                      Username <span className='text-indigo-400'>*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        className={inputCls}
                        placeholder='Choose a username'
                      />
                    </FormControl>
                    <FormMessage className='text-xs text-red-400' />
                  </FormItem>
                )}
              />

              {/* Email */}
              <FormField
                control={registerForm.control}
                name='email'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-sm text-gray-300'>
                      Email <span className='text-indigo-400'>*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type='email'
                        className={inputCls}
                        placeholder='your@email.com'
                      />
                    </FormControl>
                    <FormMessage className='text-xs text-red-400' />
                  </FormItem>
                )}
              />

              {/* Phone */}
              <FormField
                control={registerForm.control}
                name='phone'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-sm text-gray-300'>
                      Phone <span className='text-indigo-400'>*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type='tel'
                        className={inputCls}
                        placeholder='+880 1XXXXXXXXX'
                      />
                    </FormControl>
                    <FormMessage className='text-xs text-red-400' />
                  </FormItem>
                )}
              />

              {/* Password */}
              <FormField
                control={registerForm.control}
                name='password'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-sm text-gray-300'>
                      Password <span className='text-indigo-400'>*</span>
                    </FormLabel>
                    <FormControl>
                      <PasswordInput
                        placeholder='Create a strong password'
                        className={inputCls}
                        {...field}
                      />
                    </FormControl>
                    <p className='mt-1 text-[10px] text-gray-500'>
                      Min 6 chars, must include uppercase, lowercase & number
                    </p>
                    <FormMessage className='text-xs text-red-400' />
                  </FormItem>
                )}
              />

              {/* Divider - Optional Fields */}
              <div className='relative py-3'>
                <div className='absolute inset-0 flex items-center'>
                  <span className='w-full border-t border-[#2a2a3a]' />
                </div>
                <div className='relative flex justify-center'>
                  <span className='bg-[#1a1a2a] px-3 text-xs text-gray-500'>
                    Optional Info
                  </span>
                </div>
              </div>

              {/* Messenger */}
              <div className='grid grid-cols-[1fr_1.5fr] gap-3'>
                <FormField
                  control={registerForm.control}
                  name='messengerType'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className='text-sm text-gray-300'>
                        Messenger
                      </FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className='h-12 rounded-lg border border-[#3a3a3a] bg-[#1a1a1a] text-white focus:border-[#4f46e5] focus:ring-0'>
                            <SelectValue placeholder='Select' />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className='border-[#2a2a3a] bg-[#1a1a2a] text-white'>
                          {MESSENGER_OPTIONS.map((m) => (
                            <SelectItem key={m.value} value={m.value}>
                              {m.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
                <FormField
                  control={registerForm.control}
                  name='messengerUsername'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className='text-sm text-gray-300'>
                        Username
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          className={inputCls}
                          placeholder='@username'
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              {/* Country */}
              <FormField
                control={registerForm.control}
                name='country'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-sm text-gray-300'>
                      Country
                    </FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className='h-12 rounded-lg border border-[#3a3a3a] bg-[#1a1a1a] text-white focus:border-[#4f46e5] focus:ring-0'>
                          <SelectValue placeholder='Select country' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className='max-h-60 border-[#2a2a3a] bg-[#1a1a2a] text-white'>
                        {COUNTRY_OPTIONS.map((c) => (
                          <SelectItem key={c.value} value={c.value}>
                            {c.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />

              {/* Payment Method */}
              <div className='grid grid-cols-[1fr_1.5fr] gap-3'>
                <FormField
                  control={registerForm.control}
                  name='paymentMethod'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className='text-sm text-gray-300'>
                        Payment Method
                      </FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className='h-12 rounded-lg border border-[#3a3a3a] bg-[#1a1a1a] text-white focus:border-[#4f46e5] focus:ring-0'>
                            <SelectValue placeholder='Select' />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className='border-[#2a2a3a] bg-[#1a1a2a] text-white'>
                          {PAYMENT_METHODS.map((p) => (
                            <SelectItem key={p.value} value={p.value}>
                              {p.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
                <FormField
                  control={registerForm.control}
                  name='paymentAccount'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className='text-sm text-gray-300'>
                        Account Number
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          className={inputCls}
                          placeholder='01XXXXXXXXX'
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              {/* Submit */}
              <Button
                type='submit'
                disabled={isLoading}
                className='mt-2 h-12 w-full rounded-lg bg-indigo-600 text-sm font-semibold text-white hover:bg-indigo-700'
              >
                {isLoading ? (
                  <span className='flex items-center gap-2'>
                    <span className='h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent' />
                    Registering...
                  </span>
                ) : (
                  'CREATE ACCOUNT'
                )}
              </Button>
            </form>
          </Form>

          <p className='mt-4 text-center text-xs text-gray-500'>
            Already have an account?{' '}
            <Link
              href='/partner/login'
              className='text-indigo-400 hover:underline'
            >
              Sign in
            </Link>
          </p>
        </div>

        <p className='mt-6 text-center text-xs text-gray-600'>
          By registering you agree to our Terms & Conditions.
        </p>
      </div>
    </div>
  );
}
