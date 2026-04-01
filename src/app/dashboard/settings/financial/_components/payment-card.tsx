'use client';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Currency } from '@prisma/client';
import {
  CheckCircle2,
  Edit2,
  Power,
  QrCode,
  Trash2,
  Wallet
} from 'lucide-react';
import Image from 'next/image';

interface PaymentCardProps {
  id: string;
  name: string;
  description?: string | null;
  network?: string | null;
  walletAddress: string;
  qrCode?: string | null;
  currency: Currency;
  benefits: string[];
  instructions: string[];
  isActive: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onToggleActive: () => void;
}

const currencyColors: Record<
  Currency,
  { bg: string; text: string; border: string }
> = {
  USDT: {
    bg: 'bg-gradient-to-br from-emerald-500 to-teal-600',
    text: 'text-white',
    border: 'border-emerald-400'
  },
  USD: {
    bg: 'bg-gradient-to-br from-green-500 to-emerald-600',
    text: 'text-white',
    border: 'border-green-400'
  },
  BDT: {
    bg: 'bg-gradient-to-br from-red-500 to-rose-600',
    text: 'text-white',
    border: 'border-red-400'
  },
  BTC: {
    bg: 'bg-gradient-to-br from-amber-500 to-orange-600',
    text: 'text-white',
    border: 'border-amber-400'
  },
  ETH: {
    bg: 'bg-gradient-to-br from-blue-500 to-indigo-600',
    text: 'text-white',
    border: 'border-blue-400'
  },
  BNB: {
    bg: 'bg-gradient-to-br from-yellow-500 to-amber-600',
    text: 'text-white',
    border: 'border-yellow-400'
  }
};

export function PaymentCard({
  name,
  description,
  network,
  walletAddress,
  qrCode,
  currency,
  benefits,
  instructions,
  isActive,
  onEdit,
  onDelete,
  onToggleActive
}: PaymentCardProps) {
  const colors = currencyColors[currency] || currencyColors.USDT;

  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-2xl border-2 transition-all duration-300 hover:shadow-xl',
        isActive
          ? `${colors.border} ${colors.bg} shadow-lg shadow-emerald-500/20`
          : 'border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900'
      )}
    >
      {/* Active Badge */}
      {isActive && (
        <div className='absolute top-3 right-3 z-10 flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5 backdrop-blur-sm'>
          <div className='h-2 w-2 animate-pulse rounded-full bg-green-400' />
          <span className='text-xs font-semibold text-white'>Active</span>
        </div>
      )}

      {/* Card Content */}
      <div className='relative p-6'>
        {/* Header */}
        <div className='mb-4 flex items-start justify-between'>
          <div className='flex-1'>
            <div className='mb-1 flex items-center gap-2'>
              <Wallet
                className={cn(
                  'h-5 w-5',
                  isActive ? 'text-white' : 'text-gray-600 dark:text-gray-400'
                )}
              />
              <h3
                className={cn(
                  'text-xl font-bold',
                  isActive ? 'text-white' : 'text-gray-900 dark:text-white'
                )}
              >
                {name}
              </h3>
            </div>
            {description && (
              <p
                className={cn(
                  'text-sm',
                  isActive
                    ? 'text-white/80'
                    : 'text-gray-500 dark:text-gray-400'
                )}
              >
                {description}
              </p>
            )}
            {network && (
              <span
                className={cn(
                  'mt-2 inline-block rounded-full px-3 py-1 text-xs font-medium',
                  isActive
                    ? 'bg-white/20 text-white backdrop-blur-sm'
                    : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                )}
              >
                {network}
              </span>
            )}
          </div>
        </div>

        {/* QR Code */}
        {qrCode && (
          <div className='mb-4 flex justify-center'>
            <div className='relative overflow-hidden rounded-xl border-2 border-white/20 bg-white/10 p-2 backdrop-blur-sm'>
              <Image
                src={qrCode}
                alt={`${name} QR Code`}
                width={120}
                height={120}
                className='rounded-lg object-cover'
                onError={(e) => {
                  // Hide image on error
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
              <div className='pointer-events-none absolute inset-0 flex items-center justify-center'>
                <QrCode className='h-8 w-8 text-white/20' />
              </div>
            </div>
          </div>
        )}

        {/* Wallet Address */}
        <div className='mb-4 rounded-lg bg-black/10 p-3 backdrop-blur-sm'>
          <div className='mb-1 text-xs font-medium text-white/70'>
            Wallet Address
          </div>
          <div className='flex items-center gap-2'>
            <code
              className={cn(
                'flex-1 font-mono text-sm break-all',
                isActive ? 'text-white' : 'text-gray-900 dark:text-white'
              )}
            >
              {walletAddress}
            </code>
          </div>
        </div>

        {/* Benefits */}
        {benefits.length > 0 && (
          <div className='mb-4'>
            <div
              className={cn(
                'mb-2 text-xs font-semibold uppercase',
                isActive ? 'text-white/90' : 'text-gray-600 dark:text-gray-400'
              )}
            >
              Benefits
            </div>
            <div className='flex flex-wrap gap-2'>
              {benefits.slice(0, 3).map((benefit, idx) => (
                <span
                  key={idx}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs',
                    isActive
                      ? 'bg-white/20 text-white backdrop-blur-sm'
                      : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                  )}
                >
                  <CheckCircle2 className='h-3 w-3' />
                  {benefit}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Currency Badge */}
        <div className='mb-4'>
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold',
              isActive
                ? 'bg-white/20 text-white backdrop-blur-sm'
                : 'bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-white'
            )}
          >
            <span className='text-xs'>💎</span>
            {currency}
          </span>
        </div>

        {/* Actions */}
        <div className='flex items-center gap-2 border-t border-white/10 pt-4'>
          <Button
            type='button'
            variant='ghost'
            size='sm'
            onClick={(e) => {
              e.stopPropagation();
              onToggleActive();
            }}
            className={cn(
              'z-10 flex-1 active:scale-95',
              isActive
                ? 'bg-white/20 text-white hover:bg-white/30'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
            )}
          >
            <Power
              className={cn(
                'h-4 w-4',
                isActive ? 'text-green-400' : 'text-gray-500'
              )}
            />
            {isActive ? 'Deactivate' : 'Activate'}
          </Button>
          <Button
            type='button'
            variant='ghost'
            size='sm'
            onClick={() => {
              onEdit();
            }}
            className={cn(
              'z-10 active:scale-95',
              isActive
                ? 'bg-white/20 text-white hover:bg-white/30'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
            )}
          >
            <Edit2 className='h-4 w-4' />
          </Button>
          <Button
            type='button'
            variant='ghost'
            size='sm'
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className={cn(
              'z-10 active:scale-95',
              isActive
                ? 'bg-red-500/20 text-red-200 hover:bg-red-500/30'
                : 'bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/30 dark:text-red-400 dark:hover:bg-red-950/50'
            )}
          >
            <Trash2 className='h-4 w-4' />
          </Button>
        </div>
      </div>

      {/* Shine Effect */}
      <div
        className={cn(
          'absolute inset-0 -z-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100',
          isActive
            ? 'bg-gradient-to-r from-transparent via-white/10 to-transparent'
            : ''
        )}
      />
    </div>
  );
}
