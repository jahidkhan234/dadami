'use client';

import { cn } from '@/lib/utils';
import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';

type ProfileBackButtonProps = {
  href?: string;
  label?: string;
  className?: string;
  children?: ReactNode;
};

const baseClasses =
  'inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-white/80 shadow-[0_10px_25px_rgba(0,0,0,0.35)] backdrop-blur-lg transition hover:border-emerald-400/40 hover:text-white';

const iconClasses =
  'inline-flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300';

export default function ProfileBackButton({
  href = '/menu',
  label = 'Back',
  className,
  children
}: ProfileBackButtonProps) {
  const router = useRouter();

  const content = (
    <>
      <span className={iconClasses}>
        <ChevronLeft className='h-4 w-4' />
      </span>
      <span className='tracking-wide'>{label}</span>
      {children}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={cn(baseClasses, className)}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type='button'
      onClick={() => router.back()}
      className={cn(baseClasses, className)}
    >
      {content}
    </button>
  );
}
