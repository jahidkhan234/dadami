'use client';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput
} from '@/components/ui/input-group';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Channel, TransactionStatus, TransactionType } from '@prisma/client';
import { format } from 'date-fns';
import {
  CalendarIcon,
  FilterIcon,
  Loader2,
  RefreshCcwIcon,
  X
} from 'lucide-react';

interface TransactionFiltersProps {
  onRefresh: () => void;
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  statusFilter: string;
  setStatusFilter: (value: string) => void;
  typeFilter: string;
  setTypeFilter: (value: string) => void;
  channelFilter: string;
  setChannelFilter: (value: string) => void;
  selectedDate: Date | undefined;
  setSelectedDate: (date: Date | undefined) => void;
  isCalendarOpen: boolean;
  setIsCalendarOpen: (open: boolean) => void;
  loading: boolean;
  onSearch: () => void;
  onClearFilters: () => void;
  totalItems: number;
}

export default function TransactionFilters({
  onRefresh,
  searchTerm,
  setSearchTerm,
  statusFilter,
  setStatusFilter,
  typeFilter,
  setTypeFilter,
  channelFilter,
  setChannelFilter,
  selectedDate,
  setSelectedDate,
  isCalendarOpen,
  setIsCalendarOpen,
  loading,
  onSearch,
  onClearFilters,
  totalItems
}: TransactionFiltersProps) {
  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    setIsCalendarOpen(false);
  };

  const hasActiveFilters =
    searchTerm ||
    statusFilter !== 'ALL' ||
    typeFilter !== 'ALL' ||
    channelFilter !== 'ALL' ||
    selectedDate;

  return (
    <div className='sticky top-0 z-50 rounded-xl bg-white/50 backdrop-blur-sm'>
      <div className='border-border space-y-1.5 rounded-lg border p-1 py-2 shadow'>
        <div className='flex items-center gap-2'>
          <div className='text-card-foreground text-sm font-medium'>
            Transaction Filters
          </div>
          <FilterIcon className='size-4' />
          <button
            className='flex size-5 w-fit items-center justify-center rounded-sm border p-1'
            onClick={onRefresh}
          >
            <RefreshCcwIcon
              className={`size-3 ${loading ? 'animate-spin' : ''}`}
            />
          </button>
        </div>

        <div className='space-y-4'>
          {/* Status, Type, Channel and Date Filters */}
          <div className='flex flex-wrap gap-1.5'>
            <div className='space-y-2'>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className='max-h-8 gap-0.5 px-2 text-xs'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='ALL'>All Status</SelectItem>
                  {Object.keys(TransactionStatus).map((status) => (
                    <SelectItem key={status} value={status}>
                      {status.replace(/_/g, ' ').toLowerCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className='space-y-2'>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className='max-h-8 gap-0.5 px-2 text-xs'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='ALL'>All Types</SelectItem>
                  {Object.keys(TransactionType).map((type) => (
                    <SelectItem key={type} value={type}>
                      {type.replace(/_/g, ' ').toLowerCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className='space-y-2'>
              <Select value={channelFilter} onValueChange={setChannelFilter}>
                <SelectTrigger className='max-h-8 gap-0.5 px-2 text-xs'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='ALL'>All Channels</SelectItem>
                  {Object.keys(Channel).map((channel) => (
                    <SelectItem key={channel} value={channel}>
                      {channel.replace(/_/g, ' ').toLowerCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className='space-y-2'>
              <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant='outline'
                    size='sm'
                    className='flex h-8 w-fit items-center justify-center p-2 text-left text-xs font-normal'
                  >
                    {!selectedDate && <CalendarIcon className='size-4' />}
                    {selectedDate && format(selectedDate, 'MMM dd, yyyy')}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className='w-auto p-0' align='start'>
                  <Calendar
                    mode='single'
                    selected={selectedDate}
                    onSelect={handleDateSelect}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Clear Filters */}
            {hasActiveFilters && (
              <div>
                <Button
                  onClick={onClearFilters}
                  variant='outline'
                  size='sm'
                  className='p-2 text-xs'
                >
                  <X className='mr-1 size-3' />
                  Clear
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className='mt-2'>
        <InputGroup className='h-12 rounded-full px-2'>
          <InputGroupInput
            placeholder='Search Trx ID or Reference ID'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className='text'
          />
          <InputGroupAddon align='inline-end'>
            <InputGroupButton
              variant='secondary'
              size='sm'
              onClick={onSearch}
              disabled={loading}
            >
              {loading ? (
                <Loader2 className='h-4 w-4 animate-spin' />
              ) : (
                'Search'
              )}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </div>

      <div className='text-card-foreground mt-1 text-sm font-medium'>
        Showing{' '}
        {totalItems > 0 ? ` ${totalItems} transactions` : 'No transactions'}
      </div>
    </div>
  );
}
