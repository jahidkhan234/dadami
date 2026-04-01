'use client';

import { Button } from '@/components/ui/button';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { useEffect } from 'react';

export default function Error({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Home page error:', error);
  }, [error]);

  return (
    <div className='flex min-h-screen flex-col items-center justify-center bg-[#01100b] px-4'>
      <div className='relative z-10 flex max-w-md flex-col items-center justify-center space-y-6 text-center'>
        {/* Icon */}
        <div className='relative'>
          <div className='absolute inset-0 animate-pulse rounded-full bg-red-500/20' />
          <div className='relative flex h-20 w-20 items-center justify-center rounded-full border border-red-400/30 bg-linear-to-br from-red-500/20 to-orange-500/20 shadow-lg backdrop-blur-lg'>
            <AlertTriangle className='h-10 w-10 text-red-300' />
          </div>
        </div>

        {/* Error message */}
        <div className='space-y-2'>
          <h2 className='bg-linear-to-r from-white via-red-200 to-red-300 bg-clip-text text-2xl font-bold text-transparent md:text-3xl'>
            Something went wrong!
          </h2>
          <p className='text-sm text-gray-300 md:text-base'>
            We encountered an unexpected error. This might be a temporary issue.
          </p>
        </div>

        {/* Action button */}
        <Button
          onClick={reset}
          className='group flex items-center gap-2 rounded-2xl border border-emerald-400/30 bg-linear-to-r from-emerald-500/20 to-cyan-500/20 px-6 py-6 text-white backdrop-blur-lg transition-all hover:border-emerald-400/50 hover:bg-emerald-500/30 hover:shadow-lg hover:shadow-emerald-500/20'
          size='lg'
        >
          <RefreshCw className='h-4 w-4 transition-transform group-hover:rotate-180' />
          Try again
        </Button>

        {/* Error digest (for debugging) */}
        {error.digest && (
          <p className='text-xs text-gray-500'>Error ID: {error.digest}</p>
        )}
      </div>
    </div>
  );
}
