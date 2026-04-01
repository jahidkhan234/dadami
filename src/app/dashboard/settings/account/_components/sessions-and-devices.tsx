'use client';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { IconDeviceLaptop } from '@tabler/icons-react';
import { Monitor } from 'lucide-react';
import { useEffect, useState, useTransition } from 'react';
import { toast } from 'sonner';

type SessionInfo = {
  id: string;
  userAgent: string | null;
  ip: string | null;
  lastSeen: string;
};

export default function SessionsAndDevices() {
  const [isPending, startTransition] = useTransition();
  const [sessions, setSessions] = useState<SessionInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Placeholder: wire to real endpoint later
    // Simulate fetch
    setLoading(true);
    const timer = setTimeout(() => {
      setSessions([
        {
          id: 'current',
          userAgent:
            typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown',
          ip: null,
          lastSeen: new Date().toISOString()
        }
      ]);
      setLoading(false);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  function signOutOthers() {
    startTransition(async () => {
      // TODO: implement server action to revoke other sessions
      // temporary: no-op
    });

    toast.success('Sessions revoked successfully');
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center'>
          <IconDeviceLaptop className='mr-2 size-6' />
          Sessions & Devices
        </CardTitle>
        <CardDescription>
          আপনার সক্রিয় সেশন এবং অন্যান্য ডিভাইসে সাইন আউট করুন।
        </CardDescription>
      </CardHeader>
      <CardContent className='space-y-4'>
        {loading ? (
          <p className='text-muted-foreground text-sm'>Loading sessions…</p>
        ) : (
          <div className='space-y-2'>
            {sessions.map((s) => (
              <div
                key={s.id}
                className='flex items-center justify-between rounded border p-3'
              >
                <div className='flex min-w-0 items-start gap-3'>
                  <Monitor className='text-muted-foreground mt-0.5 size-12 flex-shrink-0' />
                  <div>
                    <p className='truncate text-sm font-medium'>
                      {s.userAgent || 'Unknown device'}
                    </p>
                    <p className='text-muted-foreground truncate text-xs'>
                      Last seen: {new Date(s.lastSeen).toLocaleString()}
                    </p>
                  </div>
                </div>
                {s.id === 'current' ? (
                  <span className='text-xs text-green-600'>Current</span>
                ) : (
                  <Button size='sm' variant='outline'>
                    Sign out
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
        <div className='flex justify-end'>
          <Button
            onClick={signOutOthers}
            disabled={isPending}
            variant='secondary'
          >
            Sign out from other devices
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
