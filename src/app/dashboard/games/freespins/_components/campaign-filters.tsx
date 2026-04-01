'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useDebouncedCallback } from '@/hooks/use-debounced-callback';
import { Option } from '@/types/data-table';
import {
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  useQueryState
} from 'nuqs';
import { DateRange } from 'react-day-picker';
import { format } from 'date-fns';

import { Badge } from '@/components/ui/badge';
import {
  CalendarIcon,
  Filter,
  FilterX,
  ListFilter,
  PlusCircle
} from 'lucide-react';

const STATUS_OPTIONS: Option[] = [
  { label: 'Active', value: 'active' },
  { label: 'Completed', value: 'completed' },
  { label: 'Expired', value: 'expired' },
  { label: 'Cancelled', value: 'cancelled' }
];

interface CampaignFiltersProps {
  gameOptions: Option[];
}

export function CampaignFilters({ gameOptions }: CampaignFiltersProps) {
  const [statusFilter, setStatusFilter] = useQueryState(
    'campaignStatus',
    parseAsArrayOf(parseAsString, ',').withDefault([])
  );
  const [gameFilter, setGameFilter] = useQueryState(
    'campaignGame',
    parseAsString.withDefault('')
  );
  const [playerFilter, setPlayerFilter] = useQueryState(
    'campaignPlayer',
    parseAsString.withDefault('')
  );
  const [createdFrom, setCreatedFrom] = useQueryState(
    'campaignCreatedFrom',
    parseAsString.withDefault('')
  );
  const [createdTo, setCreatedTo] = useQueryState(
    'campaignCreatedTo',
    parseAsString.withDefault('')
  );
  const [validFrom, setValidFrom] = useQueryState(
    'campaignValidFrom',
    parseAsString.withDefault('')
  );
  const [validTo, setValidTo] = useQueryState(
    'campaignValidTo',
    parseAsString.withDefault('')
  );
  const [, setPage] = useQueryState('page', parseAsInteger.withDefault(1));

  const [isFilterOpen, setFilterOpen] = useState(false);
  const [isGameOpen, setGameOpen] = useState(false);
  const [isCreatedOpen, setCreatedOpen] = useState(false);
  const [isValidOpen, setValidOpen] = useState(false);

  const debouncedPlayerChange = useDebouncedCallback((value: string) => {
    setPlayerFilter(value);
    setPage(1);
  }, 400);

  const handleStatusToggle = (value: string, checked: boolean) => {
    const current = Array.isArray(statusFilter) ? statusFilter : [];
    const next = checked
      ? Array.from(new Set([...current, value]))
      : current.filter((item) => item !== value);
    setStatusFilter(next);
    setPage(1);
  };

  const handleGameSelect = (value: string) => {
    setGameFilter(value === gameFilter ? '' : value);
    setGameOpen(false);
    setPage(1);
  };

  const handleDateRangeChange = (
    range: DateRange | undefined,
    type: 'created' | 'valid'
  ) => {
    const fromValue = range?.from?.getTime().toString() ?? '';
    const toValue = range?.to?.getTime().toString() ?? '';

    if (type === 'created') {
      setCreatedFrom(fromValue);
      setCreatedTo(toValue);
      setCreatedOpen(false);
    } else {
      setValidFrom(fromValue);
      setValidTo(toValue);
      setValidOpen(false);
    }

    setPage(1);
  };

  const createdRange: DateRange = {
    from: createdFrom ? new Date(Number(createdFrom)) : undefined,
    to: createdTo ? new Date(Number(createdTo)) : undefined
  };

  const validRange: DateRange = {
    from: validFrom ? new Date(Number(validFrom)) : undefined,
    to: validTo ? new Date(Number(validTo)) : undefined
  };

  const handleReset = () => {
    setStatusFilter([]);
    setGameFilter('');
    setPlayerFilter('');
    setCreatedFrom('');
    setCreatedTo('');
    setValidFrom('');
    setValidTo('');
    setPage(1);
  };

  const activeFiltersCount = [
    statusFilter.length,
    gameFilter ? 1 : 0,
    playerFilter ? 1 : 0,
    createdFrom || createdTo ? 1 : 0,
    validFrom || validTo ? 1 : 0
  ].reduce((acc, count) => acc + (count ? 1 : 0), 0);

  return (
    <div className='bg-card flex flex-wrap items-center gap-2 rounded-lg border p-3'>
      <Popover open={isFilterOpen} onOpenChange={setFilterOpen}>
        <PopoverTrigger asChild>
          <Button variant='outline' size='sm' className='gap-2 border-dashed'>
            <Filter className='h-4 w-4' /> Status
            {statusFilter.length > 0 ? (
              <Badge variant='secondary' className='rounded-full px-2 text-xs'>
                {statusFilter.length}
              </Badge>
            ) : null}
          </Button>
        </PopoverTrigger>
        <PopoverContent className='w-56 space-y-3 p-3' align='start'>
          <div className='space-y-1'>
            <p className='text-sm font-semibold'>Status</p>
            <p className='text-muted-foreground text-xs'>
              Filter campaigns by current state
            </p>
          </div>
          <Separator />
          <div className='space-y-2'>
            {STATUS_OPTIONS.map((status) => {
              const checked = (statusFilter as string[]).includes(status.value);
              return (
                <label
                  key={status.value}
                  className='flex cursor-pointer items-center gap-2 text-sm'
                >
                  <Checkbox
                    checked={checked}
                    onCheckedChange={(value) =>
                      handleStatusToggle(status.value, Boolean(value))
                    }
                  />
                  <span>{status.label}</span>
                </label>
              );
            })}
          </div>
        </PopoverContent>
      </Popover>

      <Popover open={isGameOpen} onOpenChange={setGameOpen}>
        <PopoverTrigger asChild>
          <Button variant='outline' size='sm' className='gap-2 border-dashed'>
            <ListFilter className='h-4 w-4' /> Game
            {gameFilter ? (
              <Badge variant='secondary' className='rounded-full px-2 text-xs'>
                1
              </Badge>
            ) : null}
          </Button>
        </PopoverTrigger>
        <PopoverContent className='w-64 space-y-3 p-3' align='start'>
          <div className='space-y-1'>
            <p className='text-sm font-semibold'>Select game</p>
            <p className='text-muted-foreground text-xs'>
              Show campaigns by game title
            </p>
          </div>
          <Separator />
          <div className='space-y-2'>
            <Button
              variant='ghost'
              size='sm'
              className='w-full justify-start text-left'
              onClick={() => handleGameSelect('')}
            >
              All games
            </Button>
            <div className='max-h-60 space-y-1 overflow-y-auto'>
              {gameOptions.map((game) => (
                <Button
                  key={game.value}
                  variant={gameFilter === game.value ? 'secondary' : 'ghost'}
                  size='sm'
                  className='w-full justify-start text-left'
                  onClick={() => handleGameSelect(game.value)}
                >
                  <span className='font-medium'>{game.label}</span>
                </Button>
              ))}
            </div>
          </div>
        </PopoverContent>
      </Popover>

      <div className='flex items-center gap-2'>
        <Label htmlFor='playerSearch' className='sr-only'>
          Player search
        </Label>
        <Input
          id='playerSearch'
          defaultValue={playerFilter}
          onChange={(event) => debouncedPlayerChange(event.target.value)}
          placeholder='Search player...'
          className='h-9 w-48'
        />
      </div>

      <DateRangeFilter
        label='Created range'
        open={isCreatedOpen}
        onOpenChange={setCreatedOpen}
        range={createdRange}
        onChange={(range) => handleDateRangeChange(range, 'created')}
      />

      <DateRangeFilter
        label='Valid until'
        open={isValidOpen}
        onOpenChange={setValidOpen}
        range={validRange}
        onChange={(range) => handleDateRangeChange(range, 'valid')}
      />

      <div className='ml-auto flex items-center gap-2'>
        {activeFiltersCount > 0 ? (
          <Badge variant='outline' className='rounded-full px-3 text-xs'>
            {activeFiltersCount} active filter
            {activeFiltersCount > 1 ? 's' : ''}
          </Badge>
        ) : null}
        <Button
          variant='ghost'
          size='sm'
          className='text-muted-foreground gap-2'
          onClick={handleReset}
        >
          <FilterX className='h-4 w-4' /> Reset
        </Button>
      </div>
    </div>
  );
}

function DateRangeFilter({
  label,
  range,
  onChange,
  open,
  onOpenChange
}: {
  label: string;
  range: DateRange;
  onChange: (range: DateRange | undefined) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const hasSelection = Boolean(range.from || range.to);
  const displayLabel = hasSelection
    ? `${range.from ? format(range.from, 'PPP') : '...'} – ${range.to ? format(range.to, 'PPP') : '...'}`
    : label;

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button variant='outline' size='sm' className='gap-2 border-dashed'>
          <CalendarIcon className='h-4 w-4' />
          <span className='text-xs font-medium'>{displayLabel}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-auto p-0' align='start'>
        <Calendar
          mode='range'
          selected={range}
          numberOfMonths={2}
          onSelect={onChange}
        />
      </PopoverContent>
    </Popover>
  );
}
