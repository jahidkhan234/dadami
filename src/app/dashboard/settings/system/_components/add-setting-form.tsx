'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { addSetting } from '@/lib/actions/setting.actions';
import { Plus } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';

// Predefined system configuration keys
const SYSTEM_CONFIG_KEYS = [
  // Currency & Exchange
  {
    priority: 1,
    value: 'currency_exchange_rate',
    label: 'Currency Exchange Rate',
    category: 'Financial'
  },

  // Bonuses
  {
    priority: 1,
    value: 'first_deposit_bonus',
    label: 'First Deposit Bonus (%)',
    category: 'Bonus'
  },
  {
    priority: 1,
    value: 'first_deposit_bonus_amount',
    label: 'First Deposit Bonus Amount',
    category: 'Bonus'
  },
  {
    priority: 1,
    value: 'regular_deposit_bonus',
    label: 'Regular Deposit Bonus (%)',
    category: 'Bonus'
  },
  {
    priority: 1,
    value: 'referral_bonus',
    label: 'Referral Bonus (%)',
    category: 'Bonus'
  },
  {
    priority: 1,
    value: 'referral_bonus_amount',
    label: 'Referral Bonus Amount',
    category: 'Bonus'
  },
  {
    priority: 0,
    value: 'promotional_bonus',
    label: 'Promotional Bonus (%)',
    category: 'Bonus'
  },

  // Marketing & Analytics
  {
    priority: 2,
    value: 'facebook_pixel_id',
    label: 'Facebook Pixel ID',
    category: 'Marketing'
  },
  {
    priority: 2,
    value: 'google_tag_manager_id',
    label: 'Google Tag Manager ID',
    category: 'Marketing'
  },
  {
    priority: 2,
    value: 'google_analytics_id',
    label: 'Google Analytics ID',
    category: 'Marketing'
  },

  // Site Settings
  { value: 'site_name', label: 'Site Name', category: 'General' },
  { value: 'site_url', label: 'Site URL', category: 'General' },
  { value: 'maintenance_mode', label: 'Maintenance Mode', category: 'General' },
  { value: 'minimum_deposit', label: 'Minimum Deposit', category: 'Financial' },
  { value: 'maximum_deposit', label: 'Maximum Deposit', category: 'Financial' },
  {
    priority: 0,
    value: 'minimum_withdrawal',
    label: 'Minimum Withdrawal',
    category: 'Financial'
  },
  {
    priority: 0,
    value: 'maximum_withdrawal',
    label: 'Maximum Withdrawal',
    category: 'Financial'
  },

  // Agent Settings
  {
    priority: 0,
    value: 'agent_commission_rate',
    label: 'Agent Commission Rate (%)',
    category: 'Agent'
  },
  {
    priority: 0,
    value: 'agent_minimum_balance',
    label: 'Agent Minimum Balance',
    category: 'Agent'
  },

  // Withdrawal Settings
  {
    priority: 0,
    value: 'withdrawal_processing_fee',
    label: 'Withdrawal Processing Fee',
    category: 'Financial'
  },
  {
    priority: 0,
    value: 'withdrawal_auto_approve_limit',
    label: 'Withdrawal Auto Approve Limit',
    category: 'Financial'
  }
] as const satisfies Array<{
  priority: number;
  value: string;
  label: string;
  category: string;
}>;

