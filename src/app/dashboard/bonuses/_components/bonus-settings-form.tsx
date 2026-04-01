'use client';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';

type BonusSettingsFormProps = {
  settings: {
    depositExtraBonusPercent: number;
    cashbackPercent: number;
    cashbackMinAmount: number;
    sportsbookBonusMaxAmount: number;
    sportsbookBonusPercent: number;
    sportsbookMinOdds: number;
    sportsbookRequiredEvents: number;
    sportsbookRequiredDays: number;
    casinoBonusMaxAmount: number;
    casinoBonusPercent: number;
    casinoWageringMultiplier: number;
    casinoWageringHours: number;
    casinoMaxBetAmount: number;
  };
  onUpdate: (formData: FormData) => Promise<void>;
};

export function BonusSettingsForm({
  settings,
  onUpdate
}: BonusSettingsFormProps) {
  const [isPending, startTransition] = useTransition();
  const [formData, setFormData] = useState(settings);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData();

    Object.entries(formData).forEach(([key, value]) => {
      form.set(key, value.toString());
    });

    startTransition(async () => {
      try {
        await onUpdate(form);
        toast.success('Bonus settings updated successfully');
      } catch (error) {
        toast.error('Failed to update settings');
      }
    });
  };

  const handleChange = (key: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [key]: parseFloat(value) || 0
    }));
  };

  return (
    <form onSubmit={handleSubmit} className='space-y-6'>
      {/* Deposit Extra Bonus */}
      <Card>
        <CardHeader>
          <CardTitle>Deposit Extra Bonus</CardTitle>
          <CardDescription>
            Extra bonus percentage added to every deposit (3% - 5% recommended)
          </CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='grid gap-2'>
            <Label htmlFor='depositExtraBonusPercent'>
              Bonus Percentage (%)
            </Label>
            <Input
              id='depositExtraBonusPercent'
              type='number'
              min='0'
              max='100'
              step='0.1'
              value={formData.depositExtraBonusPercent}
              onChange={(e) =>
                handleChange('depositExtraBonusPercent', e.target.value)
              }
            />
            <p className='text-muted-foreground text-xs'>
              Set 0 to disable. Users will receive this % extra on every
              deposit.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Cashback Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Cashback Bonus</CardTitle>
          <CardDescription>
            Daily cashback on net losses (calculated and awarded next day)
          </CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='grid grid-cols-2 gap-4'>
            <div className='grid gap-2'>
              <Label htmlFor='cashbackPercent'>Cashback Percentage (%)</Label>
              <Input
                id='cashbackPercent'
                type='number'
                min='0'
                max='100'
                step='0.1'
                value={formData.cashbackPercent}
                onChange={(e) =>
                  handleChange('cashbackPercent', e.target.value)
                }
              />
            </div>
            <div className='grid gap-2'>
              <Label htmlFor='cashbackMinAmount'>Minimum Amount (BDT)</Label>
              <Input
                id='cashbackMinAmount'
                type='number'
                min='0'
                step='1'
                value={formData.cashbackMinAmount}
                onChange={(e) =>
                  handleChange('cashbackMinAmount', e.target.value)
                }
              />
            </div>
          </div>
          <p className='text-muted-foreground text-xs'>
            Turnover requirement: 100% (1x the cashback amount)
          </p>
        </CardContent>
      </Card>

      {/* Sportsbook Bonus Settings */}
      <Card>
        <CardHeader>
          <CardTitle>🏆 Sportsbook Welcome Bonus</CardTitle>
          <CardDescription>
            First deposit bonus for sportsbook betting
          </CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='grid grid-cols-2 gap-4'>
            <div className='grid gap-2'>
              <Label htmlFor='sportsbookBonusPercent'>
                Bonus Percentage (%)
              </Label>
              <Input
                id='sportsbookBonusPercent'
                type='number'
                min='0'
                max='200'
                step='1'
                value={formData.sportsbookBonusPercent}
                onChange={(e) =>
                  handleChange('sportsbookBonusPercent', e.target.value)
                }
              />
            </div>
            <div className='grid gap-2'>
              <Label htmlFor='sportsbookBonusMaxAmount'>Max Amount (BDT)</Label>
              <Input
                id='sportsbookBonusMaxAmount'
                type='number'
                min='0'
                step='100'
                value={formData.sportsbookBonusMaxAmount}
                onChange={(e) =>
                  handleChange('sportsbookBonusMaxAmount', e.target.value)
                }
              />
            </div>
          </div>
          <div className='grid grid-cols-3 gap-4'>
            <div className='grid gap-2'>
              <Label htmlFor='sportsbookMinOdds'>Min Odds</Label>
              <Input
                id='sportsbookMinOdds'
                type='number'
                min='1'
                step='0.01'
                value={formData.sportsbookMinOdds}
                onChange={(e) =>
                  handleChange('sportsbookMinOdds', e.target.value)
                }
              />
            </div>
            <div className='grid gap-2'>
              <Label htmlFor='sportsbookRequiredEvents'>Required Events</Label>
              <Input
                id='sportsbookRequiredEvents'
                type='number'
                min='1'
                value={formData.sportsbookRequiredEvents}
                onChange={(e) =>
                  handleChange('sportsbookRequiredEvents', e.target.value)
                }
              />
            </div>
            <div className='grid gap-2'>
              <Label htmlFor='sportsbookRequiredDays'>Days to Complete</Label>
              <Input
                id='sportsbookRequiredDays'
                type='number'
                min='1'
                value={formData.sportsbookRequiredDays}
                onChange={(e) =>
                  handleChange('sportsbookRequiredDays', e.target.value)
                }
              />
            </div>
          </div>
          <p className='text-muted-foreground text-xs'>
            Requirement: {formData.sportsbookRequiredEvents} live events multi
            bet with min {formData.sportsbookMinOdds} odds within{' '}
            {formData.sportsbookRequiredDays} days
          </p>
        </CardContent>
      </Card>

      {/* Casino Bonus Settings */}
      <Card>
        <CardHeader>
          <CardTitle>🎰 Casino Welcome Bonus</CardTitle>
          <CardDescription>
            First deposit bonus for casino games
          </CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='grid grid-cols-2 gap-4'>
            <div className='grid gap-2'>
              <Label htmlFor='casinoBonusPercent'>Bonus Percentage (%)</Label>
              <Input
                id='casinoBonusPercent'
                type='number'
                min='0'
                max='200'
                step='1'
                value={formData.casinoBonusPercent}
                onChange={(e) =>
                  handleChange('casinoBonusPercent', e.target.value)
                }
              />
            </div>
            <div className='grid gap-2'>
              <Label htmlFor='casinoBonusMaxAmount'>Max Amount (BDT)</Label>
              <Input
                id='casinoBonusMaxAmount'
                type='number'
                min='0'
                step='100'
                value={formData.casinoBonusMaxAmount}
                onChange={(e) =>
                  handleChange('casinoBonusMaxAmount', e.target.value)
                }
              />
            </div>
          </div>
          <div className='grid grid-cols-3 gap-4'>
            <div className='grid gap-2'>
              <Label htmlFor='casinoWageringMultiplier'>Wagering (x)</Label>
              <Input
                id='casinoWageringMultiplier'
                type='number'
                min='1'
                value={formData.casinoWageringMultiplier}
                onChange={(e) =>
                  handleChange('casinoWageringMultiplier', e.target.value)
                }
              />
            </div>
            <div className='grid gap-2'>
              <Label htmlFor='casinoWageringHours'>Hours to Complete</Label>
              <Input
                id='casinoWageringHours'
                type='number'
                min='1'
                value={formData.casinoWageringHours}
                onChange={(e) =>
                  handleChange('casinoWageringHours', e.target.value)
                }
              />
            </div>
            <div className='grid gap-2'>
              <Label htmlFor='casinoMaxBetAmount'>Max Bet (BDT)</Label>
              <Input
                id='casinoMaxBetAmount'
                type='number'
                min='0'
                step='1'
                value={formData.casinoMaxBetAmount}
                onChange={(e) =>
                  handleChange('casinoMaxBetAmount', e.target.value)
                }
              />
            </div>
          </div>
          <p className='text-muted-foreground text-xs'>
            Requirement: {formData.casinoWageringMultiplier}x wagering within{' '}
            {formData.casinoWageringHours} hours, max bet{' '}
            {formData.casinoMaxBetAmount} BDT
          </p>
        </CardContent>
      </Card>

      <Button type='submit' disabled={isPending} className='w-full'>
        {isPending ? (
          <>
            <Loader2 className='mr-2 h-4 w-4 animate-spin' />
            Saving...
          </>
        ) : (
          'Save All Settings'
        )}
      </Button>
    </form>
  );
}
