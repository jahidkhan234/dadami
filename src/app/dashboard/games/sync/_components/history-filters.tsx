'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { parseAsArrayOf, parseAsString, useQueryState } from 'nuqs';
import { useMemo } from 'react';

const STATUS_OPTIONS = [
  { label: 'Running', value: 'running' },
  { label: 'Completed', value: 'completed' },
  { label: 'Failed', value: 'failed' }
];

export function SyncHistoryFilters() {
  const [statusFilters, setStatusFilters] = useQueryState(
    'syncStatus',
    parseAsArrayOf(parseAsString, ',').withDefault([])
  );

  const activeFilters = useMemo(
    () => (Array.isArray(statusFilters) ? statusFilters : []),
    [statusFilters]
  );

  const toggleStatus = (value: string) => {
    const next = activeFilters.includes(value)
      ? activeFilters.filter((item) => item !== value)
      : [...activeFilters, value];
    setStatusFilters(next);
  };

  const resetFilters = () => setStatusFilters([]);

  return (
    <div className='bg-card/80 flex flex-wrap items-center gap-2 rounded-lg border p-3 backdrop-blur'>
      <p className='text-muted-foreground text-xs font-semibold tracking-wide uppercase'>
        Filter by status
      </p>
      <div className='flex flex-wrap gap-2'>
        {STATUS_OPTIONS.map((option) => {
          const isActive = activeFilters.includes(option.value);
          return (
            <Button
              key={option.value}
              variant={isActive ? 'default' : 'outline'}
              size='sm'
              className='gap-2'
              onClick={() => toggleStatus(option.value)}
            >
              {option.label}
            </Button>
          );
        })}
      </div>
      <div className='ml-auto flex items-center gap-2'>
        {activeFilters.length ? (
          <Badge variant='outline' className='rounded-full px-3 text-xs'>
            {activeFilters.length} active
          </Badge>
        ) : null}
        <Button
          variant='ghost'
          size='sm'
          className='text-muted-foreground'
          onClick={resetFilters}
        >
          Reset
        </Button>
      </div>
    </div>
  );
}
