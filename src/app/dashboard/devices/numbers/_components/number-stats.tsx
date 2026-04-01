'use client';

import { Badge } from '@/components/ui/badge';

interface NumbersStatsProps {
  stats: Array<{
    label: string;
    value: string | number;
    helper?: string;
    badge?: string;
  }>;
}

export function NumbersStats({ stats }: NumbersStatsProps) {
  return (
    <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
      {stats.map((stat) => (
        <div
          key={stat.label}
          className='rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900'
        >
          <p className='text-xs font-semibold tracking-wide text-slate-500 uppercase'>
            {stat.label}
          </p>
          <div className='mt-2 flex items-center gap-2'>
            <p className='text-2xl font-semibold text-slate-900 dark:text-slate-50'>
              {stat.value}
            </p>
            {stat.badge && (
              <Badge className='bg-slate-900 text-[10px] text-white uppercase'>
                {stat.badge}
              </Badge>
            )}
          </div>
          {stat.helper && (
            <p className='text-xs text-slate-500 dark:text-slate-400'>
              {stat.helper}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