export function AddSettingForm() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedKey, setSelectedKey] = useState<string>('');
  const [customKey, setCustomKey] = useState('');
  const [useCustomKey, setUseCustomKey] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);

    try {
      const formData = new FormData(formRef.current as HTMLFormElement);
      const key = useCustomKey ? customKey.trim() : selectedKey;
      const value = formData.get('value') as string;

      if (!key || !value) {
        toast.error('Please fill in all fields');
        setIsLoading(false);
        return;
      }

      await addSetting(key, value);
      setIsOpen(false);
      toast.success('Setting added successfully');

      // Reset form
      setSelectedKey('');
      setCustomKey('');
      setUseCustomKey(false);
      if (formRef.current) formRef.current.reset();
    } catch (error) {
      console.error('Failed to add setting:', error);
      toast.error('Failed to add setting. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={isLoading ? () => {} : setIsOpen}>
      <DialogTrigger asChild>
        <Button
          className='bg-green-700 text-white hover:bg-green-800 hover:text-white active:scale-95'
          variant='outline'
          size='icon'
          disabled={isLoading}
        >
          <Plus className='size-4' />
        </Button>
      </DialogTrigger>
      <DialogContent className='sm:max-w-[500px]'>
        <DialogHeader>
          <DialogTitle>Register New Configuration</DialogTitle>
          <DialogDescription>
            Add a system configuration setting. Choose a key or provide your own
            to proceed.
          </DialogDescription>
        </DialogHeader>
        <form
          id='add-setting-form'
          ref={formRef}
          className='space-y-4'
          onSubmit={handleSubmit}
        >
          <div className='flex items-center gap-2'>
            <Switch
              id='useCustomKey'
              checked={useCustomKey}
              onCheckedChange={(checked: boolean) => {
                setUseCustomKey(checked);
                if (checked) {
                  setSelectedKey('');
                } else {
                  setCustomKey('');
                }
              }}
            />
            <Label htmlFor='useCustomKey' className='cursor-pointer text-sm'>
              Use custom key
            </Label>
          </div>
          {/* Key Selection */}
          <div className='space-y-2'>
            {useCustomKey ? (
              <div className='space-y-2'>
                <Label htmlFor='custom-key'>Custom Setting Key</Label>
                <Input
                  id='custom-key'
                  value={customKey}
                  onChange={(e) =>
                    setCustomKey(
                      e.target.value.toLowerCase().replace(/\s+/g, '_')
                    )
                  }
                  placeholder='e.g., custom_setting_key'
                  required={useCustomKey}
                  disabled={isLoading}
                  pattern='[a-z0-9_]+'
                  title='Only lowercase letters, numbers, and underscores allowed'
                />
              </div>
            ) : (
              <div className='space-y-2'>
                <Label htmlFor='setting-key'>Setting Key</Label>
                <Select
                  value={selectedKey}
                  onValueChange={setSelectedKey}
                  required={!useCustomKey}
                >
                  <SelectTrigger className='h-9 w-full gap-0.5 text-left'>
                    <SelectValue placeholder='Select a setting key' />
                  </SelectTrigger>
                  <SelectContent className=''>
                    {SYSTEM_CONFIG_KEYS.map((key) => (
                      <SelectItem key={key.value} value={key.value}>
                        <div className='flex flex-col'>
                          <div className='flex items-center gap-2'>
                            <span className='font-medium'>{key.label}</span>
                            <span
                              className={
                                'rounded px-1.5 py-0.5 text-xs font-semibold ' +
                                (('priority' in key
                                  ? key.priority
                                  : undefined) === 0
                                  ? 'bg-blue-100 text-blue-700'
                                  : ('priority' in key
                                        ? key.priority
                                        : undefined) === 1
                                    ? 'bg-red-100 text-red-700'
                                    : ('priority' in key
                                          ? key.priority
                                          : undefined) === 2
                                      ? 'bg-yellow-100 text-yellow-700'
                                      : '')
                              }
                            >
                              {'priority' in key && key.priority === 0 && 'Low'}
                              {'priority' in key &&
                                key.priority === 1 &&
                                'High'}
                              {'priority' in key &&
                                key.priority === 2 &&
                                'Medium'}
                            </span>
                          </div>
                          <span className='text-muted-foreground text-xs'>
                            {key.value}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedKey && (
                  <p className='text-muted-foreground mt-1 text-xs'>
                    Selected:{' '}
                    <code className='bg-muted rounded px-1 py-0.5'>
                      {selectedKey}
                    </code>
                  </p>
                )}
              </div>
            )}
          </div>

          <div className='space-y-2'>
            <Label htmlFor='new-value'>Setting Value</Label>
            <Input
              id='new-value'
              name='value'
              placeholder='Enter the setting value'
              required
              disabled={isLoading}
            />
          </div>

          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              onClick={() => !isLoading && setIsOpen(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type='submit' disabled={isLoading}>
              {isLoading ? 'Adding...' : 'Add Setting'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
