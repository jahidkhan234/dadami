'use client';

import { Button } from '@/components/ui/button';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput
} from '@/components/ui/input-group';
import { Loader2, Search, XIcon } from 'lucide-react';
import { useState } from 'react';

interface SearchFormProps {
  onSearch: (searchTerm: string) => void;
  isSearching: boolean;
  onReset: () => void;
  searchPerformed: boolean;
}

export default function SearchForm({
  onSearch,
  isSearching,
  onReset,
  searchPerformed
}: SearchFormProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = () => {
    if (searchTerm.trim()) {
      onSearch(searchTerm.trim());
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleReset = () => {
    setSearchTerm('');
    onReset();
  };

  return (
    <div className='space-y-1'>
      <div className='flex items-end justify-between space-y-1'>
        {searchPerformed && (
          <Button
            onClick={handleReset}
            variant='outline'
            size='sm'
            className='border-border text-foreground hover:bg-accent hover:text-accent-foreground bg-transparent'
          >
            <XIcon className='h-4 w-4' />
          </Button>
        )}
        <div className='flex gap-1'>
          <label className='text-foreground text-sm font-medium'>
            Search User
          </label>
          <p className='text-muted-foreground text-sm'>
            Enter username to find a user
          </p>
        </div>
      </div>

      <div className='mt-2 flex gap-2'>
        <InputGroup className='h-14 flex-1 rounded-full pr-4 pl-2 has-[[data-slot=input-group-control]:focus-visible]:ring-3 has-[[data-slot=input-group-control]:focus-visible]:ring-green-200'>
          <InputGroupInput
            placeholder='username , email or phone'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={isSearching}
            className='text-lg text-black placeholder-black'
          />
          <InputGroupAddon align='inline-end'>
            <InputGroupButton
              variant='secondary'
              onClick={handleSearch}
              disabled={isSearching || !searchTerm.trim()}
              className='size-8 rounded-full bg-green-500 text-white hover:bg-green-400'
            >
              {isSearching ? (
                <>
                  <Loader2 className='h-4 w-4 animate-spin' />
                </>
              ) : (
                <>
                  <Search className='size-5' />
                </>
              )}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </div>
    </div>
  );
}
