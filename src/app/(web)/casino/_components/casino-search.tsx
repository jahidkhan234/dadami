'use client';

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput
} from '@/components/ui/input-group';
import { SearchIcon, XIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, useEffect, useState, useTransition } from 'react';

export default function CasinoSearch() {
  const t = useTranslations('BettingHomePage');
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const searchQuery = searchParams.get('search') ?? '';
  const [value, setValue] = useState(searchQuery);

  useEffect(() => {
    setValue(searchQuery);
  }, [searchQuery]);

  const commitSearch = (nextValue: string) => {
    startTransition(() => {
      const params = new URLSearchParams(searchParams.toString());

      if (nextValue.length) {
        params.set('search', nextValue);
      } else {
        params.delete('search');
      }

      const queryString = params.toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false
      });
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedValue = value.trim().replace(/\s+/g, ' ');
    setValue(normalizedValue);
    commitSearch(normalizedValue);
  };

  const handleClear = () => {
    setValue('');
    commitSearch('');
  };

  return (
    <section className='px-4 py-1'>
      <div className='container mx-auto'>
        <form
          role='search'
          className='flex w-full justify-center'
          aria-label='Site search'
          onSubmit={handleSubmit}
          aria-busy={isPending}
        >
          <InputGroup className='focus-within: h-auto w-full max-w-3xl items-center gap-0 rounded-full border border-transparent bg-[#0f2a24]/70 px-2 py-0 shadow-xs backdrop-blur-md transition-[border,box-shadow] focus-within:border-yellow-400 focus-within:shadow-sm'>
            <InputGroupInput
              // type='search'
              name='search'
              placeholder={t('casinoPage.searchPlaceholder')}
              inputMode='search'
              autoComplete='off'
              className='placeholder:text-muted-foreground/60 h-11 rounded-full border-0 bg-transparent px-2 text-sm font-medium tracking-tight text-white focus-visible:ring-0'
              value={value}
              onChange={(event) => setValue(event.target.value)}
            />
            <InputGroupAddon align='inline-end' className='gap-1 pr-1'>
              {value ? (
                <InputGroupButton
                  type='button'
                  size='sm'
                  variant='ghost'
                  className='h-8 w-8 rounded-full px-0 text-sm font-semibold text-yellow-200 transition-transform hover:-translate-y-px hover:text-yellow-100 focus-visible:ring-yellow-400/40 active:translate-y-px'
                  onClick={handleClear}
                  disabled={isPending}
                >
                  <span className='sr-only'>{t('casinoPage.clearSearch')}</span>
                  <XIcon className='size-4' aria-hidden='true' />
                </InputGroupButton>
              ) : null}
              <InputGroupButton
                type='submit'
                size='sm'
                variant='ghost'
                className='h-8 w-8 rounded-full bg-yellow-300 px-4 text-sm font-semibold text-gray-900 shadow-sm transition-transform hover:-translate-y-px hover:bg-yellow-400 focus-visible:ring-yellow-400/40 active:translate-y-px'
                disabled={isPending}
              >
                <SearchIcon className='size-4' aria-hidden='true' />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </form>
      </div>
    </section>
  );
}
