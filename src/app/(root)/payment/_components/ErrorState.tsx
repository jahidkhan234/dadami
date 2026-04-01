'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

import { AlertTriangle } from 'lucide-react';

export function ErrorState({
  message,
  actionLabel = 'Go Back',
  onAction
}: {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className='flex min-h-screen items-center justify-center bg-gray-50 px-6 py-10 dark:bg-gray-900'>
      <Card className='w-full max-w-md border-none shadow-xl'>
        <CardContent className='flex flex-col items-center space-y-6 py-10'>
          {/* Icon */}
          <div className='flex h-20 w-20 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30'>
            <AlertTriangle className='h-12 w-12 text-red-600 dark:text-red-400' />
          </div>

          {/* Title */}
          <h2 className='text-center text-2xl font-bold text-red-600 dark:text-red-400'>
            Something Went Wrong
          </h2>

          {/* Message */}
          <p className='text-muted-foreground text-center text-base leading-relaxed'>
            {message}
          </p>

          {/* Action Button */}
          <Button
            onClick={onAction ? onAction : () => window.location.replace('/')}
            className='mt-2 h-12 w-full rounded-xl bg-red-600 text-lg font-semibold text-white hover:bg-red-700'
          >
            {actionLabel}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
