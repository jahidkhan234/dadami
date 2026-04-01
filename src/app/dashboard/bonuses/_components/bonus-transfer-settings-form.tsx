'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

import { updateBonusTransferSettings } from '@/lib/actions/bonus-admin.actions';
import * as React from 'react';
import { toast } from 'sonner';

type Props = {
  initialEnabled: boolean;
  initialMultiplier: number;
};

export function BonusTransferSettingsForm({
  initialEnabled,
  initialMultiplier
}: Props) {
  const [enabled, setEnabled] = React.useState(initialEnabled);
  const [multiplier, setMultiplier] = React.useState(
    initialMultiplier.toString()
  );
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const onSubmit = async (formData: FormData) => {
    try {
      setIsSubmitting(true);
      formData.set('enabled', enabled ? 'true' : 'false');
      formData.set('multiplier', multiplier);
      const result = await updateBonusTransferSettings(formData);
      if (!result?.success) {
        toast.error(result?.message ?? 'Failed to update settings');
        return;
      }
      toast.success(result.message ?? 'Settings updated');
    } catch (error) {
      console.error(error);
      toast.error('Failed to update settings');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <form action={onSubmit} className='space-y-4'>
        <div className='flex items-center justify-between'>
          <div>
            <Label>Enable Turnover on Transfer</Label>
            <p className='text-muted-foreground text-xs'>
              If enabled, every transfer from Bonus Wallet → Main Wallet will
              create a turnover requirement based on the multiplier below.
            </p>
          </div>
          <Switch checked={enabled} onCheckedChange={setEnabled} />
        </div>

        {enabled && (
          <div className='space-y-2'>
            <Label htmlFor='multiplier'>Turnover Multiplier</Label>
            <Input
              id='multiplier'
              name='multiplier'
              type='number'
              step='0.01'
              min='0'
              value={multiplier}
              onChange={(e) => setMultiplier(e.target.value)}
            />
            <p className='text-muted-foreground text-xs'>
              Example: 10.00 means user must wager 10x the transferred amount
              before withdrawals are unlocked.
            </p>
          </div>
        )}

        <Button type='submit' disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : 'Save Settings'}
        </Button>
      </form>
    </div>
  );
}
