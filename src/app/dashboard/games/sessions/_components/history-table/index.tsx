'use client';

import { useMemo } from 'react';

import { useDataTable } from '@/hooks/use-data-table';
import { DataTable } from '@/components/ui/table/data-table';

import type { SessionHistoryRow } from '../session-types';
import { sessionHistoryColumns } from './columns';

interface SessionHistoryTableProps {
  sessions: SessionHistoryRow[];
  totalItems: number;
  pageSize: number;
}

export function SessionHistoryTable({
  sessions,
  totalItems,
  pageSize
}: SessionHistoryTableProps) {
  const columns = useMemo(() => sessionHistoryColumns, []);

  const pageCount = Math.max(Math.ceil(totalItems / pageSize), 1);

  const { table } = useDataTable<SessionHistoryRow>({
    data: sessions,
    columns,
    pageCount,
    shallow: false
  });

  return <DataTable table={table} />;
}
