'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

type EmailVerificationDialogProps = {
  open: boolean;
  onOpenChange: (value: boolean) => void;
  email: string;
  username: string;
  verified: boolean;
};

const EmailVerificationDialog = ({
  open,
  onOpenChange,
  email,
  username,
  verified
}: EmailVerificationDialogProps) => {
  const t = useTranslations('BettingHomePage');
  const [otp, setOtp] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setOtp('');
      setMessage(null);
      setError(null);
      setTimeRemaining(0);
    }
  }, [open]);

  useEffect(() => {
    if (timeRemaining <= 0) return;
    const timer = setTimeout(() => setTimeRemaining((v) => v - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeRemaining]);

  const handleSend = async () => {
    setIsSending(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch('/api/auth/send-otp-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send OTP');
      setMessage(t('auth.otp.sending'));
      setTimeRemaining(120);
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP');
    } finally {
      setIsSending(false);
    }
  };

  const handleVerify = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!otp || otp.length < 4) return;
    setIsVerifying(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, otp })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid OTP');

      const markRes = await fetch('/api/me/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username })
      });
      const markData = await markRes.json();
      if (!markRes.ok) throw new Error(markData.error || 'Failed to verify');

      setMessage(t('settings.contactInfo.verified'));
      onOpenChange(false);
    } catch (err: any) {
      setError(err.message || 'Verification failed');
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='border border-white/10 bg-[#04120a] text-white sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>
            {verified
              ? t('settings.contactInfo.verified')
              : t('settings.dialogs.emailVerification.title')}
          </DialogTitle>
          <DialogDescription className='text-white/60'>
            {t('settings.dialogs.emailVerification.description', { email })}
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-3'>
          <div className='text-sm text-white/70'>
            {verified
              ? t('settings.contactInfo.verified')
              : t('settings.dialogs.emailVerification.enterCode') ||
                'Enter the verification code sent to your email.'}
          </div>

          <form className='space-y-3' onSubmit={handleVerify}>
            <div className='space-y-1'>
              <label className='text-sm text-white/70'>
                {t('settings.dialogs.emailVerification.verificationCode')}
              </label>
              <Input
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                inputMode='numeric'
                maxLength={6}
                placeholder='******'
                className='border-white/10 bg-white/5 text-white placeholder:text-white/40'
                disabled={isVerifying}
                required
              />
            </div>

            <Button
              type='submit'
              disabled={isVerifying || verified}
              className='w-full bg-emerald-500 text-white hover:bg-emerald-400 disabled:opacity-50'
            >
              {isVerifying
                ? t('auth.otp.verifying')
                : t('settings.dialogs.emailVerification.confirmEmail')}
            </Button>
          </form>

          <div className='flex items-center justify-between text-sm text-white/70'>
            <span>
              {timeRemaining > 0
                ? `${t('auth.otp.waitTime') || 'Wait'} ${Math.floor(
                    timeRemaining / 60
                  )}:${String(timeRemaining % 60).padStart(2, '0')}`
                : t('settings.dialogs.emailVerification.resendCode') ||
                  'Resend code'}
            </span>
            <Button
              type='button'
              variant='link'
              className='border-white/20 text-white hover:border-emerald-400/40 hover:bg-emerald-500/10'
              disabled={isSending || timeRemaining > 0}
              onClick={handleSend}
            >
              {isSending
                ? t('auth.otp.sending') || 'Sending...'
                : t('settings.dialogs.emailVerification.resendCode')}
            </Button>
          </div>

          {message && <p className='text-sm text-emerald-300'>{message}</p>}
          {error && <p className='text-sm text-red-300'>{error}</p>}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EmailVerificationDialog;
