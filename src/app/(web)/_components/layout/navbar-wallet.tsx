'use client';

import { Button } from '@/components/ui/button';
import { ArrowLeftIcon, SearchIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Wallet from '../wallet';

interface NavbarWalletProps {
  title?: string;
}

const NavbarWallet = ({ title }: NavbarWalletProps) => {
  const router = useRouter();

  return (
    <div className='bg-[#1F352C] py-3 shadow-md'>
      <div className='container mx-auto px-4'>
        <div className='mb-4 flex items-center justify-between'>
          <Button
            variant='ghost'
            onClick={() => router.back()}
            aria-label='Go back'
            className='rounded-full bg-[#0A2518]/40 p-2 text-white shadow transition-colors hover:bg-[#0A2518]/60'
          >
            <ArrowLeftIcon className='size-5' />
            <span className='sr-only'>Back</span>
          </Button>

          <h1 className='text-xl font-bold tracking-wide text-white'>
            {title}
          </h1>

          <Button
            variant='ghost'
            aria-label='Search'
            className='rounded-full bg-[#0A2518]/40 p-2 text-white shadow transition-colors hover:bg-[#0A2518]/60'
          >
            <SearchIcon className='size-5' />
            <span className='sr-only'>Search</span>
          </Button>
        </div>
        <div className='rounded-xl bg-gradient-to-r from-[#183726]/80 to-[#1F352C]/90 p-4 shadow-inner'>
          <Wallet />
        </div>
      </div>
    </div>
  );
};

export default NavbarWallet;
