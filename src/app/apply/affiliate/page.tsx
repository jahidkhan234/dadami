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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

const affiliateApplicationSchema = z.object({
  managerCode: z.string().optional(),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Valid email is required'),
  messengerType: z.string().min(1, 'Please select a messenger'),
  messengerUsername: z.string().min(1, 'Messenger username is required'),
  country: z.string().min(1, 'Country is required'),
  phone: z.string().min(7, 'Phone number is required'),
  paymentMethod: z.string().min(1, 'Please select a payment method'),
  paymentAccount: z.string().min(1, 'Account number/ID is required')
});

type FormData = z.infer<typeof affiliateApplicationSchema>;

const MESSENGER_OPTIONS = [
  { value: 'telegram', label: 'Telegram' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'viber', label: 'Viber' },
  { value: 'wechat', label: 'WeChat' },
  { value: 'line', label: 'Line' },
  { value: 'skype', label: 'Skype' }
];

const COUNTRY_OPTIONS = [
  { value: 'BD', label: '🇧🇩 Bangladesh', code: '+880' },
  { value: 'IN', label: '🇮🇳 India', code: '+91' },
  { value: 'PK', label: '🇵🇰 Pakistan', code: '+92' },
  { value: 'NP', label: '🇳🇵 Nepal', code: '+977' },
  { value: 'LK', label: '🇱🇰 Sri Lanka', code: '+94' },
  { value: 'MM', label: '🇲🇲 Myanmar', code: '+95' },
  { value: 'TH', label: '🇹🇭 Thailand', code: '+66' },
  { value: 'OTHER', label: 'Other', code: '+1' }
];

const PAYMENT_METHODS = [
  { value: 'bkash', label: 'bKash' },
  { value: 'nagad', label: 'Nagad' },
  { value: 'rocket', label: 'Rocket' },
  { value: 'bank', label: 'Bank Transfer' },
  { value: 'player_account', label: 'Player Account' },
  { value: 'usdt', label: 'USDT (Crypto)' }
];

// Shared field style (dark input like 1xbet partners)
const inputCls =
  'h-12 rounded-lg border border-[#3a3a3a] bg-[#1a1a1a] px-4 text-white placeholder:text-gray-500 focus:border-[#e8a000] focus:ring-0 focus:outline-none';
const labelCls = 'text-sm font-medium text-gray-300 mb-1';

