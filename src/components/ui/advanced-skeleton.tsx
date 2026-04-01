'use client';

import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader } from './card';
import { Skeleton } from './skeleton';

interface AdvancedSkeletonProps {
  variant?: 'default' | 'card' | 'table' | 'form' | 'list' | 'dashboard';
  className?: string;
  children?: React.ReactNode;
}

export function AdvancedSkeleton({
  variant = 'default',
  className,
  children
}: AdvancedSkeletonProps) {
  const baseClasses = 'animate-pulse';

  const variants = {
    default: 'h-4 w-full rounded',
    card: 'h-32 w-full rounded-lg',
    table: 'h-12 w-full rounded',
    form: 'h-10 w-full rounded-md',
    list: 'h-16 w-full rounded-lg',
    dashboard: 'h-64 w-full rounded-lg'
  };

  return (
    <Skeleton className={cn(baseClasses, variants[variant], className)}>
      {children}
    </Skeleton>
  );
}

// Dashboard specific skeleton
export function DashboardSkeleton() {
  return (
    <div className='space-y-6'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <div className='space-y-2'>
          <AdvancedSkeleton variant='default' className='h-8 w-48' />
          <AdvancedSkeleton variant='default' className='h-4 w-64' />
        </div>
        <AdvancedSkeleton variant='default' className='h-8 w-24 rounded-full' />
      </div>

      {/* Stats Grid */}
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <AdvancedSkeleton variant='default' className='h-4 w-20' />
              <AdvancedSkeleton variant='default' className='h-4 w-4' />
            </CardHeader>
            <CardContent>
              <AdvancedSkeleton variant='default' className='mb-2 h-8 w-16' />
              <div className='flex items-center space-x-2'>
                <AdvancedSkeleton variant='default' className='h-4 w-4' />
                <AdvancedSkeleton variant='default' className='h-4 w-16' />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <AdvancedSkeleton variant='default' className='h-6 w-32' />
        </CardHeader>
        <CardContent>
          <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4'>
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className='flex flex-col items-center space-y-2 rounded-md border p-4'
              >
                <AdvancedSkeleton variant='default' className='h-6 w-6' />
                <AdvancedSkeleton variant='default' className='h-4 w-20' />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader>
          <div className='flex items-center justify-between'>
            <AdvancedSkeleton variant='default' className='h-6 w-32' />
            <AdvancedSkeleton variant='default' className='h-8 w-24' />
          </div>
        </CardHeader>
        <CardContent>
          <div className='space-y-3'>
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className='flex items-center justify-between rounded-lg border p-4'
              >
                <div className='flex items-center space-x-3'>
                  <AdvancedSkeleton
                    variant='default'
                    className='h-8 w-8 rounded-full'
                  />
                  <div className='space-y-1'>
                    <AdvancedSkeleton variant='default' className='h-4 w-24' />
                    <AdvancedSkeleton variant='default' className='h-3 w-16' />
                  </div>
                </div>
                <div className='space-y-1 text-right'>
                  <AdvancedSkeleton variant='default' className='h-4 w-16' />
                  <AdvancedSkeleton variant='default' className='h-3 w-12' />
                </div>
                <AdvancedSkeleton
                  variant='default'
                  className='h-6 w-16 rounded-full'
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Table skeleton
export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className='space-y-3'>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className='flex items-center justify-between rounded-lg border p-4'
        >
          <div className='flex items-center space-x-3'>
            <AdvancedSkeleton
              variant='default'
              className='h-8 w-8 rounded-full'
            />
            <div className='space-y-1'>
              <AdvancedSkeleton variant='default' className='h-4 w-24' />
              <AdvancedSkeleton variant='default' className='h-3 w-16' />
            </div>
          </div>
          <div className='space-y-1 text-right'>
            <AdvancedSkeleton variant='default' className='h-4 w-16' />
            <AdvancedSkeleton variant='default' className='h-3 w-12' />
          </div>
          <AdvancedSkeleton
            variant='default'
            className='h-6 w-16 rounded-full'
          />
        </div>
      ))}
    </div>
  );
}

// Form skeleton
export function FormSkeleton() {
  return (
    <div className='space-y-4'>
      <div className='space-y-2'>
        <AdvancedSkeleton variant='default' className='h-4 w-20' />
        <AdvancedSkeleton variant='form' />
      </div>
      <div className='space-y-2'>
        <AdvancedSkeleton variant='default' className='h-4 w-24' />
        <AdvancedSkeleton variant='form' />
      </div>
      <div className='space-y-2'>
        <AdvancedSkeleton variant='default' className='h-4 w-16' />
        <AdvancedSkeleton variant='form' className='h-20' />
      </div>
      <div className='flex space-x-2'>
        <AdvancedSkeleton variant='default' className='h-10 w-20' />
        <AdvancedSkeleton variant='default' className='h-10 w-16' />
      </div>
    </div>
  );
}

// List skeleton
export function ListSkeleton({ items = 3 }: { items?: number }) {
  return (
    <div className='space-y-3'>
      {Array.from({ length: items }).map((_, i) => (
        <div
          key={i}
          className='flex items-center space-x-3 rounded-lg border p-4'
        >
          <AdvancedSkeleton
            variant='default'
            className='h-10 w-10 rounded-full'
          />
          <div className='flex-1 space-y-2'>
            <AdvancedSkeleton variant='default' className='h-4 w-3/4' />
            <AdvancedSkeleton variant='default' className='h-3 w-1/2' />
          </div>
          <AdvancedSkeleton
            variant='default'
            className='h-6 w-16 rounded-full'
          />
        </div>
      ))}
    </div>
  );
}
