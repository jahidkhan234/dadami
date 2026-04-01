'use client';

import { EmptyMuted } from '@/components/empty';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ArrowRight, Loader2, UserX } from 'lucide-react';

interface UserData {
  id: string;
  name: string;
  username: string;
  email: string;
  phone: string | null;
  profileImage: string | null;
  isActive: boolean;
  wallet: {
    balance: number;
    status: string;
    currency: string;
  } | null;
}

interface UserSearchResultProps {
  isSearching: boolean;
  userData: UserData | null;
  onProceedToDeposit: () => void;
}

export default function UserSearchResult({
  isSearching,
  userData,
  onProceedToDeposit
}: UserSearchResultProps) {
  if (isSearching) {
    return (
      <EmptyMuted
        title='Searching...'
        description='Searching for user...'
        icon={<Loader2 className='text-primary h-8 w-8 animate-spin' />}
        showRefreshButton={false}
      />
    );
  }

  if (userData) {
    return (
      <div className='group/wallet h-ful relative flex flex-col justify-between rounded-2xl border border-blue-200 bg-gradient-to-tr from-blue-700 via-blue-900 to-blue-600 p-5 shadow-xl transition-transform duration-150 select-none'>
        {/* WALLET BRAND - TOP LEFT */}
        <div className='flex items-center gap-2'>
          <Avatar className='size-8 rounded-full border-2 border-white/20 bg-white'>
            <AvatarImage
              src={userData.profileImage || ''}
              alt={userData.name}
            />
            <AvatarFallback className='bg-primary/10 text-primary text-sm'>
              {userData.name.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>

          <span className='text-lg font-semibold tracking-widest text-blue-100 uppercase'>
            @{userData.username}
          </span>
        </div>
        {/* BALANCE */}
        <div className='mt-3'>
          <div className='text-xs tracking-wide text-slate-200/60 uppercase'>
            Balance
          </div>
          <div className='font-mono text-2xl font-bold tracking-tight text-white'>
            {userData.wallet?.currency}{' '}
            {userData.wallet?.balance.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
          </div>
          {userData.phone && (
            <p className='text-muted-foreground text-xs'>{userData.phone}</p>
          )}
        </div>
        {/* USER NAME AND WALLET STATUS */}
        <div className='mt-4 flex flex-wrap items-center gap-2'>
          <div>
            <span className='block text-xs text-slate-100/60'>
              {userData.email}
            </span>
            <span className='block max-w-[168px] truncate text-base font-medium text-white'>
              {userData.name}
            </span>
          </div>
        </div>
        {/* OVERLAY: HOVER to "View Wallet" CTA */}
        <span className='pointer-events-none absolute inset-0 z-10 block rounded-2xl transition-colors duration-200 group-hover/wallet:bg-blue-700/10' />

        <Button
          onClick={(e) => {
            e.preventDefault();
            onProceedToDeposit();
          }}
          className='text-primary-foreground absolute right-5 bottom-10 size-10 w-fit rounded-full bg-green-600 hover:bg-green-600/90'
          disabled={!userData.isActive}
        >
          Deposit <ArrowRight className='size-4' />
        </Button>
      </div>
    );
  }

  return (
    <EmptyMuted
      title='User Not Found'
      description='No user found with the provided information. Please check and try again.'
      icon={<UserX className='text-destructive h-8 w-8' />}
      showRefreshButton={false}
    />
  );
}
