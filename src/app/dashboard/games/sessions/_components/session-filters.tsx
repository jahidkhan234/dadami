'use client';

import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from '@/components/ui/command';
import { Checkbox } from '@/components/ui/checkbox';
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
import {
  CalendarIcon,
  Filter,
  FilterX,
  ListFilter,
  Search
} from 'lucide-react';

import type { SessionStatusFilter } from './session-types';

const STATUS_OPTIONS: { label: string; value: SessionStatusFilter }[] = [
  { label: 'Active', value: 'active' },
  { label: 'Completed', value: 'completed' },
  { label: 'Timeout', value: 'timeout' },
  { label: 'Terminated', value: 'terminated' },
  { label: 'Archived', value: 'archived' }
];

interface SessionFiltersProps {
  gameOptions: Option[];
  recentPlayers: Option[];
}

export function SessionFilters({
  gameOptions,
  recentPlayers
}: SessionFiltersProps) {
  const [statusFilter, setStatusFilter] = useQueryState(
    'sessionStatus',
    parseAsArrayOf(parseAsString, ',').withDefault([])
  );
  const [gameFilter, setGameFilter] = useQueryState(
    'sessionGame',
    parseAsString.withDefault('')
  );
  const [playerFilter, setPlayerFilter] = useQueryState(
    'sessionPlayer',
    parseAsString.withDefault('')
  );
  const [dateFrom, setDateFrom] = useQueryState(
    'sessionDateFrom',
    parseAsString.withDefault('')
  );
  const [dateTo, setDateTo] = useQueryState(
    'sessionDateTo',
    parseAsString.withDefault('')
  );
  const [, setPage] = useQueryState('page', parseAsInteger.withDefault(1));

  const [isStatusOpen, setStatusOpen] = useState(false);
  const [isGameOpen, setGameOpen] = useState(false);
  const [isPlayerOpen, setPlayerOpen] = useState(false);
  const [isDateOpen, setDateOpen] = useState(false);

  const debouncedPlayerChange = useDebouncedCallback((value: string) => {
    setPlayerFilter(value);
    setPage(1);
  }, 400);

  const statusSet = useMemo(
    () => new Set(statusFilter as string[]),
    [statusFilter]
  );

  const onStatusToggle = (value: SessionStatusFilter, checked: boolean) => {
    const current = statusFilter as string[];
    const next = checked
      ? Array.from(new Set([...current, value]))
      : current.filter((item) => item !== value);
    setStatusFilter(next);
    setPage(1);
  };

  const onGameSelect = (value: string) => {
    setGameFilter(value === gameFilter ? '' : value);
    setPage(1);
    setGameOpen(false);
  };

  const onPlayerSelect = (value: string) => {
    setPlayerFilter(value);
    setPage(1);
    setPlayerOpen(false);
  };

  const dateRange: DateRange = {
    from: dateFrom ? new Date(Number(dateFrom)) : undefined,
    to: dateTo ? new Date(Number(dateTo)) : undefined
  };

  const onDateChange = (range: DateRange | undefined) => {
    const fromValue = range?.from?.getTime().toString() ?? '';
    const toValue = range?.to?.getTime().toString() ?? '';
    setDateFrom(fromValue);
    setDateTo(toValue);
    setDateOpen(false);
    setPage(1);
  };

  const resetFilters = () => {
    setStatusFilter([]);
    setGameFilter('');
    setPlayerFilter('');
    setDateFrom('');
    setDateTo('');
    setPage(1);
  };

  const activeFiltersCount = [
    statusSet.size,
    gameFilter ? 1 : 0,
    playerFilter ? 1 : 0,
    dateRange.from || dateRange.to ? 1 : 0
  ].reduce((sum, current) => sum + (current ? 1 : 0), 0);

  return (
    <div className='bg-card/80 flex flex-wrap items-center gap-2 rounded-lg border p-3 backdrop-blur'>
      <Popover open={isStatusOpen} onOpenChange={setStatusOpen}>
        <PopoverTrigger asChild>
          <Button variant='outline' size='sm' className='gap-2 border-dashed'>
            <Filter className='h-4 w-4' /> Status
            {statusSet.size > 0 ? (
              <Badge variant='secondary' className='rounded-full px-2 text-xs'>
                {statusSet.size}
              </Badge>
            ) : null}
          </Button>
        </PopoverTrigger>
        <PopoverContent className='w-56 space-y-3 p-3' align='start'>
          <div className='space-y-1'>
            <p className='text-sm font-semibold'>Status</p>
            <p className='text-muted-foreground text-xs'>
              Filter sessions by lifecycle
            </p>
          </div>
          <Separator />
          <div className='space-y-2'>
            {STATUS_OPTIONS.map((status) => (
              <label
                key={status.value}
                className='flex cursor-pointer items-center gap-2 text-sm'
              >
                <Checkbox
                  checked={statusSet.has(status.value)}
                  onCheckedChange={(checked) =>
                    onStatusToggle(status.value, Boolean(checked))
                  }
                />
                <span>{status.label}</span>
              </label>
            ))}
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
        <PopoverContent className='w-64 p-0' align='start'>
          <Command>
            <CommandInput placeholder='Search games...' />
            <CommandList>
              <CommandEmpty>No game found.</CommandEmpty>
              <CommandGroup>
                <CommandItem onSelect={() => onGameSelect('')}>
                  All games
                </CommandItem>
                {gameOptions.map((game) => (
                  <CommandItem
                    key={game.value}
                    value={game.label}
                    onSelect={() => onGameSelect(game.value)}
                  >
                    {game.label}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      <Popover open={isPlayerOpen} onOpenChange={setPlayerOpen}>
        <PopoverTrigger asChild>
          <Button variant='outline' size='sm' className='gap-2 border-dashed'>
            <Search className='h-4 w-4' /> Player
            {playerFilter ? (
              <Badge variant='secondary' className='rounded-full px-2 text-xs'>
                1
              </Badge>
            ) : null}
          </Button>
        </PopoverTrigger>
        <PopoverContent className='w-72 space-y-3 p-3' align='start'>
          <div className='space-y-1'>
            <p className='text-sm font-semibold'>Player</p>
            <p className='text-muted-foreground text-xs'>
              Search by name, email, or username.
            </p>
          </div>
          <Separator />
          <Input
            defaultValue={playerFilter}
            onChange={(event) => debouncedPlayerChange(event.target.value)}
            placeholder='Type to search...'
          />
          {recentPlayers.length ? (
            <div className='space-y-2'>
              <Label className='text-muted-foreground text-xs'>
                Recent players
              </Label>
              <div className='flex flex-wrap gap-2'>
                {recentPlayers.map((player) => (
                  <Button
                    key={player.value}
                    variant={
                      playerFilter === player.value ? 'secondary' : 'ghost'
                    }
                    size='sm'
                    className='border'
                    onClick={() => onPlayerSelect(player.value)}
                  >
                    {player.label}
                  </Button>
                ))}
              </div>
            </div>
          ) : null}
        </PopoverContent>
      </Popover>

      <Popover open={isDateOpen} onOpenChange={setDateOpen}>
        <PopoverTrigger asChild>
          <Button variant='outline' size='sm' className='gap-2 border-dashed'>
            <CalendarIcon className='h-4 w-4' />
            <span className='text-xs font-medium'>
              {dateRange.from || dateRange.to
                ? `${dateRange.from ? format(dateRange.from, 'PP') : '...'} – ${
                    dateRange.to ? format(dateRange.to, 'PP') : '...'
                  }`
                : 'Date range'}
            </span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className='w-auto p-0' align='start'>
          <Calendar
            mode='range'
            numberOfMonths={2}
            selected={dateRange}
            onSelect={onDateChange}
          />
        </PopoverContent>
      </Popover>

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
          onClick={resetFilters}
        >
          <FilterX className='h-4 w-4' /> Reset
        </Button>
      </div>
    </div>
  );
}
