'use client';

import { Button } from '@/components/ui/button';
import { ArrowLeft, FileQuestion, Home } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';

export default function NotFound() {
  const t = useTranslations('BettingHomePage');
  const router = useRouter();

  return (
    <div className='relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#01100b] px-4 py-16'>
      {/* Background gradient effects */}
      <div className='absolute inset-0 bg-linear-to-b from-emerald-500/10 via-transparent to-transparent' />
      <div className='absolute inset-0 bg-linear-to-r from-transparent via-emerald-500/5 to-transparent' />

      {/* Main content */}
      <div className='relative z-10 flex flex-col items-center justify-center space-y-8 text-center'>
        {/* Icon container with animation */}
        <div className='relative'>
          <div className='absolute inset-0 animate-ping rounded-full bg-emerald-500/20' />
          <div className='relative flex h-24 w-24 items-center justify-center rounded-full border border-emerald-400/30 bg-linear-to-br from-emerald-500/20 to-cyan-500/20 shadow-lg backdrop-blur-lg'>
            <FileQuestion className='h-12 w-12 text-emerald-300' />
          </div>
        </div>

        {/* 404 Number */}
        <div className='space-y-2'>
          <span className='bg-linear-to-r from-white via-emerald-200 to-emerald-300 bg-clip-text text-8xl leading-none font-extrabold text-transparent md:text-9xl'>
            404
          </span>
          <h1 className='bg-linear-to-r from-white via-emerald-200 to-emerald-300 bg-clip-text text-3xl font-bold text-transparent md:text-4xl'>
            {t('notFound.pageNotFound')}
          </h1>
        </div>

        {/* Description */}
        <div className='max-w-md space-y-2'>
          <p className='text-lg text-emerald-200/80 md:text-xl'>
            {t('notFound.somethingsMissing')}
          </p>
          <p className='text-sm text-gray-300 md:text-base'>
            {t('notFound.description')}
          </p>
        </div>

        {/* Action buttons */}
        <div className='flex flex-col gap-3 sm:flex-row sm:gap-4'>
          <Button
            onClick={() => router.back()}
            className='group flex items-center gap-2 rounded-2xl border border-emerald-400/30 bg-linear-to-r from-emerald-500/20 to-cyan-500/20 px-6 py-6 text-white backdrop-blur-lg transition-all hover:border-emerald-400/50 hover:bg-emerald-500/30 hover:shadow-lg hover:shadow-emerald-500/20'
            size='lg'
          >
            <ArrowLeft className='h-4 w-4 transition-transform group-hover:-translate-x-1' />
            {t('notFound.goBack')}
          </Button>
          <Button
            onClick={() => router.push('/')}
            className='group flex items-center gap-2 rounded-2xl border border-white/20 bg-black/40 px-6 py-6 text-white transition-all hover:border-emerald-400/40 hover:bg-emerald-500/10 hover:shadow-lg hover:shadow-emerald-500/20'
            size='lg'
          >
            <Home className='h-4 w-4 transition-transform group-hover:scale-110' />
            {t('notFound.backToHome')}
          </Button>
        </div>

        {/* Decorative dots */}
        <div className='mt-8 flex flex-row gap-2' aria-hidden>
          <span
            className='block h-2 w-2 animate-bounce rounded-full bg-emerald-400'
            style={{ animationDelay: '0s' }}
          />
          <span
            className='block h-2 w-2 animate-bounce rounded-full bg-emerald-300'
            style={{ animationDelay: '0.2s' }}
          />
          <span
            className='block h-2 w-2 animate-bounce rounded-full bg-emerald-200'
            style={{ animationDelay: '0.4s' }}
          />
        </div>
      </div>
    </div>
  );
}
