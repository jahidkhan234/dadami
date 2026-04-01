'use client';

import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { useDebouncedCallback } from '@/hooks/use-debounced-callback';
import { Option } from '@/types/data-table';
import { Filter, FilterX, Search } from 'lucide-react';
import { parseAsArrayOf, parseAsString, useQueryState } from 'nuqs';

interface JackpotFiltersProps {
  providerOptions: Option[];
  currencyOptions: Option[];
}

export function JackpotFilters({
  providerOptions,
  currencyOptions
}: JackpotFiltersProps) {
  const [providers, setProviders] = useQueryState(
    'jackpotProviders',
    parseAsArrayOf(parseAsString, ',').withDefault([])
  );
  const [currencies, setCurrencies] = useQueryState(
    'jackpotCurrencies',
    parseAsArrayOf(parseAsString, ',').withDefault([])
  );
  const [searchValue, setSearchValue] = useQueryState(
    'jackpotSearch',
    parseAsString.withDefault('')
  );

  const [providerOpen, setProviderOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const providerSet = new Set(providers as string[]);
  const currencySet = new Set(currencies as string[]);

  const updateSearch = useDebouncedCallback((value: string) => {
    setSearchValue(value);
  }, 400);

  const toggleProvider = (value: string, checked: boolean) => {
    const next = checked
      ? Array.from(new Set([...(providers as string[]), value]))
      : (providers as string[]).filter((provider) => provider !== value);
    setProviders(next);
  };

  const toggleCurrency = (value: string, checked: boolean) => {
    const next = checked
      ? Array.from(new Set([...(currencies as string[]), value]))
      : (currencies as string[]).filter((currency) => currency !== value);
    setCurrencies(next);
  };

  const resetFilters = () => {
    setProviders([]);
    setCurrencies([]);
    setSearchValue('');
  };

  const activeFiltersCount =
    providerSet.size + currencySet.size + (searchValue ? 1 : 0);

  return (
    <div className='bg-card/80 flex flex-wrap items-center gap-2 rounded-lg border p-3 backdrop-blur'>
      <Popover open={providerOpen} onOpenChange={setProviderOpen}>
        <PopoverTrigger asChild>
          <Button variant='outline' size='sm' className='gap-2 border-dashed'>
            <Filter className='h-4 w-4' /> Provider
            {providerSet.size > 0 ? (
              <Badge variant='secondary' className='rounded-full px-2 text-xs'>
                {providerSet.size}
              </Badge>
            ) : null}
          </Button>
        </PopoverTrigger>
        <PopoverContent className='w-64 space-y-3 p-3' align='start'>
          <div className='space-y-1'>
            <p className='text-sm font-semibold'>Providers</p>
            <p className='text-muted-foreground text-xs'>
              Filter jackpots by provider name.
            </p>
          </div>
          <Separator />
          <div className='max-h-60 space-y-2 overflow-y-auto'>
            {providerOptions.map((option) => (
              <label
                key={option.value}
                className='flex cursor-pointer items-center gap-2 text-sm'
              >
                <Checkbox
                  checked={providerSet.has(option.value)}
                  onCheckedChange={(checked) =>
                    toggleProvider(option.value, Boolean(checked))
                  }
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        </PopoverContent>
      </Popover>

      <Popover open={currencyOpen} onOpenChange={setCurrencyOpen}>
        <PopoverTrigger asChild>
          <Button variant='outline' size='sm' className='gap-2 border-dashed'>
            <Filter className='h-4 w-4' /> Currency
            {currencySet.size > 0 ? (
              <Badge variant='secondary' className='rounded-full px-2 text-xs'>
                {currencySet.size}
              </Badge>
            ) : null}
          </Button>
        </PopoverTrigger>
        <PopoverContent className='w-48 space-y-3 p-3' align='start'>
          <div className='space-y-1'>
            <p className='text-sm font-semibold'>Currencies</p>
            <p className='text-muted-foreground text-xs'>
              Show jackpots in specific currencies.
            </p>
          </div>
          <Separator />
          <div className='space-y-2'>
            {currencyOptions.map((option) => (
              <label
                key={option.value}
                className='flex cursor-pointer items-center gap-2 text-sm'
              >
                <Checkbox
                  checked={currencySet.has(option.value)}
                  onCheckedChange={(checked) =>
                    toggleCurrency(option.value, Boolean(checked))
                  }
                />
                <span>{option.value}</span>
              </label>
            ))}
          </div>
        </PopoverContent>
      </Popover>

      <Popover open={searchOpen} onOpenChange={setSearchOpen}>
        <PopoverTrigger asChild>
          <Button variant='outline' size='sm' className='gap-2 border-dashed'>
            <Search className='h-4 w-4' /> Search
            {searchValue ? (
              <Badge variant='secondary' className='rounded-full px-2 text-xs'>
                1
              </Badge>
            ) : null}
          </Button>
        </PopoverTrigger>
        <PopoverContent className='w-72 space-y-3 p-3' align='start'>
          <div className='space-y-1'>
            <p className='text-sm font-semibold'>Search jackpots</p>
            <p className='text-muted-foreground text-xs'>
              Filter by jackpot name or provider.
            </p>
          </div>
          <Separator />
          <Input
            defaultValue={searchValue ?? ''}
            onChange={(event) => updateSearch(event.target.value)}
            placeholder='Search by name or provider...'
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
