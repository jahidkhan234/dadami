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
import { PhoneInput } from '@/components/ui/phone-input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { currencyOptions } from '@/config/currency-options';
import { useDebounce } from '@/hooks/use-debounce';
import { normalizeUsername } from '@/lib/auth/username';
import { registerFormSchema } from '@/zod-schema/register-form.schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, ChevronDown, Loader2 } from 'lucide-react';
import { signIn } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { FaUserTie } from 'react-icons/fa6';
import { GiKeyLock } from 'react-icons/gi';
import { TfiGift } from 'react-icons/tfi';
import type * as RPNInput from 'react-phone-number-input';
import { toast } from 'sonner';
import { z } from 'zod';
import { FlagComponent } from '../flag-component';

export default function RegisterFormMobile() {
  const t = useTranslations('BettingHomePage');
  const searchParams = useSearchParams();
  const referralCode = searchParams.get('ref');
  // Support ?promo=CODE, legacy ?promoCode=CODE, and ?ref=CODE as alias for promo
  const promoCode =
    searchParams.get('promo') ??
    searchParams.get('promoCode') ??
    searchParams.get('ref');
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [bonusExpanded, setBonusExpanded] = useState(false);
  // const [captchaCode, setCaptchaCode] = useState('');
  // const [isCaptchaLoading, setIsCaptchaLoading] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState<{
    available: boolean | null;
    checking: boolean;
    error: string | null;
  }>({
    available: null,
    checking: false,
    error: null
  });

  // Use ref to track the latest username check
  const usernameCheckRef = useRef<string>('');

  // Generate captcha
  // const generateCaptcha = useCallback(() => {
  //   setIsCaptchaLoading(true);
  //   const code = Math.floor(1000 + Math.random() * 9000).toString();
  //   setTimeout(() => {
  //     setCaptchaCode(code);
  //     setIsCaptchaLoading(false);
  //   }, 1000);
  // }, []);

  // Initialize captcha only once on mount
  // useEffect(() => {
  //   generateCaptcha();
  // }, [generateCaptcha]);

  // Form setup
  const form = useForm<z.infer<typeof registerFormSchema>>({
    resolver: zodResolver(registerFormSchema),
    mode: 'onTouched',
    defaultValues: {
      currency: 'BDT',
      name: '',
      username: '',
      email: '',
      phone: '',
      password: '',
      // captchaCode: '',
      promoCode: promoCode || '',
      signupBonus: 'NONE'
    }
  });

  // Watch username value
  const username = form.watch('username');
  const debouncedUsername = useDebounce(username, 500); // Increased debounce time

  // Username availability check
  const checkUsernameAvailability = useCallback(
    async (usernameToCheck: string) => {
      const normalizedUsername = normalizeUsername(usernameToCheck);
      if (!normalizedUsername || normalizedUsername.length < 3) {
        setUsernameStatus({ available: null, checking: false, error: null });
        return;
      }

      // Check if username passes Zod validation first
      const usernameValidation =
        registerFormSchema.shape.username.safeParse(normalizedUsername);
      if (!usernameValidation.success) {
        setUsernameStatus({ available: null, checking: false, error: null });
        form.setError('username', {
          type: 'manual',
          message:
            'Username is invalid. Only letters, numbers, and underscores allowed.'
        });
        return;
      }

      // Proceed with the async check if Zod validation passes
      setUsernameStatus((prev) => ({ ...prev, checking: true, error: null }));
      usernameCheckRef.current = normalizedUsername;

      try {
        const response = await fetch(
          `/api/auth/check-username?username=${encodeURIComponent(normalizedUsername)}`
        );
        const data = await response.json();

        // Only update if this is still the latest username being checked
        if (usernameCheckRef.current === normalizedUsername) {
          if (data.available) {
            form.clearErrors('username'); // Clear any previous username errors
            setUsernameStatus({
              available: true,
              checking: false,
              error: null
            });
          } else {
            form.setError('username', {
              type: 'manual',
              message: 'Username is already taken'
            });
            setUsernameStatus({
              available: false,
              checking: false,
              error: 'Username is already taken'
            });
          }
        }
      } catch (error) {
        if (usernameCheckRef.current === normalizedUsername) {
          form.setError('username', {
            type: 'manual',
            message: 'Failed to check username availability'
          });
          setUsernameStatus({
            available: null,
            checking: false,
            error: 'Failed to check username availability'
          });
        }
      }
    },
    [form]
  );

  // Auto-populate promo code from URL on mount
  useEffect(() => {
    if (promoCode) {
      form.setValue('promoCode', promoCode);
    }
  }, [promoCode, form]);

  // Effect for debounced username checking
  useEffect(() => {
    if (debouncedUsername && debouncedUsername.length >= 3) {
      checkUsernameAvailability(debouncedUsername);
    } else {
      setUsernameStatus({ available: null, checking: false, error: null });
      form.clearErrors('username'); // Clear any errors if username is empty or too short
    }
  }, [debouncedUsername]);

  // Memoize username error to avoid unnecessary re-renders
  const usernameZodError = useMemo(
    () => form.formState.errors.username,
    [form.formState.errors.username]
  );

  // Memoize username status indicator to avoid side effects in render
  const UsernameStatusIndicator = useMemo(() => {
    if (!username || username.length < 3) return null;
    if (usernameZodError) return null;

    if (usernameStatus.checking) {
      return (
        <div className='flex items-center space-x-1 text-gray-400'>
          <Loader2 className='h-3 w-3 animate-spin' />
          <span>{t('auth.register.form.checkingAvailability')}</span>
        </div>
      );
    }

    if (usernameStatus.available === true) {
      form.clearErrors('username');
      return (
        <div className='flex items-center space-x-1 text-green-400'>
          <Check className='h-3 w-3' />
          <span>{t('auth.register.form.usernameAvailable')}</span>
        </div>
      );
    }

    if (usernameStatus.available === false) {
      form.setError('username', {
        type: 'manual',
        message: t('auth.register.form.errors.usernameTaken')
      });
      return (
        <div className='flex items-center space-x-1 text-red-400'>
          <span>{t('auth.register.form.errors.usernameTaken')}</span>
        </div>
      );
    }

    return null;
  }, [
    username,
    usernameZodError,
    usernameStatus.checking,
    usernameStatus.available,
    t,
    form
  ]);

  // Form submission handler
  async function onSubmit(values: z.infer<typeof registerFormSchema>) {
    if (usernameStatus.available === false) {
      form.setError('username', {
        type: 'manual',
        message: t('auth.register.form.errors.usernameTaken')
      });
      return;
    }

    // No validation needed for promo code - just send it to backend

    // Validate captcha
    // if (values.captchaCode !== captchaCode) {
    //   form.setError('captchaCode', {
    //     type: 'manual',
    //     message: t('auth.register.form.errors.captchaMismatch')
    //   });
    //   generateCaptcha();
    //   return;
    // }

    setIsLoading(true);

    try {
      const normalizedUsername = normalizeUsername(values.username);
      const signup = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...values,
          username: normalizedUsername,
          signupBonus: values.signupBonus || 'NONE',
          ...(referralCode && { referralCode }),
          // Send promo code from URL or form - no validation, backend will handle
          ...((promoCode || values.promoCode) && {
            promoCode: (promoCode || values.promoCode)?.trim() || undefined
          })
        })
      });

      const data = await signup.json();

      // Handle non-successful responses first
      if (!signup.ok) {
        const message =
          (data && (data.error || data.message)) ||
          t('auth.register.form.errors.registrationFailed');

        // Map specific backend errors to field errors when possible
        if (typeof message === 'string') {
          const lowerMsg = message.toLowerCase();

          if (lowerMsg.includes('email')) {
            form.setError('email', {
              type: 'server',
              message
            });
          } else if (lowerMsg.includes('username')) {
            form.setError('username', {
              type: 'server',
              message
            });
          } else if (lowerMsg.includes('phone')) {
            form.setError('phone', {
              type: 'server',
              message
            });
          } else {
            form.setError('root', {
              type: 'server',
              message
            });
          }
        } else {
          form.setError('root', {
            type: 'server',
            message: t('auth.register.form.errors.registrationFailed')
          });
        }

        toast.error(
          typeof message === 'string'
            ? message
            : t('auth.register.form.errors.registrationFailed')
        );

        return;
      }

      // Successful registration
      if (data.userId) {
        toast.success(t('auth.register.form.success.accountCreated'));
        const signInResult = await signIn('credentials', {
          redirect: false,
          username: normalizedUsername,
          password: values.password
        });

        if (!signInResult.ok) {
          toast.error(t('auth.register.form.errors.failedToSignIn'));
        } else {
          toast.success(t('auth.register.form.success.signedIn'));
          router.push('/');
          router.refresh();
        }
      } else {
        // If API responded ok but without expected payload, show a generic error
        form.setError('root', {
          type: 'server',
          message: t('auth.register.form.errors.unexpectedResponse')
        });
        toast.error(t('auth.register.form.errors.unexpectedResponse'));
      }
    } catch (error: any) {
      console.error(error);
      form.setError('root', {
        type: 'server',
        message: t('auth.register.form.errors.networkError')
      });
      toast.error(t('auth.register.form.errors.networkError'));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className='mx-auto w-full max-w-md'>
      {/* Referral code banner */}
      {referralCode && (
        <div className='relative mb-4 overflow-hidden rounded-2xl border-2 border-amber-300/30 bg-linear-to-br from-green-700 via-green-800 to-green-900 p-4 shadow-lg backdrop-blur-xl before:absolute before:top-0 before:left-0 before:h-full before:w-full before:bg-linear-to-br before:from-white/10 before:to-transparent'>
          <div className='relative z-10 flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <div>
                <p className='font-semibold text-white'>
                  {t('auth.register.form.referralBonusActive')}
                </p>
                <p className='text-sm text-amber-100/80'>
                  {t('auth.register.form.code')}:{' '}
                  <span className='font-mono font-bold'>{referralCode}</span>
                </p>
              </div>
            </div>
            <div className='rounded-full bg-amber-500/30 px-3 py-1'>
              <span className='text-sm font-bold text-amber-200'>
                {t('auth.register.form.bonus')}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Promo code banner */}
      {promoCode && (
        <div className='relative mb-4 overflow-hidden rounded-2xl border-2 border-purple-300/30 bg-linear-to-br from-purple-700 via-purple-800 to-purple-900 p-4 shadow-lg backdrop-blur-xl before:absolute before:top-0 before:left-0 before:h-full before:w-full before:bg-linear-to-br before:from-white/10 before:to-transparent'>
          <div className='relative z-10 flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <div>
                <p className='font-semibold text-white'>
                  {t('auth.register.form.promoCodeActive')}
                </p>
                <p className='text-sm text-purple-100/80'>
                  {t('auth.register.form.code')}:{' '}
                  <span className='font-mono font-bold'>{promoCode}</span>
                </p>
              </div>
            </div>
            <div className='rounded-full bg-purple-500/30 px-3 py-1'>
              <span className='text-sm font-bold text-purple-200'>
                {t('auth.register.form.active')}
              </span>
            </div>
          </div>
        </div>
      )}
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className='relative space-y-3'
        >
          {/* Root error message */}
          {form.formState.errors.root && (
            <div className='rounded-lg bg-red-900/30 p-3 text-center'>
              <p className='text-red-300'>
                {form.formState.errors.root.message}
              </p>
            </div>
          )}

          {/* Currency Select */}
          <div className='absolute top-1 right-1'>
            <FormField
              control={form.control}
              name='currency'
              render={({ field }) => (
                <FormItem>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className='h-8 w-40 border-none bg-green-900/10 text-white focus:border-green-500'>
                        <SelectValue
                          placeholder={t('auth.register.form.currency')}
                        />
                        {/* Show the currency name */}
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className='min-w-fit border-green-700/50 bg-[#0a1f0f]'>
                      {currencyOptions.map((option) => (
                        <SelectItem
                          key={option.value}
                          value={option.value}
                          className='w-fit text-white hover:bg-green-900'
                        >
                          <div className='flex items-center space-x-1'>
                            <FlagComponent
                              country={option.flag as RPNInput.Country}
                              countryName={option.label}
                            />
                            <span className='text-sm font-semibold text-white'>
                              {option.value}
                            </span>
                            <span className='text-xs text-white/50'>
                              {option.label}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
          </div>

          {/* Personal Information Section */}
          <div className='rounded-xl border border-green-500/20 bg-green-900/10 p-5'>
            <div className='mb-2 flex items-center space-x-2'>
              <FaUserTie className='size-4 text-green-400' />
              <h3 className='text-base font-semibold text-white'>
                {t('auth.register.form.personalInformation')}
              </h3>
            </div>
            <div className='space-y-3'>
              <FormField
                control={form.control}
                name='name'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='font-medium text-green-300'>
                      {t('auth.register.form.fullName')}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t(
                          'auth.register.form.fullNamePlaceholder'
                        )}
                        className='h-8 rounded-xs border-green-700/50 bg-[#0a1f0f] px-4 text-white placeholder:text-gray-50/50 focus:border-green-500'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className='text-red-400' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='email'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='font-medium text-green-300'>
                      {t('auth.register.form.emailAddress')}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type='email'
                        placeholder={t('auth.register.form.emailPlaceholder')}
                        className='h-8 rounded-xs border-green-700/50 bg-[#0a1f0f] px-4 text-white placeholder:text-gray-50/50 focus:border-green-500'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className='text-red-400' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='phone'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='font-medium text-green-300'>
                      {t('auth.register.form.phoneNumber')}
                    </FormLabel>
                    <FormControl>
                      <PhoneInput
                        placeholder={t('auth.register.form.phonePlaceholder')}
                        {...field}
                        defaultCountry='BD'
                        className='[&_button]:h-8 [&_button]:border-green-700/50 [&_button]:bg-[#0a1f0f] [&_button]:text-white [&_button]:hover:bg-green-900/50 [&_input]:h-8 [&_input]:border-green-700/50 [&_input]:bg-[#0a1f0f] [&_input]:text-white [&_input]:placeholder:text-gray-50/50 [&_input]:focus:border-green-500'
                      />
                    </FormControl>
                    <FormMessage className='text-red-400' />
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Account Credentials Section */}
          <div className='rounded-xl border border-green-500/20 bg-green-900/10 p-5'>
            <div className='mb-2 flex items-center space-x-2'>
              <GiKeyLock className='size-4 text-green-400' />
              <h3 className='text-base font-semibold text-white'>
                {t('auth.register.form.accountCredentials')}
              </h3>
            </div>
            <div className='space-y-3'>
              <FormField
                control={form.control}
                name='username'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='font-medium text-green-300'>
                      {t('auth.register.form.username')}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t(
                          'auth.register.form.usernamePlaceholder'
                        )}
                        className='h-8 rounded-xs border-green-700/50 bg-[#0a1f0f] px-4 pr-8 text-white placeholder:text-gray-50/50 focus:border-green-500'
                        {...field}
                      />
                    </FormControl>
                    {UsernameStatusIndicator}
                    <FormMessage className='text-red-400' />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='password'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='font-medium text-green-300'>
                      {t('auth.register.form.password')}
                    </FormLabel>
                    <FormControl>
                      <PasswordInput
                        placeholder={t(
                          'auth.register.form.passwordPlaceholder'
                        )}
                        className='h-8 rounded-xs border-green-700/50 bg-[#0a1f0f] px-4 text-white placeholder:text-gray-50/50 focus:border-green-500'
                        {...field}
                      />
                    </FormControl>
                    <p className='mt-1 text-gray-50'>
                      {t('auth.register.form.passwordRequirement')}
                    </p>
                    <FormMessage className='text-red-400' />
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Signup Bonus Selection Section - Collapsible */}
          <div className='overflow-hidden rounded-xl border border-amber-500/20 bg-amber-900/10'>
            {/* Collapsible Header */}
            <button
              type='button'
              onClick={() => setBonusExpanded(!bonusExpanded)}
              className='flex w-full items-center justify-between p-4 transition-all hover:bg-amber-900/20'
            >
              <div className='flex items-center space-x-3'>
                <div className='flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-orange-600 shadow-lg'>
                  <TfiGift className='size-5 text-white' />
                </div>
                <div className='text-left'>
                  <h3 className='text-base font-bold text-white'>
                    🎁 Apply Bonus
                  </h3>
                  <p className='text-xs text-amber-300/70'>
                    {form.watch('signupBonus') === 'SPORTSBOOK'
                      ? '🏆 Sportsbook Bonus Selected'
                      : form.watch('signupBonus') === 'CASINO'
                        ? '🎰 Casino Bonus Selected'
                        : 'Click to select your welcome bonus'}
                  </p>
                </div>
              </div>
              <div className='flex items-center space-x-2'>
                {form.watch('signupBonus') !== 'NONE' && (
                  <span className='rounded-full bg-green-500/20 px-2 py-1 text-xs font-bold text-green-400'>
                    100%
                  </span>
                )}
                <div
                  className={`rounded-full p-1 transition-transform duration-300 ${bonusExpanded ? 'rotate-180 bg-amber-500/30' : 'bg-white/10'}`}
                >
                  <ChevronDown className='h-5 w-5 text-amber-400' />
                </div>
              </div>
            </button>

            {/* Expandable Content */}
            <div
              className={`overflow-hidden transition-all duration-300 ease-in-out ${bonusExpanded ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}
            >
              <div className='space-y-2 border-t border-amber-500/10 px-4 pt-3 pb-4'>
                <FormField
                  control={form.control}
                  name='signupBonus'
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className='space-y-2'>
                          {/* Sportsbook Bonus */}
                          <label
                            className={`flex cursor-pointer items-center justify-between rounded-lg border-2 p-3 transition-all ${
                              field.value === 'SPORTSBOOK'
                                ? 'border-blue-500 bg-blue-900/30 shadow-lg shadow-blue-500/20'
                                : 'border-green-700/50 bg-[#0a1f0f] hover:border-blue-500/50'
                            }`}
                          >
                            <div className='flex items-center space-x-3'>
                              <input
                                type='radio'
                                value='SPORTSBOOK'
                                checked={field.value === 'SPORTSBOOK'}
                                onChange={() => field.onChange('SPORTSBOOK')}
                                className='h-4 w-4 accent-blue-500'
                              />
                              <div>
                                <p className='font-semibold text-white'>
                                  🏆 Sportsbook Bonus
                                </p>
                                <p className='text-xs text-gray-400'>
                                  100% up to 12,000 BDT
                                </p>
                                <p className='mt-0.5 text-[10px] text-blue-400/70'>
                                  5 live events multi-bet, min 1.40 odds, 7 days
                                </p>
                              </div>
                            </div>
                            <span className='rounded-full bg-blue-500/20 px-2 py-1 text-xs font-bold text-blue-300'>
                              100%
                            </span>
                          </label>

                          {/* Casino Bonus */}
                          <label
                            className={`flex cursor-pointer items-center justify-between rounded-lg border-2 p-3 transition-all ${
                              field.value === 'CASINO'
                                ? 'border-purple-500 bg-purple-900/30 shadow-lg shadow-purple-500/20'
                                : 'border-green-700/50 bg-[#0a1f0f] hover:border-purple-500/50'
                            }`}
                          >
                            <div className='flex items-center space-x-3'>
                              <input
                                type='radio'
                                value='CASINO'
                                checked={field.value === 'CASINO'}
                                onChange={() => field.onChange('CASINO')}
                                className='h-4 w-4 accent-purple-500'
                              />
                              <div>
                                <p className='font-semibold text-white'>
                                  🎰 Casino Bonus
                                </p>
                                <p className='text-xs text-gray-400'>
                                  100% up to 12,000 BDT
                                </p>
                                <p className='mt-0.5 text-[10px] text-purple-400/70'>
                                  35x wagering, 72 hours, max bet 416 BDT
                                </p>
                              </div>
                            </div>
                            <span className='rounded-full bg-purple-500/20 px-2 py-1 text-xs font-bold text-purple-300'>
                              100%
                            </span>
                          </label>

                          {/* Reject Bonus */}
                          <label
                            className={`flex cursor-pointer items-center justify-between rounded-lg border-2 p-3 transition-all ${
                              field.value === 'NONE'
                                ? 'border-gray-500 bg-gray-900/30'
                                : 'border-green-700/50 bg-[#0a1f0f] hover:border-gray-500/50'
                            }`}
                          >
                            <div className='flex items-center space-x-3'>
                              <input
                                type='radio'
                                value='NONE'
                                checked={field.value === 'NONE'}
                                onChange={() => field.onChange('NONE')}
                                className='h-4 w-4 accent-gray-500'
                              />
                              <div>
                                <p className='font-semibold text-white'>
                                  ❌ Reject Bonus
                                </p>
                                <p className='text-xs text-gray-400'>
                                  {t('auth.register.form.noBonus')}
                                </p>
                              </div>
                            </div>
                          </label>
                        </div>
                      </FormControl>
                      <FormMessage className='text-red-400' />
                    </FormItem>
                  )}
                />
              </div>
            </div>
          </div>

          {/* Promo Code Section - Only show if not in URL */}
          {!promoCode && (
            <div className='rounded-xl border border-green-500/20 bg-green-900/10 p-5'>
              <div className='mb-2 flex items-center space-x-2'>
                <TfiGift className='size-4 text-green-400' />
                <h3 className='text-base font-semibold text-white'>
                  {t('auth.register.form.promoCodeOptional')}
                </h3>
              </div>
              <FormField
                control={form.control}
                name='promoCode'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='font-medium text-green-300'>
                      {t('auth.register.form.promoCode')}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t(
                          'auth.register.form.promoCodePlaceholder'
                        )}
                        className='h-8 rounded-xs border-green-700/50 bg-[#0a1f0f] px-4 text-white placeholder:text-gray-50/50 focus:border-green-500'
                        {...field}
                      />
                    </FormControl>
                    {/* No validation errors - just send to backend */}
                  </FormItem>
                )}
              />
            </div>
          )}

          {/* Captcha Section */}
          {/* <FormField
            control={form.control}
            name='captchaCode'
            render={({ field }) => (
              <FormItem>
                <FormLabel className='flex items-center justify-end font-medium text-green-300'>
                  <span className='flex items-center space-x-2'>
                    <span className='rounded bg-gray-200 px-3 py-1 font-mono font-bold tracking-widest text-green-950 select-none'>
                      {captchaCode || '0000'}
                    </span>
                    <Button
                      type='button'
                      variant='ghost'
                      size='sm'
                      onClick={generateCaptcha}
                      className='flex items-center px-3 py-1 text-gray-50 hover:bg-green-950/40 hover:text-gray-100'
                      disabled={isCaptchaLoading}
                    >
                      {isCaptchaLoading
                        ? t('auth.register.form.loading')
                        : t('auth.register.form.newCode')}
                      <RefreshCw
                        className={`ml-1 h-3 w-3 ${isCaptchaLoading ? 'animate-spin' : ''}`}
                      />
                    </Button>
                  </span>
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder={t('auth.register.form.enterCode')}
                    maxLength={4}
                    className='h-8 rounded-xs border-green-700/50 bg-[#0a1f0f] px-4 text-center font-mono text-lg text-white placeholder:text-gray-50/50 focus:border-green-500'
                    {...field}
                  />
                </FormControl>
                <FormMessage className='text-red-400' />
              </FormItem>
            )}
          /> */}

          {/* Submit Button */}
          <Button
            type='submit'
            className='mt-2 h-9 w-full bg-linear-to-r from-green-600 to-green-700 font-semibold text-white transition-all hover:from-green-700 hover:to-green-800 active:scale-[0.98] disabled:opacity-50'
            disabled={isLoading}
          >
            {isLoading ? (
              <div className='flex items-center space-x-2'>
                <div className='h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent'></div>
                <span>{t('auth.register.form.creatingAccount')}</span>
              </div>
            ) : (
              t('auth.register.form.createAccount')
            )}
          </Button>

          {/* Auth Footer Links */}
          <div className='space-y-1 pt-4 text-center'>
            <p className='text-white'>
              {t('auth.register.form.alreadyHaveAccount')}{' '}
              <Link
                href='/auth/login'
                className='font-semibold text-green-300/80 transition-colors duration-200 hover:text-green-300 hover:underline'
              >
                {t('auth.register.form.signIn')}
              </Link>
            </p>
            <div className='text-white'>
              <p>
                {t('auth.register.form.agreeToTerms')}{' '}
                <Link
                  href='/terms'
                  className='font-semibold text-green-400 transition-colors duration-200 hover:underline'
                >
                  {t('auth.register.form.terms')}
                </Link>{' '}
                {t('auth.register.form.and')}{' '}
                <Link
                  href='/privacy'
                  className='font-semibold text-green-400 transition-colors duration-200 hover:text-green-300 hover:underline'
                >
                  {t('auth.register.form.privacyPolicy')}
                </Link>
              </p>
            </div>
          </div>
        </form>
      </Form>
    </div>
  );
}
