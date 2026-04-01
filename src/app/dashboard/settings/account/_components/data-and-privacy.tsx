'use client';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { IconFile } from '@tabler/icons-react';
import { useTransition } from 'react';

export default function DataAndPrivacy() {
  const [isPending, startTransition] = useTransition();

  function download(format: 'json' | 'csv') {
    startTransition(async () => {
      // TODO: implement real export endpoint
      const blob = new Blob(
        [
          format === 'json'
            ? JSON.stringify({ export: true })
            : 'key,value\nexport,true'
        ],
        { type: format === 'json' ? 'application/json' : 'text/csv' }
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `account-data.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  function clearTrusted() {
    startTransition(async () => {
      // TODO: hook to server action clearing device trust
      // For now: clear a local marker
      try {
        localStorage.removeItem('trusted_devices');
      } catch {}
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center'>
          <IconFile className='mr-2 size-6' />
          Data & Privacy
        </CardTitle>
        <CardDescription>
          আপনার ডেটা এবং নিরাপদ ডিভাইসগুলি সরান।
        </CardDescription>
      </CardHeader>
      <CardContent className='space-y-3'>
        <div className='flex gap-2'>
          <Button onClick={() => download('json')} disabled={isPending}>
            Download JSON
          </Button>
          <Button
            onClick={() => download('csv')}
            variant='outline'
            disabled={isPending}
          >
            Download CSV
          </Button>
        </div>
        <div className='flex justify-between rounded border p-3'>
          <div>
            <p className='text-sm font-medium'>Clear trusted devices</p>
            <p className='text-muted-foreground text-xs'>
              Remove saved browser trust for login.
            </p>
          </div>
          <Button
            variant='destructive'
            onClick={clearTrusted}
            disabled={isPending}
          >
            Clear
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
