'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/table/data-table';
import { DataTableToolbar } from '@/components/ui/table/data-table-toolbar';
import { useDataTable } from '@/hooks/use-data-table';
import { deleteOfferAction, type OfferDto } from '@/lib/actions/ui.actions';
import type { ColumnDef } from '@tanstack/react-table';
import { Pencil, Star, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { OfferForm } from './ui-form';

interface OffersAdminTableProps {
  items: OfferDto[];
  total: number;
}

export function OffersAdminTable({ items }: OffersAdminTableProps) {
  const [editingItem, setEditingItem] = useState<OfferDto | null>(null);
  const router = useRouter();

  const columns: ColumnDef<OfferDto>[] = [
    {
      header: 'Image',
      accessorKey: 'image',
      cell: ({ row }) => {
        const imageUrl = row.original.imageUrl;
        return imageUrl ? (
          <div
            style={{
              width: 120,
              height: 60,
              borderRadius: 8,
              overflow: 'hidden',
              boxShadow: '0 0 0 2px #eee'
            }}
          >
            <img
              src={imageUrl}
              alt='Offer image'
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                backgroundColor: '#f8fafc'
              }}
            />
          </div>
        ) : (
          <div
            style={{
              width: 120,
              height: 60,
              borderRadius: 8,
              background: 'linear-gradient(135deg, #e0e7ff 0%, #f1f5f9 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#64748b',
              fontWeight: 500,
              fontSize: 12,
              border: '1px solid #e5e7eb'
            }}
          >
            No Image
          </div>
        );
      }
    },
    {
      header: 'Title',
      accessorKey: 'title'
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: ({ row }) => {
        const status = row.original.status;
        const variant =
          status === 'PUBLISHED'
            ? 'default'
            : status === 'DRAFT'
              ? 'secondary'
              : 'outline';
        return (
          <Badge variant={variant as any} className='text-[10px]'>
            {status}
          </Badge>
        );
      }
    },
    {
      header: 'Flags',
      cell: ({ row }) => {
        const item = row.original;
        return (
          <div className='flex items-center gap-2 text-xs'>
            {item.highlight && (
              <Badge variant='outline' className='flex items-center gap-1'>
                <Star className='h-3 w-3 text-amber-400' />
                Highlight
              </Badge>
            )}
            {item.isFeatured && (
              <Badge variant='outline' className='text-emerald-400'>
                Featured
              </Badge>
            )}
          </div>
        );
      }
    },
    {
      header: 'Sort',
      accessorKey: 'sortOrder'
    },
    {
      header: 'Created',
      cell: ({ row }) => {
        const date = new Date(row.original.createdAt);
        return (
          <span className='text-muted-foreground text-xs'>
            {date.toLocaleDateString('en-GB', {
              month: 'short',
              day: '2-digit'
            })}
          </span>
        );
      }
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
              onClick={() => {
                const ok = window.confirm(
                  'Are you sure you want to delete this offer?'
                );
                if (!ok) return;

                void (async () => {
                  try {
                    const result = await deleteOfferAction(item.id);
                    if (!result?.success) {
                      console.error(result?.error ?? 'Failed to delete offer');
                      return;
                    }
                    router.refresh();
                  } catch (error) {
                    console.error('Failed to delete offer', error);
                  }
                })();
              }}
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
        <OfferForm
          mode='edit'
          initialItem={editingItem}
          onClose={() => setEditingItem(null)}
        />
      )}
    </>
  );
}
