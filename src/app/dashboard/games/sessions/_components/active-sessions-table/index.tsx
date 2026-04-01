'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';

import { useRouter } from 'next/navigation';

import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { DataTable } from '@/components/ui/table/data-table';
import { useDataTable } from '@/hooks/use-data-table';
import { formatTimeAgo } from '@/lib/format';

import type { ActiveSessionRow } from '../session-types';
import { activeSessionColumns } from './columns';

interface ActiveSessionsTableProps {
  sessions: ActiveSessionRow[];
  refreshedAt: string;
}

export function ActiveSessionsTable({
  sessions,
  refreshedAt
}: ActiveSessionsTableProps) {
  const router = useRouter();
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [isRefreshing, startRefreshTransition] = useTransition();

  const columns = useMemo(() => activeSessionColumns, []);

  const { table } = useDataTable<ActiveSessionRow>({
    data: sessions,
    columns,
    pageCount: 1,
    debounceMs: 0,
    shallow: true
  });

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      startRefreshTransition(() => router.refresh());
    }, 30000);
    return () => clearInterval(interval);
  }, [autoRefresh, router]);

  return (
    <div className='flex h-[600px] flex-col space-y-3'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div className='flex items-center gap-2'>
          <Switch
            id='sessions-auto-refresh'
            checked={autoRefresh}
            onCheckedChange={setAutoRefresh}
          />
          <Label htmlFor='sessions-auto-refresh' className='text-sm'>
            Auto refresh every 30 seconds
          </Label>
        </div>
        <div className='text-muted-foreground text-xs'>
          Last updated {formatTimeAgo(refreshedAt, { addSuffix: true })}
          {isRefreshing ? ' • refreshing…' : null}
        </div>
      </div>

      <DataTable table={table} />
    </div>
  );
}
