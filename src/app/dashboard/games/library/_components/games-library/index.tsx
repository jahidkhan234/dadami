'use client';

import { DataTable } from '@/components/ui/table/data-table';
import { DataTableToolbar } from '@/components/ui/table/data-table-toolbar';
import { useDataTable } from '@/hooks/use-data-table';
import type { Option } from '@/types/data-table';
import { parseAsInteger, useQueryState } from 'nuqs';
import { useMemo } from 'react';
import { createGameLibraryColumns } from './columns';
import type { GameLibraryRow } from './types';

interface LibraryTableProps {
  data: GameLibraryRow[];
  totalItems: number;
  typeOptions: Option[];
  providerOptions: Option[];
}

export function LibraryTable({
  data,
  totalItems,
  typeOptions,
  providerOptions
}: LibraryTableProps) {
  const [pageSize] = useQueryState('perPage', parseAsInteger.withDefault(10));

  const pageCount = Math.ceil(totalItems / pageSize);

  const columns = useMemo(
    () => createGameLibraryColumns(typeOptions, providerOptions),
    [typeOptions, providerOptions]
  );

  const { table } = useDataTable<GameLibraryRow>({
    data, // product data
    columns, // product columns
    pageCount: pageCount,
    shallow: false, //Setting to false triggers a network request with the updated querystring.
    debounceMs: 500
  });

  return (
    <DataTable table={table}>
      <DataTableToolbar table={table} />
    </DataTable>
  );
}
