'use client';

import { Button } from '@/components/ui/button';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot
} from '@/components/ui/input-otp';
import { useTranslations } from 'next-intl';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

const OTPForm = () => {
  const t = useTranslations('BettingHomePage');
  const router = useRouter();
  const searchParams = useSearchParams();
  const username = searchParams.get('username');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [encryptedEmail, setEncryptedEmail] = useState<string | null>(null);
  const [isSendingOTP, setIsSendingOTP] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0); // in seconds
  const [isOTPEnabled, setIsOTPEnabled] = useState(false);

  // Fetch encrypted email on component mount
  useEffect(() => {
    const fetchEncryptedEmail = async () => {
      if (!username) {
        setError(t('auth.otp.errors.invalidRequest'));
        return;
      }

      try {
        const response = await fetch('/api/auth/check-username-exists', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username })
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Failed to fetch user information');
        }

        setEncryptedEmail(data.encryptedEmail);
      } catch (error: any) {
        setError(error.message);
      }
    };

    fetchEncryptedEmail();
  }, [username, t]);

  // Timer countdown effect
  useEffect(() => {
    if (timeRemaining > 0) {
      const timer = setTimeout(() => {
        setTimeRemaining(timeRemaining - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeRemaining === 0 && otpSent) {
      setIsOTPEnabled(false); // OTP expired
    }
  }, [timeRemaining, otpSent]);

  const handleSendOTP = async () => {
    if (!username) {
      setError(t('auth.otp.errors.invalidRequest'));
      return;
    }

    setIsSendingOTP(true);
    setError(null);

    try {
      const response = await fetch('/api/auth/send-otp-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send OTP');
      }

      setOtpSent(true);
      setTimeRemaining(120); // 2 minutes = 120 seconds
      setIsOTPEnabled(true); // Allow entering OTP immediately after sending
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsSendingOTP(false);
    }
  };

  const handleResendOTP = async () => {
    await handleSendOTP();
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleComplete = useCallback(
    async (otp: string) => {
      if (!username) {
        setError(t('auth.otp.errors.invalidRequest'));
        return;
      }

      if (!isOTPEnabled) {
        setError('Please wait for the timer to expire before entering OTP');
        return;
      }

      setIsLoading(true);
      try {
        const response = await fetch('/api/auth/verify-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, otp })
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || t('auth.otp.errors.invalidOTP'));
        }

        // Redirect to reset password page (OTP-only flow)
        router.push(
          `/auth/forgot-password/reset-password?username=${username}`
        );
      } catch (error: any) {
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    },
    [username, router, t, isOTPEnabled]
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter' && isOTPEnabled) {
        const otpInput = document.querySelector('input[type="text"]');
        if (otpInput) {
          const otp = (otpInput as HTMLInputElement).value.replace(/\s+/g, '');
          if (otp.length === 6) {
            handleComplete(otp);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleComplete, isOTPEnabled]);

  return (
    <div className='space-y-4'>
      {/* Encrypted Email Display */}
      {encryptedEmail && (
        <div className='rounded-xl border border-green-500/20 bg-green-900/10 p-4 text-center'>
          <p className='mb-2 text-sm text-green-300/80'>
            {t('auth.otp.emailSentTo') || 'Email sent to:'}
          </p>
          <p className='text-lg font-semibold text-white'>{encryptedEmail}</p>
        </div>
      )}

      {/* Send OTP Button - Show before OTP is sent */}
      {!otpSent && (
        <Button
          onClick={handleSendOTP}
          disabled={isSendingOTP || !encryptedEmail}
          className='h-9 w-full bg-linear-to-r from-green-600 to-green-700 font-semibold text-white transition-all hover:from-green-700 hover:to-green-800 active:scale-[0.98] disabled:opacity-50'
        >
          {isSendingOTP ? (
            <div className='flex items-center space-x-2'>
              <div className='h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent'></div>
              <span>{t('auth.otp.sending') || 'Sending OTP...'}</span>
            </div>
          ) : (
            t('auth.otp.sendOTP') || 'Send OTP'
          )}
        </Button>
      )}

      {/* Timer Display */}
      {otpSent && timeRemaining > 0 && (
        <div className='text-center'>
          <p className='mb-2 text-sm text-green-300/80'>
            {t('auth.otp.waitTime') || 'Please wait before entering OTP:'}
          </p>
          <p className='text-2xl font-bold text-green-400'>
            {formatTime(timeRemaining)}
          </p>
        </div>
      )}

      {otpSent && timeRemaining <= 0 && (
        <div className='text-center'>
          <p className='mb-2 text-sm text-red-300'>
            {t('auth.otp.expired') || 'OTP expired. Please resend.'}
          </p>
        </div>
      )}

      {/* OTP Input - Disabled until timer expires */}
      {otpSent && (
        <div className='space-y-4'>
          <div className={isOTPEnabled ? '' : 'pointer-events-none opacity-50'}>
            <InputOTP maxLength={6} onComplete={handleComplete}>
              <InputOTPGroup>
                <InputOTPSlot
                  className='h-8 rounded-xs border-green-700/50 bg-[#0a1f0f] px-4 text-center font-mono text-lg text-white placeholder:text-gray-50/50 focus:border-green-500 disabled:opacity-50'
                  index={0}
                />
                <InputOTPSlot
                  className='h-8 rounded-xs border-green-700/50 bg-[#0a1f0f] px-4 text-center font-mono text-lg text-white placeholder:text-gray-50/50 focus:border-green-500 disabled:opacity-50'
                  index={1}
                />
                <InputOTPSlot
                  className='h-8 rounded-xs border-green-700/50 bg-[#0a1f0f] px-4 text-center font-mono text-lg text-white placeholder:text-gray-50/50 focus:border-green-500 disabled:opacity-50'
                  index={2}
                />
              </InputOTPGroup>
              <InputOTPSeparator className='text-white' />
              <InputOTPGroup>
                <InputOTPSlot
                  className='h-8 rounded-xs border-green-700/50 bg-[#0a1f0f] px-4 text-center font-mono text-lg text-white placeholder:text-gray-50/50 focus:border-green-500 disabled:opacity-50'
                  index={3}
                />
                <InputOTPSlot
                  className='h-8 rounded-xs border-green-700/50 bg-[#0a1f0f] px-4 text-center font-mono text-lg text-white placeholder:text-gray-50/50 focus:border-green-500 disabled:opacity-50'
                  index={4}
                />
                <InputOTPSlot
                  className='h-8 rounded-xs border-green-700/50 bg-[#0a1f0f] px-4 text-center font-mono text-lg text-white placeholder:text-gray-50/50 focus:border-green-500 disabled:opacity-50'
                  index={5}
                />
              </InputOTPGroup>
            </InputOTP>
          </div>

          {/* Resend OTP Button - Enabled after expiry */}
          {timeRemaining <= 0 && (
            <Button
              onClick={handleResendOTP}
              variant='outline'
              className='h-9 w-full border-green-500/50 bg-transparent font-semibold text-green-400 transition-all hover:bg-green-500/10 active:scale-[0.98]'
              disabled={isSendingOTP}
            >
              {isSendingOTP
                ? t('auth.otp.sending') || 'Sending OTP...'
                : t('auth.otp.resendOTP') || 'Resend OTP'}
            </Button>
          )}
        </div>
      )}

      {isLoading && (
        <div className='mt-4 text-center text-green-300'>
          {t('auth.otp.verifying')}
        </div>
      )}

      {error && <div className='mt-4 text-center text-red-400'>{error}</div>}
    </div>
  );
};

export default OTPForm;
