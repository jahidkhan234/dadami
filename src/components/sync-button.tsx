'use client';

import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function SyncButton({ isRunning }: { isRunning: boolean }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSync() {
    setLoading(true);
    try {
      const response = await fetch('/api/v1/slotegrator/sync/games', {
        method: 'POST'
      });

      if (response.ok) {
        router.refresh();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to start sync');
      }
    } catch (error) {
      alert('Failed to start sync');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button onClick={handleSync} disabled={loading || isRunning}>
      {loading ? 'Starting...' : isRunning ? 'Sync Running...' : 'Start Sync'}
    </Button>
  );
}
