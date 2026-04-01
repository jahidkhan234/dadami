'use client';

import { useMemo } from 'react';
import { parseAsInteger, useQueryState } from 'nuqs';

import { DataTable } from '@/components/ui/table/data-table';
import { useDataTable } from '@/hooks/use-data-table';

import { columns } from './columns';
import type { FreespinCampaignRow } from './types';

interface CampaignsTableProps {
  data: FreespinCampaignRow[];
  totalItems: number;
}

export function CampaignsTable({ data, totalItems }: CampaignsTableProps) {
  const [pageSize] = useQueryState('perPage', parseAsInteger.withDefault(10));

  const pageCount = useMemo(() => {
    return totalItems > 0 ? Math.ceil(totalItems / pageSize) : 1;
  }, [totalItems, pageSize]);

  const tableColumns = useMemo(() => columns, []);

  const { table } = useDataTable<FreespinCampaignRow>({
    data,
    columns: tableColumns,
    pageCount,
    shallow: false,
    debounceMs: 400
  });

  return <DataTable table={table} />;
}
