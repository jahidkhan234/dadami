'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import type { Channel } from '@prisma/client';
import { Briefcase, Store, User } from 'lucide-react';
import {
  MobileBankingType,
  PROVIDER_LABELS,
  PROVIDER_THEMES,
  PROVIDER_TYPE_MAP
} from './lib/types';

interface TransactionTypeModalProps {
  isOpen: boolean;
  onClose: () => void;
  provider: Channel;
  onSelect: (type: MobileBankingType) => void;
}

export function TransactionTypeModal({
  isOpen,
  onClose,
  provider,
  onSelect
}: TransactionTypeModalProps) {
  const types = PROVIDER_TYPE_MAP[provider];
  const theme = PROVIDER_THEMES[provider];

  const getIcon = (type: MobileBankingType) => {
    switch (type) {
      case MobileBankingType.PERSONAL:
        return <User className='size-6' />;
      case MobileBankingType.AGENT:
        return <Store className='size-6' />;
      case MobileBankingType.MERCHANT:
        return <Briefcase className='size-6' />;
    }
  };

  const getLabel = (type: MobileBankingType) => {
    switch (type) {
      case MobileBankingType.PERSONAL:
        return 'Send Money';
      case MobileBankingType.AGENT:
        return 'Cash Out';
      case MobileBankingType.MERCHANT:
        return 'Payment';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle className='text-center text-xl font-bold'>
            Select {PROVIDER_LABELS[provider]} Service
          </DialogTitle>
        </DialogHeader>
        <div className='grid gap-4 py-4'>
          {types.map((type) => (
            <Button
              key={type}
              variant='outline'
              className={cn(
                'h-20 justify-start gap-4 text-lg font-medium transition-all hover:scale-[1.02]',
                'hover:bg-accent border-2',
                theme.color,
                theme.border
              )}
              onClick={() => onSelect(type)}
            >
              <div className={cn('rounded-full p-2 text-white', theme.bg)}>
                {getIcon(type)}
              </div>
              <div className='flex flex-col items-start'>
                <span>{getLabel(type)}</span>
                <span className='text-muted-foreground text-xs font-normal'>
                  {type === MobileBankingType.PERSONAL
                    ? 'Personal Account'
                    : type === MobileBankingType.AGENT
                      ? 'Agent Point'
                      : 'Merchant Payment'}
                </span>
              </div>
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
