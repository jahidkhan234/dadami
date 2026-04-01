'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  IconCalendar,
  IconEdit,
  IconMail,
  IconPhone,
  IconRefresh,
  IconShield,
  IconShieldCheck,
  IconUser,
  IconWallet
} from '@tabler/icons-react';
import { format } from 'date-fns';
import { useRouter } from 'next/navigation';

type UserProfileWallet = {
  id: string;
  balance: number;
  currency: string;
  totalDeposited: number;
  totalWithdrawn: number;
};

type UserProfileUser = {
  id: string;
  name: string;
  username: string;
  email: string;
  phone: string | null;
  profileImage: string | null;
  isActive: boolean;
  role: string;
  createdAt: Date | string;
};
interface UserProfileHeaderProps {
  user: UserProfileUser;
  wallet?: UserProfileWallet;
}

export const UserProfileHeader: React.FC<UserProfileHeaderProps> = ({
  user,
  wallet
}) => {
  const router = useRouter();

  const toMoney = (v: unknown) => {
    const n = typeof v === 'number' ? v : Number(v);
    return Number.isFinite(n) ? n : 0;
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'AGENT':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'USER':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (isActive: boolean) => {
    return isActive
      ? 'bg-green-100 text-green-800 border-green-200'
      : 'bg-red-100 text-red-800 border-red-200';
  };

  return (
    <div className='w-full overflow-hidden'>
      <div className='p-0'>
        {/* Header Background */}
        <div className='relative h-32 bg-linear-to-r from-blue-500 to-purple-600'>
          <div className='absolute inset-0 bg-black/20' />

          {/* Profile Image */}
          <div className='absolute -bottom-12 left-6'>
            <div className='h-24 w-24 overflow-hidden rounded-full border-4 border-white bg-white shadow-lg'>
              {user.profileImage ? (
                <img
                  src={user.profileImage}
                  alt={user.name}
                  className='h-full w-full object-cover'
                />
              ) : (
                <div className='flex h-full w-full items-center justify-center bg-linear-to-br from-blue-400 to-purple-500'>
                  <IconUser className='h-12 w-12 text-white' />
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className='absolute top-4 right-4 flex gap-2'>
            <Button
              variant='outline'
              size='sm'
              onClick={() => {
                router.refresh();
              }}
            >
              <IconRefresh className='mr-2 h-4 w-4' />
              Refresh
            </Button>

            <Button
              variant='secondary'
              size='sm'
              onClick={() => {
                router.push(`/dashboard/users/${user.id}/edit`);
              }}
              className='bg-white/90 text-gray-900 hover:bg-white'
            >
              <IconEdit className='mr-2 h-4 w-4' />
              Edit
            </Button>
          </div>
        </div>

        {/* User Info */}
        <div className='px-6 py-6'>
          <div className='flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between'>
            {/* Basic Info */}
            <div className='space-y-3'>
              <div className='flex items-center gap-3'>
                <h1 className='text-2xl font-bold text-gray-900'>
                  {user.name}
                </h1>
                <Badge className={getStatusColor(user.isActive)}>
                  {user.isActive ? (
                    <>
                      <IconShieldCheck className='mr-1 h-3 w-3' />
                      Active
                    </>
                  ) : (
                    <>
                      <IconShield className='mr-1 h-3 w-3' />
                      Inactive
                    </>
                  )}
                </Badge>
              </div>

              <div className='flex items-center gap-2 text-gray-600'>
                <span className='text-sm'>@{user.username}</span>
                <span className='text-gray-300'>•</span>
                <Badge className={getRoleColor(user.role)}>{user.role}</Badge>
              </div>

              {/* Contact Info */}
              <div className='grid grid-cols-1 gap-3 text-sm text-gray-600 sm:grid-cols-2'>
                <div className='flex items-center gap-2'>
                  <IconMail className='h-4 w-4 text-gray-400' />
                  <span>{user.email}</span>
                </div>
                {user.phone && (
                  <div className='flex items-center gap-2'>
                    <IconPhone className='h-4 w-4 text-gray-400' />
                    <span>{user.phone}</span>
                  </div>
                )}
                <div className='flex items-center gap-2'>
                  <IconCalendar className='h-4 w-4 text-gray-400' />
                  <span>
                    Joined {format(new Date(user.createdAt), 'MMM dd, yyyy')}
                  </span>
                </div>
              </div>
            </div>

            {/* Wallet Info */}
            {wallet && (
              <div
                className='relative max-w-xs min-w-[320px] overflow-hidden rounded-2xl bg-linear-to-br from-blue-700 via-blue-900 to-cyan-700 p-0 shadow-lg'
                style={{
                  fontFamily: "'Poppins', 'Inter', sans-serif"
                }}
              >
                {/* Wallet Balance & Logo */}
                <div className='flex flex-col px-5 pt-6 pb-3'>
                  <div className='flex items-center justify-between'>
                    <span className='text-xs tracking-wide text-blue-200 uppercase'>
                      Wallet Balance
                    </span>
                    <IconWallet className='h-5 w-5 text-blue-200' />
                  </div>
                  <div className='mt-1 flex items-end gap-2'>
                    <span className='text-3xl font-bold tracking-tight text-white'>
                      {toMoney(wallet.balance).toFixed(2)}
                    </span>
                    <span className='mb-0.5 text-base font-semibold text-blue-200'>
                      {wallet.currency}
                    </span>
                  </div>
                </div>

                {/* Divider */}
                <div className='mx-5 my-1 border-t border-blue-800/60' />

                {/* Card Meta Row */}
                <div className='flex items-center justify-between px-5 pt-1 pb-2'>
                  <div>
                    <div className='text-[10px] tracking-widest text-blue-200/70 uppercase'>
                      CARD HOLDER
                    </div>
                    <div className='max-w-[120px] truncate text-sm font-medium text-white'>
                      {user.name}
                    </div>
                  </div>
                  <div>
                    <div className='text-[10px] tracking-widest text-blue-200/70 uppercase'>
                      Wallet ID
                    </div>
                    <div className='font-mono text-xs tracking-tighter text-white'>
                      {wallet?.id?.slice?.(-8) || '****'}
                    </div>
                  </div>
                </div>

                {/* Meta Stats Strip */}
                <div className='flex justify-between gap-2 px-5 pt-1 pb-4'>
                  <div className='flex-1'>
                    <div className='text-[9px] text-blue-100/60 uppercase'>
                      Deposited
                    </div>
                    <div className='text-xs font-semibold text-green-300'>
                      {toMoney(wallet.totalDeposited).toFixed(2)}{' '}
                      {wallet.currency}
                    </div>
                  </div>
                  <div className='flex-1'>
                    <div className='text-[9px] text-blue-100/60 uppercase'>
                      Withdrawn
                    </div>
                    <div className='text-xs font-semibold text-red-300'>
                      {toMoney(wallet.totalWithdrawn).toFixed(2)}{' '}
                      {wallet.currency}
                    </div>
                  </div>
                  <div className='flex-1'>
                    <div className='text-[9px] text-blue-100/60 uppercase'>
                      Net P/L
                    </div>
                    <div className='text-xs font-semibold text-blue-100'>
                      {(
                        toMoney(wallet.totalDeposited) -
                        toMoney(wallet.totalWithdrawn)
                      ).toFixed(2)}{' '}
                      {wallet.currency}
                    </div>
                  </div>
                </div>

                {/* Subtle ATM icon bg */}
                <div className='pointer-events-none absolute right-0 bottom-0 pr-2 pb-2 opacity-10'>
                  <IconWallet className='h-20 w-20' />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
