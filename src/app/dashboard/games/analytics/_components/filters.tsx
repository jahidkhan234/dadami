'use client';

import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { useDebouncedCallback } from '@/hooks/use-debounced-callback';
import { Option } from '@/types/data-table';
import { format } from 'date-fns';
import {
  CalendarIcon,
  Filter,
  FilterX,
  ListFilter,
  RefreshCw
} from 'lucide-react';
import { parseAsString, useQueryState } from 'nuqs';
import type { DateRange } from 'react-day-picker';

type AnalyticsFiltersProps = {
  providerOptions: Option[];
  typeOptions: Option[];
  includeInactive: boolean;
};

export function AnalyticsFilters({
  providerOptions,
  typeOptions,
  includeInactive
}: AnalyticsFiltersProps) {
  const [provider, setProvider] = useQueryState(
    'analyticsProvider',
    parseAsString.withDefault('')
  );
  const [gameType, setGameType] = useQueryState(
    'analyticsType',
    parseAsString.withDefault('')
  );
  const [startDate, setStartDate] = useQueryState(
    'analyticsStart',
    parseAsString.withDefault('')
  );
  const [endDate, setEndDate] = useQueryState(
    'analyticsEnd',
    parseAsString.withDefault('')
  );
  const [includeInactiveState, setIncludeInactive] = useQueryState(
    'analyticsIncludeInactive',
    parseAsString.withDefault(includeInactive ? 'true' : '')
  );

  const [datePopoverOpen, setDatePopoverOpen] = useState(false);
  const [providerOpen, setProviderOpen] = useState(false);
  const [typeOpen, setTypeOpen] = useState(false);

  const currentRange: DateRange = {
    from: startDate ? new Date(startDate) : undefined,
    to: endDate ? new Date(endDate) : undefined
  };

  const onDateSelect = (range: DateRange | undefined) => {
    const from = range?.from ? startOfDay(range.from).toISOString() : '';
    const to = range?.to ? endOfDay(range.to).toISOString() : '';
    setStartDate(from);
    setEndDate(to);
  };

  const quickSelect = (days: number) => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - days + 1);
    setStartDate(startOfDay(start).toISOString());
    setEndDate(endOfDay(end).toISOString());
  };

  const onProviderChange = (value: string) => {
    setProvider(value === provider ? '' : value);
    setProviderOpen(false);
  };

  const onTypeChange = (value: string) => {
    setGameType(value === gameType ? '' : value);
    setTypeOpen(false);
  };

  const toggleIncludeInactive = (value: boolean) => {
    setIncludeInactive(value ? 'true' : '');
  };

  const resetFilters = () => {
    setProvider('');
    setGameType('');
    setStartDate('');
    setEndDate('');
    setIncludeInactive('');
  };

  const activeFilters = [provider, gameType, startDate, endDate].filter(
    Boolean
  ).length;

  return (
    <div className='bg-card/80 flex flex-wrap items-center gap-2 rounded-lg border p-3 backdrop-blur'>
      <Popover open={datePopoverOpen} onOpenChange={setDatePopoverOpen}>
        <PopoverTrigger asChild>
          <Button variant='outline' size='sm' className='gap-2 border-dashed'>
            <CalendarIcon className='h-4 w-4' />
            <span className='text-xs font-medium'>
              {currentRange.from || currentRange.to
                ? `${formatDateLabel(currentRange.from)} – ${formatDateLabel(currentRange.to)}`
                : 'Date range'}
            </span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className='w-auto p-0' align='start'>
          <div className='flex flex-col space-y-3 p-3'>
            <div className='flex flex-wrap gap-2'>
              <QuickSelectButton label='Today' onClick={() => quickSelect(1)} />
              <QuickSelectButton
                label='7 days'
                onClick={() => quickSelect(7)}
              />
              <QuickSelectButton
                label='30 days'
                onClick={() => quickSelect(30)}
              />
              <QuickSelectButton
                label='90 days'
                onClick={() => quickSelect(90)}
              />
            </div>
            <Separator />
            <Calendar
              mode='range'
              numberOfMonths={2}
              selected={currentRange}
              onSelect={onDateSelect}
              initialFocus
            />
          </div>
        </PopoverContent>
      </Popover>

      <Popover open={providerOpen} onOpenChange={setProviderOpen}>
        <PopoverTrigger asChild>
          <Button variant='outline' size='sm' className='gap-2 border-dashed'>
            <ListFilter className='h-4 w-4' /> Provider
            {provider ? (
              <Badge variant='secondary' className='rounded-full px-2 text-xs'>
                1
              </Badge>
            ) : null}
          </Button>
        </PopoverTrigger>
        <PopoverContent className='w-64 space-y-3 p-3' align='start'>
          <div className='space-y-1'>
            <p className='text-sm font-semibold'>Providers</p>
            <p className='text-muted-foreground text-xs'>
              Filter analytics to games supplied by a specific provider.
            </p>
          </div>
          <Separator />
          <div className='max-h-60 space-y-1 overflow-y-auto'>
            <Button
              variant={!provider ? 'secondary' : 'ghost'}
              size='sm'
              className='w-full justify-start'
              onClick={() => onProviderChange('')}
            >
              All providers
            </Button>
            {providerOptions.map((option) => (
              <Button
                key={option.value}
                variant={provider === option.value ? 'secondary' : 'ghost'}
                size='sm'
                className='w-full justify-start'
                onClick={() => onProviderChange(option.value)}
              >
                {option.label}
              </Button>
            ))}
          </div>
        </PopoverContent>
      </Popover>

      <Popover open={typeOpen} onOpenChange={setTypeOpen}>
        <PopoverTrigger asChild>
          <Button variant='outline' size='sm' className='gap-2 border-dashed'>
            <Filter className='h-4 w-4' /> Game type
            {gameType ? (
              <Badge variant='secondary' className='rounded-full px-2 text-xs'>
                1
              </Badge>
            ) : null}
          </Button>
        </PopoverTrigger>
        <PopoverContent className='w-56 space-y-3 p-3' align='start'>
          <div className='space-y-1'>
            <p className='text-sm font-semibold'>Game type</p>
            <p className='text-muted-foreground text-xs'>
              Filter analytics by game category.
            </p>
          </div>
          <Separator />
          <div className='space-y-1'>
            <Button
              variant={!gameType ? 'secondary' : 'ghost'}
              size='sm'
              className='w-full justify-start'
              onClick={() => onTypeChange('')}
            >
              All types
            </Button>
            {typeOptions.map((option) => (
              <Button
                key={option.value}
                variant={gameType === option.value ? 'secondary' : 'ghost'}
                size='sm'
                className='w-full justify-start'
                onClick={() => onTypeChange(option.value)}
              >
                {option.label}
              </Button>
            ))}
          </div>
        </PopoverContent>
      </Popover>

      <div className='ml-auto flex items-center gap-3'>
        <div className='bg-muted/40 flex items-center gap-2 rounded-lg border px-3 py-1'>
          <Switch
            id='analytics-include-inactive'
            checked={includeInactiveState === 'true'}
            onCheckedChange={toggleIncludeInactive}
          />
          <Label htmlFor='analytics-include-inactive' className='text-xs'>
            Include inactive games
          </Label>
        </div>

        {activeFilters > 0 ? (
          <Badge variant='outline' className='rounded-full px-3 text-xs'>
            {activeFilters} active filter{activeFilters > 1 ? 's' : ''}
          </Badge>
        ) : null}

        <Button
          variant='ghost'
          size='sm'
          className='text-muted-foreground gap-2'
          onClick={resetFilters}
        >
          <FilterX className='h-4 w-4' /> Reset
        </Button>
      </div>
    </div>
  );
}

function QuickSelectButton({
  label,
  onClick
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <Button variant='outline' size='sm' onClick={onClick}>
      {label}
    </Button>
  );
}

function formatDateLabel(date: Date | undefined) {
  if (!date) return '…';
  return format(date, 'dd MMM yyyy');
}

function startOfDay(date: Date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function endOfDay(date: Date) {
  const copy = new Date(date);
  copy.setHours(23, 59, 59, 999);
  return copy;
}
