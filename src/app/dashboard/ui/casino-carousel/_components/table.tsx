'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/table/data-table';
import { DataTableToolbar } from '@/components/ui/table/data-table-toolbar';
import { useDataTable } from '@/hooks/use-data-table';
import {
  type CasinoCarouselItemDto,
  deleteCasinoCarouselItemAction
} from '@/lib/actions/ui.actions';
import { CarouselButtonType, CarouselPlacement } from '@prisma/client';
import { ColumnDef } from '@tanstack/react-table';
import { Pencil, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { CasinoCarouselForm } from './ui-form';

interface CasinoCarouselAdminTableProps {
  items: CasinoCarouselItemDto[];
  total: number;
}

export function CasinoCarouselAdminTable({
  items,
  total
}: CasinoCarouselAdminTableProps) {
  const [editingItem, setEditingItem] = useState<CasinoCarouselItemDto | null>(
    null
  );
  const router = useRouter();

  const handleDelete = async (id: string) => {
    const ok = window.confirm('Are you sure you want to delete this slide?');
    if (!ok) return;

    try {
      const result = await deleteCasinoCarouselItemAction(id);
      if (!result?.success) {
        console.error(result?.error ?? 'Failed to delete carousel item');
        return;
      }
      router.refresh();
    } catch (error) {
      console.error('Failed to delete carousel item', error);
    }
  };

  const columns: ColumnDef<CasinoCarouselItemDto>[] = [
    {
      header: 'Image',
      cell: ({ row }) => {
        const item = row.original;
        return (
          <div className='border-border/40 bg-muted relative h-12 w-24 overflow-hidden rounded-sm border'>
            <Image
              src={item.imageUrl}
              alt={item.title ?? 'Carousel image'}
              fill
              className='object-cover'
            />
          </div>
        );
      }
    },
    {
      header: 'Title',
      accessorKey: 'title'
    },
    {
      header: 'Subtitle',
      accessorKey: 'subtitle'
    },
    {
      header: 'Button',
      cell: ({ row }) => {
        const item = row.original;
        return (
          <div className='flex flex-col gap-1'>
            <span className='text-sm font-medium'>{item.buttonLabel}</span>
            <span className='text-muted-foreground text-xs'>
              {item.buttonType === CarouselButtonType.BONUS && 'Bonus'}
              {item.buttonType === CarouselButtonType.PLAY_GAME && 'Play game'}
              {item.buttonType === CarouselButtonType.LINK && 'Link'}
            </span>
          </div>
        );
      }
    },
    {
      header: 'Placement',
      cell: ({ row }) => {
        const placement = row.original.placement ?? CarouselPlacement.CASINO;
        return (
          <span className='text-muted-foreground text-xs'>
            {placement === CarouselPlacement.CASINO && 'Casino'}
            {placement === CarouselPlacement.OFFERS && 'Offers'}
            {placement === CarouselPlacement.HOME && 'Home'}
          </span>
        );
      }
    },
    {
      header: 'Status',
      cell: ({ row }) => {
        const item = row.original;
        return (
          <Badge variant={item.isActive ? 'default' : 'secondary'}>
            {item.isActive ? 'Active' : 'Inactive'}
          </Badge>
        );
      }
    },
    {
      header: 'Order',
      accessorKey: 'sortOrder'
    },
    {
      header: 'Actions',
      cell: ({ row }) => {
        const item = row.original;
        return (
          <div className='flex gap-2'>
            <Button
              size='icon'
              variant='outline'
              className='h-8 w-8'
              onClick={() => setEditingItem(item)}
            >
              <Pencil className='h-4 w-4' />
            </Button>
            <Button
              size='icon'
              variant='ghost'
              className='text-destructive h-8 w-8'
              onClick={() => void handleDelete(item.id)}
            >
              <Trash2 className='h-4 w-4' />
            </Button>
          </div>
        );
      }
    }
  ];

  const { table } = useDataTable({
    data: items,
    columns,
    pageCount: 1,
    shallow: false,
    debounceMs: 300
  });

  return (
    <>
      <DataTable table={table}>
        <DataTableToolbar table={table} />
      </DataTable>
      {editingItem && (
        <CasinoCarouselForm
          mode='edit'
          initialItem={editingItem}
          onClose={() => setEditingItem(null)}
        />
      )}
    </>
  );
}
