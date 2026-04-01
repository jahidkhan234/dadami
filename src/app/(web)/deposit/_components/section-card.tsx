// SectionCard.tsx
'use client';

import { ReactNode } from 'react';

interface SectionCardProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  children: ReactNode;
}

export default function SectionCard({
  title,
  description,
  icon,
  children
}: SectionCardProps) {
  return (
    <div className='rounded-3xl border border-gray-200 bg-white p-6 shadow-[0_4px_18px_rgba(0,0,0,0.06)]'>
      <div className='mb-3 flex items-start gap-2'>
        {/* ICON */}
        {icon && (
          <div className='flex aspect-square size-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 shadow-sm'>
            {icon}
          </div>
        )}

        {/* TITLE + DESCRIPTION */}
        <div className='space-y-1'>
          <h2 className='text-[18px] font-semibold text-gray-900'>{title}</h2>

          {description && (
            <p className='text-[13px] leading-relaxed text-gray-500'>
              {description}
            </p>
          )}
        </div>
      </div>

      {children}
    </div>
  );
}
