'use client';

import { Card, CardContent, CardHeader } from './card';
import { Skeleton } from './skeleton';

// Generic skeleton components
export function SkeletonCard({ className }: { className?: string }) {
  return (
    <Card className={className}>
      <CardHeader>
        <Skeleton className='h-4 w-1/2' />
        <Skeleton className='h-3 w-1/3' />
      </CardHeader>
      <CardContent>
        <Skeleton className='mb-2 h-8 w-1/4' />
        <Skeleton className='h-3 w-1/2' />
      </CardContent>
    </Card>
  );
}

export function SkeletonTable({ rows = 5 }: { rows?: number }) {
  return (
    <div className='space-y-3'>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className='flex items-center justify-between rounded-lg border p-4'
        >
          <div className='flex items-center gap-3'>
            <Skeleton className='h-8 w-8 rounded-full' />
            <div className='space-y-1'>
              <Skeleton className='h-4 w-24' />
              <Skeleton className='h-3 w-16' />
            </div>
          </div>
          <div className='space-y-1 text-right'>
            <Skeleton className='h-4 w-16' />
            <Skeleton className='h-3 w-12' />
          </div>
          <Skeleton className='h-6 w-16 rounded-full' />
        </div>
      ))}
    </div>
  );
}

export function SkeletonStats({ count = 4 }: { count?: number }) {
  return (
    <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'>
      {Array.from({ length: count }).map((_, i) => (
        <Card key={i}>
          <CardContent className='p-6'>
            <div className='flex items-center justify-between'>
              <div className='space-y-2'>
                <Skeleton className='h-4 w-20' />
                <Skeleton className='h-8 w-16' />
              </div>
              <Skeleton className='h-8 w-8 rounded' />
            </div>
            <div className='mt-4 flex items-center gap-2'>
              <Skeleton className='h-4 w-4' />
              <Skeleton className='h-4 w-16' />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function SkeletonTabs({ tabCount = 3 }: { tabCount?: number }) {
  return (
    <div className='space-y-4'>
      <div className='bg-muted flex space-x-1 rounded-lg p-1'>
        {Array.from({ length: tabCount }).map((_, i) => (
          <Skeleton key={i} className='h-8 w-20 rounded-md' />
        ))}
      </div>
      <SkeletonTable />
    </div>
  );
}

export function SkeletonButton({ className }: { className?: string }) {
  return <Skeleton className={`h-10 w-24 rounded-md ${className}`} />;
}

export function SkeletonInput({ className }: { className?: string }) {
  return <Skeleton className={`h-10 w-full rounded-md ${className}`} />;
}

export function SkeletonAvatar({
  size = 'default'
}: {
  size?: 'sm' | 'default' | 'lg';
}) {
  const sizeClasses = {
    sm: 'h-6 w-6',
    default: 'h-8 w-8',
    lg: 'h-12 w-12'
  };

  return <Skeleton className={`${sizeClasses[size]} rounded-full`} />;
}

export function SkeletonText({ lines = 3 }: { lines?: number }) {
  return (
    <div className='space-y-2'>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className={`h-4 ${i === lines - 1 ? 'w-3/4' : 'w-full'}`}
        />
      ))}
    </div>
  );
}

// Specialized skeleton components
export function SkeletonWelcomeCard() {
  return (
    <div className='relative mx-auto w-full max-w-lg rounded-2xl border border-yellow-300 bg-gradient-to-br from-yellow-300 via-yellow-500 to-yellow-700 p-6 text-yellow-950 shadow-xl shadow-yellow-300/30'>
      {/* Top Row */}
      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-2'>
          <Skeleton className='h-6 w-6 rounded' />
          <Skeleton className='h-4 w-20' />
        </div>
        <Skeleton className='h-6 w-16 rounded-full' />
      </div>

      {/* Balance Section */}
      <div className='mt-3'>
        <Skeleton className='mb-2 h-3 w-24' />
        <div className='flex items-baseline gap-2'>
          <Skeleton className='h-8 w-32' />
          <Skeleton className='h-4 w-8' />
        </div>
      </div>

      {/* Divider Line */}
      <div className='my-2 h-[1px] w-full bg-white/20' />

      {/* Bottom Row */}
      <div className='flex items-end justify-between'>
        <div>
          <Skeleton className='mb-1 h-3 w-16' />
          <Skeleton className='mb-2 h-5 w-24' />
          <div className='flex items-center gap-2'>
            <Skeleton className='h-5 w-12 rounded-full' />
            <Skeleton className='h-5 w-16 rounded-full' />
          </div>
        </div>
        <div className='text-right'>
          <Skeleton className='mb-1 h-3 w-12' />
          <Skeleton className='h-4 w-16' />
        </div>
      </div>
    </div>
  );
}

export function SkeletonQuickActions() {
  return (
    <div className='rounded-lg border bg-white p-6'>
      <Skeleton className='mb-4 h-6 w-32' />
      <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4'>
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className='h-auto w-full flex-col items-center space-y-2 rounded-md border p-4'
          >
            <Skeleton className='h-6 w-6 rounded' />
            <Skeleton className='h-4 w-20' />
          </div>
        ))}
      </div>
    </div>
  );
}
