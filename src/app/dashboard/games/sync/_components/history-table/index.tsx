'use client';

import { useMemo } from 'react';

import { DataTable } from '@/components/ui/table/data-table';
import { useDataTable } from '@/hooks/use-data-table';

import type { SyncHistoryRow } from '../types';
import { syncHistoryColumns } from './columns';

type SyncHistoryTableProps = {
  data: SyncHistoryRow[];
  totalItems: number;
  pageSize: number;
};

export function SyncHistoryTable({
  data,
  totalItems,
  pageSize
}: SyncHistoryTableProps) {
  const columns = useMemo(() => syncHistoryColumns, []);

  const pageCount = Math.max(Math.ceil(totalItems / pageSize), 1);

  const { table } = useDataTable<SyncHistoryRow>({
    data,
    columns,
    pageCount,
    shallow: false
  });

  return (
    <div className='flex h-80 flex-col'>
      <DataTable table={table} />
    </div>
  );
}