export default function ApplyAffiliatePage() {
  const [managerCodeFromUrl, setManagerCodeFromUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState('BD');

  const form = useForm<FormData>({
    resolver: zodResolver(affiliateApplicationSchema),
    defaultValues: {
      managerCode: '',
      firstName: '',
      lastName: '',
      email: '',
      messengerType: '',
      messengerUsername: '',
      country: 'BD',
      phone: '',
      paymentMethod: '',
      paymentAccount: ''
    }
  });

  // Read ref/manager code from URL client-side (avoids useSearchParams Suspense requirement)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('ref') || params.get('manager') || '';
    if (code) {
      setManagerCodeFromUrl(code);
      form.setValue('managerCode', code);
    }
  }, [form]);

  async function onSubmit(values: FormData) {
    setIsSubmitting(true);
    try {
      const phoneCode =
        COUNTRY_OPTIONS.find((c) => c.value === values.country)?.code ?? '';
      const fullPhone = values.phone.startsWith('+')
        ? values.phone
        : `${phoneCode}${values.phone}`;

      const response = await fetch('/api/apply/affiliate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          managerCode: values.managerCode,
          fullName: `${values.firstName} ${values.lastName}`,
          email: values.email,
          phone: fullPhone,
          trafficSource: values.messengerType,
          socialLinks: {
            [values.messengerType]: values.messengerUsername
          },
          message: `Messenger: ${values.messengerType} — ${values.messengerUsername} | Country: ${values.country} | Payment: ${values.paymentMethod} → ${values.paymentAccount}`
        })
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Failed to submit application');
      }

      setIsSubmitted(true);
      toast.success('Application submitted successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to submit application');
    } finally {
      setIsSubmitting(false);
    }
  }

  // ── Success screen ────────────────────────────────────────────────
  if (isSubmitted) {
    return (
      <div className='flex min-h-screen flex-col items-center justify-center bg-[#111] px-4'>
        <div className='w-full max-w-sm rounded-2xl border border-[#2a2a2a] bg-[#1a1a1a] p-8 text-center shadow-xl'>
          <div className='mb-4 flex justify-center'>
            <CheckCircle2 className='h-16 w-16 text-[#e8a000]' />
          </div>
          <h2 className='mb-2 text-2xl font-bold text-white'>
            Application Submitted!
          </h2>
          <p className='mb-6 text-sm text-gray-400'>
            Thank you for applying. Our team will review your application and
            get back to you via your messenger.
          </p>
          <Link href='/'>
            <Button className='w-full bg-[#e8a000] font-semibold text-black hover:bg-[#d49000]'>
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // ── Registration form ─────────────────────────────────────────────
  return (
    <div className='min-h-screen bg-[#111] pb-20'>
      {/* Top bar */}
      <div className='flex items-center justify-between border-b border-[#2a2a2a] bg-[#1a1a1a] px-4 py-3'>
        <Link href='/' className='flex items-center gap-2'>
          <div className='flex h-8 w-8 items-center justify-center rounded-full bg-[#e8a000]'>
            <span className='text-xs font-bold text-black'>BH</span>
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

      <div className='mx-auto max-w-lg px-4 pt-8'>
        <h1 className='mb-1 text-2xl font-bold text-white'>Registration</h1>
        <p className='mb-7 text-sm text-gray-400'>
          Join BetHeven Partners and earn commission on every referral
        </p>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-5'>
            {/* Referral code (optional) */}
            {managerCodeFromUrl && (
              <FormField
                control={form.control}
                name='managerCode'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={labelCls}>Referral Code</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        className={`${inputCls} uppercase`}
                        placeholder='Manager / TL code'
                      />
                    </FormControl>
                    <FormMessage className='text-xs text-red-400' />
                  </FormItem>
                )}
              />
            )}

            {/* First name + Last name */}
            <div className='grid grid-cols-2 gap-3'>
              <FormField
                control={form.control}
                name='firstName'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={labelCls}>
                      First name <span className='text-[#e8a000]'>*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        className={inputCls}
                        placeholder='First name'
                      />
                    </FormControl>
                    <FormMessage className='text-xs text-red-400' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='lastName'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={labelCls}>
                      Last name <span className='text-[#e8a000]'>*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        className={inputCls}
                        placeholder='Last name'
                      />
                    </FormControl>
                    <FormMessage className='text-xs text-red-400' />
                  </FormItem>
                )}
              />
            </div>

            {/* Email */}
            <FormField
              control={form.control}
              name='email'
              render={({ field }) => (
                <FormItem>
                  <FormLabel className={labelCls}>
                    Email <span className='text-[#e8a000]'>*</span>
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

            {/* Messenger type + username */}
            <div>
              <p className={`${labelCls} mb-2 block`}>
                Messenger <span className='text-[#e8a000]'>*</span>
              </p>
              <div className='grid grid-cols-2 gap-3'>
                <FormField
                  control={form.control}
                  name='messengerType'
                  render={({ field }) => (
                    <FormItem>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className='h-12 rounded-lg border border-[#3a3a3a] bg-[#1a1a1a] text-white focus:border-[#e8a000] focus:ring-0'>
                            <SelectValue placeholder='Telegram' />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className='border-[#2a2a2a] bg-[#1a1a1a] text-white'>
                          {MESSENGER_OPTIONS.map((m) => (
                            <SelectItem key={m.value} value={m.value}>
                              {m.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage className='text-xs text-red-400' />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='messengerUsername'
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input
                          {...field}
                          className={inputCls}
                          placeholder='@YourUsername'
                        />
                      </FormControl>
                      <FormMessage className='text-xs text-red-400' />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Country */}
            <FormField
              control={form.control}
              name='country'
              render={({ field }) => (
                <FormItem>
                  <FormLabel className={labelCls}>
                    Country <span className='text-[#e8a000]'>*</span>
                  </FormLabel>
                  <Select
                    onValueChange={(val) => {
                      field.onChange(val);
                      setSelectedCountry(val);
                    }}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className='h-12 rounded-lg border border-[#3a3a3a] bg-[#1a1a1a] text-white focus:border-[#e8a000] focus:ring-0'>
                        <SelectValue placeholder='Select country' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className='border-[#2a2a2a] bg-[#1a1a1a] text-white'>
                      {COUNTRY_OPTIONS.map((c) => (
                        <SelectItem key={c.value} value={c.value}>
                          {c.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage className='text-xs text-red-400' />
                </FormItem>
              )}
            />

            {/* Phone number with country code prefix */}
            <FormField
              control={form.control}
              name='phone'
              render={({ field }) => (
                <FormItem>
                  <FormLabel className={labelCls}>
                    Phone number <span className='text-[#e8a000]'>*</span>
                  </FormLabel>
                  <FormControl>
                    <div className='flex gap-0 overflow-hidden rounded-lg border border-[#3a3a3a] bg-[#1a1a1a] focus-within:border-[#e8a000]'>
                      <span className='flex min-w-[60px] items-center justify-center border-r border-[#3a3a3a] px-3 text-sm text-gray-400'>
                        {COUNTRY_OPTIONS.find(
                          (c) => c.value === selectedCountry
                        )?.code ?? '+880'}
                      </span>
                      <input
                        {...field}
                        type='tel'
                        placeholder='01XXXXXXXXX'
                        className='h-12 flex-1 bg-transparent px-3 text-sm text-white outline-none placeholder:text-gray-500'
                      />
                    </div>
                  </FormControl>
                  <FormMessage className='text-xs text-red-400' />
                </FormItem>
              )}
            />

            {/* Payment details section */}
            <div className='rounded-xl border border-[#2a2a2a] bg-[#161616] p-4'>
              <p className='mb-4 text-base font-semibold text-white'>
                Payment details
              </p>

              {/* Preferred payout method */}
              <FormField
                control={form.control}
                name='paymentMethod'
                render={({ field }) => (
                  <FormItem className='mb-4'>
                    <FormLabel className={labelCls}>
                      Preferred payout method{' '}
                      <span className='text-[#e8a000]'>*</span>
                    </FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className='h-12 rounded-lg border border-[#3a3a3a] bg-[#1a1a1a] text-white focus:border-[#e8a000] focus:ring-0'>
                          <SelectValue placeholder='Select payment method' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className='border-[#2a2a2a] bg-[#1a1a1a] text-white'>
                        {PAYMENT_METHODS.map((p) => (
                          <SelectItem key={p.value} value={p.value}>
                            {p.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage className='text-xs text-red-400' />
                  </FormItem>
                )}
              />

              {/* User account */}
              <FormField
                control={form.control}
                name='paymentAccount'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={labelCls}>
                      User account <span className='text-[#e8a000]'>*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        className={inputCls}
                        placeholder='Account number / wallet ID'
                      />
                    </FormControl>
                    <FormMessage className='text-xs text-red-400' />
                  </FormItem>
                )}
              />
            </div>

            {/* Terms */}
            <p className='text-xs text-gray-500'>
              By registering, you agree to the{' '}
              <Link href='#' className='text-[#e8a000] hover:underline'>
                BetHeven Partners Terms and Conditions
              </Link>{' '}
              and{' '}
              <Link href='#' className='text-[#e8a000] hover:underline'>
                Privacy Policy
              </Link>
              .
            </p>

            {/* Submit */}
            <Button
              type='submit'
              disabled={isSubmitting}
              className='h-12 w-full rounded-lg bg-[#e8a000] text-sm font-bold text-black hover:bg-[#d49000] disabled:opacity-60'
            >
              {isSubmitting ? (
                <span className='flex items-center gap-2'>
                  <span className='h-4 w-4 animate-spin rounded-full border-2 border-black border-t-transparent' />
                  Submitting...
                </span>
              ) : (
                'Submit Application'
              )}
            </Button>
          </form>
        </Form>

        {/* Already have account */}
        <p className='mt-6 text-center text-sm text-gray-500'>
          Already a partner?{' '}
          <Link
            href='/partner/login'
            className='font-medium text-[#e8a000] hover:underline'
          >
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
