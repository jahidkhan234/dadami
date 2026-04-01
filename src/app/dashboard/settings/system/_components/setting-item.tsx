'use client';

import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from '@/components/ui/tooltip';
import { deleteSetting } from '@/lib/actions/setting.actions';
import { copyToClipboard } from '@/lib/copy';
import { Check, Copy } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import CallAction from './cell-action';

interface SettingItemProps {
  setting: { id: string; key: string; value: string };
}

export function SettingItem({ setting }: SettingItemProps) {
  const [copied, setCopied] = useState(false);
  const router = useRouter();

  async function handleCopyKey() {
    try {
      await copyToClipboard(setting.key, 'Key copied to clipboard');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Failed to copy key');
    }
  }

  async function handleDelete(formData: FormData) {
    const key = formData.get('key') as string;
    if (!key) return;

    try {
      await deleteSetting(key);
      router.refresh();
    } catch (error) {
      console.error('Failed to delete setting:', error);
    }
  }

  return (
    <div className='group relative overflow-hidden rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-all hover:border-gray-300 hover:shadow-md dark:border-gray-800 dark:bg-gray-900'>
      <div className='flex items-start justify-between gap-4'>
        <div className='min-w-0 flex-1'>
          {/* Key with Copy Button */}
          <div className='mb-3 flex items-center justify-between gap-2'>
            <div className='flex items-center gap-2'>
              <TooltipProvider delayDuration={0}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <code
                      onClick={handleCopyKey}
                      className='cursor-pointer rounded-md bg-gray-100 px-2.5 py-1 font-mono text-xs text-gray-800 dark:bg-gray-800 dark:text-gray-200'
                    >
                      {setting.key.length > 12
                        ? setting.key.slice(0, 12) + '...'
                        : setting.key}
                    </code>
                  </TooltipTrigger>
                  <TooltipContent className='px-2 py-1 text-xs'>
                    {setting.key}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <Button
                type='button'
                variant='ghost'
                size='sm'
                onClick={handleCopyKey}
                className='size-6 p-0'
                title='Copy key'
              >
                {copied ? (
                  <Check className='size-3 text-green-600' />
                ) : (
                  <Copy className='size-3' />
                )}
              </Button>
            </div>

            <CallAction setting={setting} handleDelete={handleDelete} />
          </div>

          {/* Value */}
          <div className='rounded-lg bg-gray-50 p-3 dark:bg-gray-800/50'>
            <p className='mb-1 text-xs font-medium text-gray-500 dark:text-gray-400'>
              Value:
            </p>
            <p className='font-mono text-sm break-words text-gray-900 dark:text-gray-100'>
              {setting.value || '—'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
