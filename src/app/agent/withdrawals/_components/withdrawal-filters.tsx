'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { FilterIcon, Search, X } from 'lucide-react';
import { useState } from 'react';

interface WithdrawalFiltersProps {
  selectedStatus: string;
  selectedChannel: string;
  searchQuery: string;
  onStatusChange: (status: any) => void;
  onChannelChange: (channel: any) => void;
  onSearchChange: (query: string) => void;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function WithdrawalFilters({
  selectedStatus,
  selectedChannel,
  searchQuery,
  onStatusChange,
  onChannelChange,
  onSearchChange,
  isOpen = true,
  onOpenChange
}: WithdrawalFiltersProps) {
  const [localOpen, setLocalOpen] = useState(isOpen);
  const open = onOpenChange ? isOpen : localOpen;
  const setOpen = onOpenChange ? onOpenChange : setLocalOpen;

  const handleReset = () => {
    onStatusChange('ALL');
    onChannelChange('ALL');
    onSearchChange('');
  };

  const hasActiveFilters =
    selectedStatus !== 'ALL' || selectedChannel !== 'ALL' || searchQuery !== '';

  return (
    <div className='space-y-1'>
      <div className='flex flex-1 items-center gap-2'>
        <div className='relative flex-1'>
          <Search className='text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2' />
          <Input
            placeholder='Search by name, phone...'
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className='h-10 w-full pl-10 text-sm'
          />
        </div>
        <Button
          onClick={() => setOpen(!open)}
          className='h-10 px-2 text-right'
          size={'sm'}
          variant={open ? 'default' : 'outline'}
        >
          <span>
            <FilterIcon className='size-4' />
          </span>
        </Button>
      </div>

      {open && (
        <div className='bg-card flex flex-wrap gap-1 rounded-lg border border-yellow-800 p-3'>
          <Select value={selectedStatus} onValueChange={onStatusChange}>
            <SelectTrigger className='h-9 text-sm'>
              <SelectValue placeholder='Filter by status' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='ALL'>All Status</SelectItem>
              <SelectItem value='PENDING'>Pending</SelectItem>
              <SelectItem value='ASSIGNED'>Assigned</SelectItem>
              <SelectItem value='PROCESSING'>Processing</SelectItem>
              <SelectItem value='COMPLETED'>Completed</SelectItem>
              <SelectItem value='DISPUTED'>Disputed</SelectItem>
              <SelectItem value='RESOLVED'>Resolved</SelectItem>
              <SelectItem value='CANCELLED'>Cancelled</SelectItem>
              <SelectItem value='FAILED'>Failed</SelectItem>
            </SelectContent>
          </Select>

          <Select value={selectedChannel} onValueChange={onChannelChange}>
            <SelectTrigger className='h-9 text-sm'>
              <SelectValue placeholder='Filter by channel' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='ALL'>All Channels</SelectItem>
              <SelectItem value='BKASH'>bKash</SelectItem>
              <SelectItem value='NAGAD'>Nagad</SelectItem>
              <SelectItem value='ROCKET'>Rocket</SelectItem>
              <SelectItem value='UPAY'>Upay</SelectItem>
              <SelectItem value='BANK'>Bank Transfer</SelectItem>
              <SelectItem value='BINANCE'>Binance</SelectItem>
              <SelectItem value='CRYPTO'>Crypto</SelectItem>
            </SelectContent>
          </Select>

          {hasActiveFilters && (
            <Button
              variant='outline'
              onClick={handleReset}
              className='h-9 w-fit'
              size={'sm'}
            >
              <X className='h-4 w-4' />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
