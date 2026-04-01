'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SignupBonusType } from '@prisma/client';
import { Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';

type SignupBonusSelectorProps = {
  currentBonus: SignupBonusType;
  hasDeposited: boolean;
  onUpdate: (formData: FormData) => Promise<void>;
};

export function SignupBonusSelector({
  currentBonus,
  hasDeposited,
  onUpdate
}: SignupBonusSelectorProps) {
  const t = useTranslations('BettingHomePage');
  const [selectedBonus, setSelectedBonus] =
    useState<SignupBonusType>(currentBonus);
  const [promoCode, setPromoCode] = useState('');
  const [isPending, startTransition] = useTransition();

  const handleSubmit = async () => {
    if (hasDeposited) {
      toast.error('Cannot change bonus after deposit');
      return;
    }

    const formData = new FormData();
    formData.set('signupBonus', selectedBonus);
    if (promoCode.trim()) {
      formData.set('promoCode', promoCode.trim());
    }

    startTransition(async () => {
      try {
        await onUpdate(formData);
        toast.success('Bonus preference updated successfully');
      } catch (error) {
        toast.error('Failed to update bonus preference');
      }
    });
  };

  const bonusOptions = [
    {
      value: 'SPORTSBOOK' as SignupBonusType,
      label: '🏆 Sportsbook Bonus',
      description: '100% up to 12,000 BDT',
      terms: 'Min 1.40 odds, 5 live events multi bet required within 7 days',
      color: 'blue'
    },
    {
      value: 'CASINO' as SignupBonusType,
      label: '🎰 Casino Bonus',
      description: '100% up to 12,000 BDT',
      terms: '35x wagering within 72 hours, max bet 416 BDT per wager',
      color: 'purple'
    },
    {
      value: 'NONE' as SignupBonusType,
      label: '❌ No Bonus',
      description: 'Deposit without bonus',
      terms: 'No wagering requirements',
      color: 'gray'
    }
  ];

  return (
    <div className='rounded-xl border border-amber-500/20 bg-gradient-to-br from-amber-950/20 to-transparent p-4'>
      <div className='mb-4 flex items-center justify-between'>
        <h3 className='text-lg font-semibold text-white'>
          {t('bonuses.selectBonus')}
        </h3>
        {hasDeposited && (
          <span className='rounded-full bg-red-500/20 px-2 py-1 text-xs text-red-400'>
            Locked after deposit
          </span>
        )}
      </div>

      {!hasDeposited && (
        <p className='mb-4 text-sm text-gray-400'>
          Select your preferred bonus before making your first deposit. You can
          change it anytime before depositing.
        </p>
      )}

      <div className='space-y-3'>
        {bonusOptions.map((option) => {
          const isSelected = selectedBonus === option.value;
          const colorClass =
            option.color === 'blue'
              ? 'border-blue-500 bg-blue-900/30'
              : option.color === 'purple'
                ? 'border-purple-500 bg-purple-900/30'
                : 'border-gray-500 bg-gray-900/30';
          const hoverClass =
            option.color === 'blue'
              ? 'hover:border-blue-500/50'
              : option.color === 'purple'
                ? 'hover:border-purple-500/50'
                : 'hover:border-gray-500/50';

          return (
            <label
              key={option.value}
              className={`flex cursor-pointer items-start justify-between rounded-lg border-2 p-3 transition-all ${
                isSelected
                  ? colorClass
                  : `border-gray-700 bg-gray-900/20 ${!hasDeposited ? hoverClass : 'opacity-60'}`
              } ${hasDeposited ? 'cursor-not-allowed' : ''}`}
            >
              <div className='flex items-start space-x-3'>
                <input
                  type='radio'
                  name='signupBonus'
                  value={option.value}
                  checked={isSelected}
                  onChange={() =>
                    !hasDeposited && setSelectedBonus(option.value)
                  }
                  disabled={hasDeposited}
                  className={`mt-1 h-4 w-4 accent-${option.color}-500`}
                />
                <div>
                  <p className='font-semibold text-white'>{option.label}</p>
                  <p className='text-sm text-gray-300'>{option.description}</p>
                  <p className='mt-1 text-xs text-gray-500'>{option.terms}</p>
                </div>
              </div>
              {option.value !== 'NONE' && (
                <span
                  className={`rounded-full bg-${option.color}-500/20 px-2 py-1 text-xs font-bold text-${option.color}-300`}
                >
                  100%
                </span>
              )}
            </label>
          );
        })}
      </div>

      {/* Promo Code Section */}
      {!hasDeposited && (
        <div className='mt-4 space-y-2'>
          <label className='text-sm font-medium text-gray-300'>
            Promo Code (Optional)
          </label>
          <Input
            placeholder='Enter promo code'
            value={promoCode}
            onChange={(e) => setPromoCode(e.target.value)}
            className='border-gray-700 bg-gray-900/50 text-white placeholder:text-gray-500'
          />
        </div>
      )}

      {/* Save Button */}
      {!hasDeposited && selectedBonus !== currentBonus && (
        <Button
          onClick={handleSubmit}
          disabled={isPending}
          className='mt-4 w-full bg-amber-600 hover:bg-amber-700'
        >
          {isPending ? (
            <>
              <Loader2 className='mr-2 h-4 w-4 animate-spin' />
              Saving...
            </>
          ) : (
            'Update Bonus Preference'
          )}
        </Button>
      )}

      {/* Current Status */}
      <div className='mt-4 rounded-lg bg-gray-900/50 p-3'>
        <p className='text-sm text-gray-400'>
          Current Selection:{' '}
          <span className='font-semibold text-white'>
            {currentBonus === 'SPORTSBOOK'
              ? '🏆 Sportsbook Bonus'
              : currentBonus === 'CASINO'
                ? '🎰 Casino Bonus'
                : '❌ No Bonus'}
          </span>
        </p>
      </div>
    </div>
  );
}
