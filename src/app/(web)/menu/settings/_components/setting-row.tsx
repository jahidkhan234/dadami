'use client';

import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import type { KeyboardEvent, ReactNode } from 'react';

type SettingRowProps = {
  label: string;
  value: string;
  helper?: string;
  href?: string;
  badge?: ReactNode;
  trailing?: ReactNode;
  onClick?: () => void;
  chevron?: boolean;
};

export default function SettingRow({
  label,
  value,
  helper,
  href,
  badge,
  trailing,
  onClick,
  chevron = true
}: SettingRowProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!onClick) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;

    event.preventDefault();
    onClick();
  };

  const content = (
    <div className='flex items-center justify-between gap-4 py-2.5'>
      <div className='min-w-0 flex-1 text-left'>
        <p className='text-[11px] font-semibold tracking-wide text-white/50 uppercase'>
          {label}
        </p>
        <p className='mt-0.5 truncate text-base font-semibold text-white'>
          {value}
        </p>
        {helper ? <p className='mt-1 text-xs text-white/60'>{helper}</p> : null}
      </div>
      <div className='flex shrink-0 items-center gap-2 text-white/70'>
        {badge}
        {trailing ??
          (chevron ? <ChevronRight className='h-4 w-4 text-white/40' /> : null)}
      </div>
    </div>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  if (onClick) {
    return (
      <div
        role='button'
        tabIndex={0}
        onClick={onClick}
        onKeyDown={handleKeyDown}
      >
        {content}
      </div>
    );
  }

  return <div>{content}</div>;
}
