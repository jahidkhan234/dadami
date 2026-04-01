'use client';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { verifyTransaction } from '@/lib/actions/verify-payment-action-new';
import { copyToClipboard } from '@/lib/copy';
import { cn } from '@/lib/utils';
import NumberFlow from '@number-flow/react';
import { Channel, MobileBankingType } from '@prisma/client';
import { AlertCircle, UserCircle2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  PROVIDER_LABELS,
  PROVIDER_LOGOS,
  PROVIDER_THEMES
} from '../../../(web)/deposit/_components/lib/types';

interface PaymentInstructionsProps {
  transactionId: string;
  amount: number;
  provider: Channel;
  mobileBankingType: MobileBankingType;
  agentNumber: string;
  onSuccess: () => void;
  onCancel?: (options?: { skipServer?: boolean }) => void;
  onBack?: () => void;
  expiresAt?: Date;
}

const MAX_ATTEMPTS = 6;
const TOTAL_TIMEOUT = 30; // seconds
const FIRST_CHECK = 15; // seconds

export function PaymentInstructions({
  transactionId,
  amount,
  provider,
  mobileBankingType,
  agentNumber,
  onSuccess,
  onBack,
  expiresAt,
  onCancel
}: PaymentInstructionsProps) {
  const [trxId, setTrxId] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isWaiting, setIsWaiting] = useState(false);
  const [error, setError] = useState('');
  const [attemptCount, setAttemptCount] = useState(0);
  const [remainingAttempts, setRemainingAttempts] =
    useState<number>(MAX_ATTEMPTS);
  const [countdown, setCountdown] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(
    expiresAt ? new Date(expiresAt).getTime() - Date.now() : 0
  );

  const firstTimerRef = useRef<NodeJS.Timeout | null>(null);
  const secondTimerRef = useRef<NodeJS.Timeout | null>(null);

  const theme = PROVIDER_THEMES[provider];

  // -------------------------
  // VERIFY API CALL
  // -------------------------
  const verifyTransactionCall = useCallback(async () => {
    const result = await verifyTransaction({
      transactionId,
      trxId: trxId.trim(),
      senderPhone: '01700000000',
      currentAttempt: attemptCount,
      provider,
      mobileBankingType,
      agentNumber
    });

    if (typeof result.remainingAttempts === 'number') {
      setRemainingAttempts(result.remainingAttempts);
    }

    // ✅ SUCCESS
    if (result.success) {
      clearTimeout(firstTimerRef.current!);
      clearTimeout(secondTimerRef.current!);

      setIsWaiting(false);
      setIsVerifying(false);
      setCountdown(0);

      onSuccess();
      return true;
    }

    // ✅ API error message handle
    if (result.message) {
      setError(result.message);
    }

    if (result.shouldCancel && onCancel) {
      onCancel({ skipServer: true });
      return;
    }

    return false;
  }, [
    transactionId,
    trxId,
    attemptCount,
    provider,
    mobileBankingType,
    agentNumber,
    onSuccess
  ]);

  // -------------------------
  // SUBMIT HANDLER
  // -------------------------
  const handleVerify = () => {
    if (!trxId.trim()) {
      setError('Please enter Trx ID');
      return;
    }

    if (timeRemaining <= 0 && onCancel) {
      onCancel({ skipServer: true });
      return;
    }

    setError('');
    setIsVerifying(true);
    setIsWaiting(true);
    setCountdown(TOTAL_TIMEOUT);

    // ---- 1st verify after 15s ----
    firstTimerRef.current = setTimeout(async () => {
      await verifyTransactionCall();
    }, FIRST_CHECK * 1000);

    // ---- Final verify at 30s ----
    secondTimerRef.current = setTimeout(async () => {
      const success = await verifyTransactionCall();
      if (success) return;

      // ❗ IMPORTANT: force reset state so button becomes active
      setIsWaiting(false);
      setIsVerifying(false);
      setCountdown(0);
      setAttemptCount((prev) => prev + 1);

      setError(
        'Transaction not found within 30 seconds. Please check your Transaction ID and try again.'
      );
    }, TOTAL_TIMEOUT * 1000);
  };

  // -------------------------
  // COUNTDOWN TIMER (UI only)
  // -------------------------
  useEffect(() => {
    if (!isWaiting) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isWaiting]);

  // -------------------------
  // EXPIRES TIMER (TOP)
  // -------------------------
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeRemaining(
        expiresAt ? new Date(expiresAt).getTime() - Date.now() : 0
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [expiresAt]);
  // -------------------------
  // GET DIAL CODE
  // -------------------------
  const getDialCode = () => {
    switch (provider) {
      case Channel.BKASH:
        return '*247#';
      case Channel.NAGAD:
        return '*167#';
      case Channel.ROCKET:
        return '*322#';
      case Channel.UPAY:
        return '*268#';
      default:
        return '*247#';
    }
  };

  const getActionText = () => {
    switch (mobileBankingType) {
      case MobileBankingType.PERSONAL:
        return 'Send Money';
      case MobileBankingType.AGENT:
        return 'Cash Out';
      case MobileBankingType.MERCHANT:
        return 'Payment';
    }
  };

  return (
    <div className='mx-auto max-w-md space-y-3'>
      <div className='mx-auto w-full max-w-xl overflow-hidden rounded-lg bg-white shadow-md'>
        {/* Top Logo Section */}
        <div className='flex items-center justify-center border-b py-4'>
          <img
            src={PROVIDER_LOGOS[provider]}
            alt={provider}
            className='h-10 object-contain'
          />
        </div>

        {/* Content Section */}
        <div className='flex items-start justify-between p-4'>
          {/* Left Side Info */}
          <div className='flex items-start space-x-3'>
            <div className='flex items-center justify-center rounded-full bg-indigo-500/20 p-2'>
              <UserCircle2 className='size-6 text-gray-700' />
            </div>

            <div>
              <p className='text-sm font-semibold text-gray-800'>
                {PROVIDER_LABELS[provider]} - {agentNumber}
              </p>
              <p className='mt-0.5 text-xs text-gray-500'>
                Inv No: {transactionId.slice(0, 4)}******
                {transactionId.slice(-4)}
              </p>
            </div>
          </div>

          {/* Amount */}
          <div className='text-right text-xl font-bold text-gray-800'>
            ৳
            {amount.toLocaleString('en-US', {
              minimumFractionDigits: 1,
              maximumFractionDigits: 2
            })}
          </div>
        </div>

        {/* Bottom Color Bar */}
        <div className={`h-2 ${theme.bg}`}></div>
      </div>

      <Card
        className={cn(
          'overflow-hidden border-0 text-white shadow-xl',
          theme.bg
        )}
      >
        <CardContent className='repeat-0 space-y-6'>
          <div className='text-center text-sm font-medium opacity-90'>
            {getDialCode()} ডায়াল করে আপনার {PROVIDER_LABELS[provider]} মোবাইল
            মেনুতে যান অথবা অ্যাপ চালু করুন
          </div>

          <div className='space-y-1'>
            <div className='mb-2 flex items-center justify-between border-b border-white/20 pb-2'>
              <h3 className='text-lg font-bold'>
                {getActionText()} এ ক্লিক করুন{' '}
              </h3>
              {timeRemaining > 0 && (
                <div className='flex w-8 items-center justify-between gap-1 text-sm font-bold'>
                  <NumberFlow value={Math.floor(timeRemaining / 60000)} />
                  <span>:</span>
                  <NumberFlow
                    value={Math.floor((timeRemaining % 60000) / 1000)}
                  />
                </div>
              )}
            </div>

            <p className='text-sm opacity-90'>
              প্রাপক নম্বর হিসেবে এই নম্বরটি লিখুন
            </p>
            <div className='mt-1 flex items-center gap-2'>
              <div className='flex-1 rounded bg-white/20 px-3 py-1.5 text-lg font-bold tracking-wider'>
                {agentNumber}
              </div>
              <Button
                size='sm'
                variant='secondary'
                onClick={() =>
                  copyToClipboard(
                    agentNumber,
                    ` ${agentNumber} copied to clipboard`,
                    'Failed to copy'
                  )
                }
                className='bg-white font-bold text-black hover:bg-white/90'
              >
                Copy
              </Button>
            </div>
          </div>

          {/* {provider === Channel.BKASH &&
            mobileBankingType === MobileBankingType.PERSONAL && (
              <div className='rounded border border-white/10 bg-white/20 p-3'>
                <p className='text-center text-sm font-bold'>
                  {PROVIDER_LABELS[provider]} {getActionText()} Method Not
                  Available Right Now, Try Another Method!
                </p>
              </div>
            )} */}

          <div className='flex items-center gap-2 border-t border-white/20 pt-4'>
            <span className='text-sm opacity-90'>টাকার পরিমাণ</span>
            <span className='rounded bg-white/20 px-2 py-1 font-bold'>
              ৳{' '}
              {amount.toLocaleString('en-US', {
                minimumFractionDigits: 1,
                maximumFractionDigits: 2
              })}
            </span>
          </div>

          <div className='space-y-2 border-t border-white/20 pt-4 text-sm opacity-90'>
            <p>লেনদেন সফল হলে একটি নিশ্চিতকরণ বার্তা পাবেন।</p>
            <p>
              বার্তা পাওয়ার পর আপনার{' '}
              <span className='font-bold'>Transaction ID</span> দিন এবং{' '}
              <span className='font-bold'>SUBMIT</span> চাপুন।
            </p>
          </div>

          <div className='space-y-2'>
            <Input
              value={trxId}
              onChange={(e) => setTrxId(e.target.value)}
              placeholder='Trx ID দিন'
              className='h-14 border-0 bg-white text-center text-xl font-medium text-black placeholder:text-gray-400'
            />
            <p className='text-center text-xs text-white/80'>
              সর্বোচ্চ {MAX_ATTEMPTS} বার চেষ্টা করতে পারবেন। ভুল তথ্য দিলে
              লেনদেন বাতিল হবে।
            </p>
          </div>
        </CardContent>
      </Card>

      {/* ERROR */}
      {error && (
        <Alert variant='destructive'>
          <AlertCircle className='size-4' />
          <AlertDescription>
            {error}
            {remainingAttempts < MAX_ATTEMPTS && (
              <p className='mt-1 font-semibold'>
                Remaining attempts: {remainingAttempts}/{MAX_ATTEMPTS}
              </p>
            )}
          </AlertDescription>
        </Alert>
      )}

      <div className='flex w-full items-center gap-2'>
        {onBack && (
          <Button
            size='lg'
            onClick={onBack}
            className='bg-white font-bold text-black hover:bg-white/90'
          >
            Cancel
          </Button>
        )}
        <Button
          size='lg'
          onClick={handleVerify}
          disabled={isWaiting || isVerifying || !trxId.trim()}
          className={cn(
            'flex-1 text-lg font-bold text-white shadow-lg transition-all hover:opacity-90',
            theme.bg,
            `hover:${theme.bg}`
          )}
        >
          {isWaiting ? (
            <>
              Checking&nbsp;
              <NumberFlow value={countdown} />s
            </>
          ) : isVerifying ? (
            <>
              <Spinner className='mr-2 size-5' /> Submitting
            </>
          ) : (
            'Submit'
          )}
        </Button>
      </div>
    </div>
  );
}
