'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';

import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { DataTable } from '@/components/ui/table/data-table';
import { useDataTable } from '@/hooks/use-data-table';
import { formatTimeAgo } from '@/lib/format';
import { useRouter } from 'next/navigation';

import type { JackpotRow } from '../types';
import { jackpotColumns } from './columns';

interface JackpotsTableProps {
  jackpots: JackpotRow[];
  fetchedAt: string;
}

export function JackpotsTable({ jackpots, fetchedAt }: JackpotsTableProps) {
  const router = useRouter();
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [isRefreshing, startRefreshTransition] = useTransition();

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      startRefreshTransition(() => router.refresh());
    }, 45000);
    return () => clearInterval(interval);
  }, [autoRefresh, router]);

  const columns = useMemo(() => jackpotColumns, []);

  const { table } = useDataTable<JackpotRow>({
    data: jackpots,
    columns,
    pageCount: 1,
    debounceMs: 0,
    shallow: true
  });

  return (
    <div className='flex h-[300px] flex-col space-y-3'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <div className='flex items-center gap-2'>
          <Switch
            id='jackpots-auto-refresh'
            checked={autoRefresh}
            onCheckedChange={setAutoRefresh}
          />
          <Label htmlFor='jackpots-auto-refresh' className='text-sm'>
            Auto refresh every 45 seconds
          </Label>
          {isRefreshing ? (
            <Badge variant='secondary' className='rounded-full px-2 text-xs'>
              Refreshing…
            </Badge>
          ) : null}
        </div>
        <span className='text-muted-foreground text-xs'>
          Snapshot {formatTimeAgo(fetchedAt, { addSuffix: true })}
        </span>
      </div>

      <DataTable table={table} />
    </div>
  );
}
