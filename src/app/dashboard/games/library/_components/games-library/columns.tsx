'use client';

import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { Option } from '@/types/data-table';
import { ColumnDef } from '@tanstack/react-table';
import {
  BadgeCheck,
  CheckCircle2,
  Crown,
  Eye,
  Flame,
  Gamepad2,
  Heart,
  ListChecks,
  Sparkles,
  Star,
  TrendingUp,
  XCircle
} from 'lucide-react';
import { CellAction } from './cell-action';
import type { GameLibraryRow } from './types';

const HIGHLIGHT_FILTER_OPTIONS: Option[] = [
  { label: 'Popular', value: 'popular' },
  { label: 'Favourite', value: 'favorite' },
  { label: 'Featured', value: 'promoted' },
  { label: 'Hot', value: 'hot' },
  { label: 'New', value: 'new' },
  { label: 'Exclusive', value: 'exclusive' }
];

const formatDate = (value?: Date | string | null) => {
  if (!value) return 'Always on';
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(date);
};

const MetricPill = ({
  icon: Icon,
  label,
  value
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number | null | undefined;
}) => (
  <span className='border-border/40 bg-muted/50 text-foreground/90 dark:bg-foreground/5 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium'>
    <Icon className='h-3.5 w-3.5 opacity-80' />
    <span className='tracking-wide uppercase opacity-70'>{label}</span>
    <span>
      {typeof value === 'number' && Number.isFinite(value) ? value : '—'}
    </span>
  </span>
);

const StatusChip = ({ active, label }: { active: boolean; label: string }) => (
  <span
    className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${
      active
        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500'
        : 'border-border/40 bg-muted/30 text-muted-foreground'
    } border`}
  >
    {label}
  </span>
);

export const createGameLibraryColumns = (
  typeOptions: Option[],
  providerOptions: Option[]
): ColumnDef<GameLibraryRow>[] => [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && 'indeterminate')
        }
        className='border-primary text-primary data-[state=checked]:bg-primary'
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label='Select all'
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label='Select row'
      />
    ),
    enableSorting: false,
    enableColumnFilter: false,
    enableHiding: false,
    size: 36
  },
  {
    id: 'search',
    accessorKey: 'name',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Game' />
    ),
    cell: ({ row }) => (
      <div className='flex w-[300px] items-center gap-3'>
        <img
          src={row.original.imageUrl || '/game-placeholder.png'}
          alt={row.original.name}
          className='border-border/40 h-20 w-28 rounded-md border object-cover'
        />
        <div className='flex flex-col gap-1'>
          <div className='flex items-center gap-2'>
            <span className='leading-tight font-semibold'>
              {row.original.name}
            </span>
          </div>
          <div className='text-muted-foreground space-7-0 flex flex-wrap items-center gap-1 text-xs'>
            <span className=''>{row.original.provider}</span>
            <span className='opacity-40'>|</span>
            <span className='capitalize'>{row.original.type}</span>
            {row.original.technology ? (
              <>
                <span className='opacity-40'>|</span>
                <span className='tracking-wide uppercase'>
                  {row.original.technology}
                </span>
              </>
            ) : null}
            {row.original.gameProviderId ? (
              <>
                <span className='opacity-40'>|</span>
                <span className='font-mono text-[11px] tracking-wide uppercase'>
                  {row.original.gameProviderId}
                </span>
              </>
            ) : null}
          </div>
          <span className='text-muted-foreground/70 font-mono text-[11px]'>
            {row.original.uuid.slice(0, 8)}*****{row.original.uuid.slice(-8)}
          </span>
          {row.original.label ? (
            <Badge
              variant='outline'
              className='border-amber-500/40 bg-amber-500/10 text-[11px] font-medium text-amber-500'
            >
              {row.original.label}
            </Badge>
          ) : null}
        </div>
      </div>
    ),
    enableColumnFilter: true,
    meta: {
      label: 'Game',
      placeholder: 'Search by name…',
      variant: 'text',
      icon: Gamepad2
    }
  },
  {
    id: 'provider',
    accessorKey: 'provider',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Provider' />
    ),
    cell: ({ cell }) => {
      const provider = cell.getValue<string | null>();
      return (
        <div className='flex w-fit items-center gap-2'>
          <Badge variant='secondary' className='capitalize'>
            {provider ?? '—'}
          </Badge>
        </div>
      );
    },
    enableColumnFilter: true,
    meta: {
      label: 'Provider',
      placeholder: 'Filter providers…',
      variant: 'multiSelect',
      options: providerOptions
    }
  },
  {
    id: 'type',
    accessorKey: 'type',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Type' />
    ),
    cell: ({ cell }) => (
      <Badge variant='outline' className='capitalize'>
        {cell.getValue<string>()}
      </Badge>
    ),
    enableColumnFilter: true,
    meta: {
      label: 'Type',
      placeholder: 'Select types…',
      variant: 'multiSelect',
      options: typeOptions
    }
  },
  {
    id: 'highlights',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Highlights' />
    ),
    cell: ({ row }) => {
      const highlights = [
        row.original.isPopular && {
          label: 'Popular',
          className:
            'border-amber-400/40 bg-amber-500/10 text-amber-500 dark:text-amber-300',
          icon: TrendingUp
        },
        row.original.isFavorite && {
          label: 'Favourite',
          className:
            'border-purple-400/40 bg-purple-500/10 text-purple-500 dark:text-purple-300',
          icon: Star
        },
        row.original.isPromoted && {
          label: 'Featured',
          className:
            'border-sky-400/40 bg-sky-500/10 text-sky-500 dark:text-sky-300',
          icon: Sparkles
        },
        row.original.isHot && {
          label: 'Hot',
          className:
            'border-orange-400/40 bg-orange-500/10 text-orange-500 dark:text-orange-300',
          icon: Flame
        },
        row.original.isNew && {
          label: 'New',
          className:
            'border-emerald-400/40 bg-emerald-500/10 text-emerald-500 dark:text-emerald-300',
          icon: BadgeCheck
        },
        row.original.isExclusive && {
          label: 'Exclusive',
          className:
            'border-rose-400/40 bg-rose-500/10 text-rose-500 dark:text-rose-300',
          icon: Crown
        }
      ].filter(Boolean) as Array<{
        label: string;
        className: string;
        icon: typeof Sparkles;
      }>;

      if (!highlights.length) {
        return <span className='text-muted-foreground text-xs'>—</span>;
      }

      return (
        <div className='flex flex-wrap items-center gap-1.5'>
          {highlights.map((badge) => (
            <Badge
              key={badge.label}
              variant='outline'
              className={`flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium ${badge.className}`}
            >
              <badge.icon className='h-3.5 w-3.5' />
              {badge.label}
            </Badge>
          ))}
        </div>
      );
    },
    enableColumnFilter: true,
    meta: {
      label: 'Highlights',
      variant: 'multiSelect',
      options: HIGHLIGHT_FILTER_OPTIONS
    }
  },
  {
    id: 'status',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Visibility' />
    ),
    cell: ({ row }) => (
      <div className='flex flex-col gap-2'>
        <Badge
          variant='outline'
          className={`flex w-fit items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
            row.original.isActive
              ? 'border-emerald-400/50 bg-emerald-500/10 text-emerald-500'
              : 'border-red-400/50 bg-red-500/10 text-red-500'
          }`}
        >
          {row.original.isActive ? (
            <CheckCircle2 className='h-3.5 w-3.5' />
          ) : (
            <XCircle className='h-3.5 w-3.5' />
          )}
          {row.original.isActive ? 'Active' : 'Inactive'}
        </Badge>
        <div className='flex flex-wrap gap-1.5'>
          <StatusChip active={row.original.showInLobby} label='Lobby' />
          <StatusChip active={row.original.showInMobile} label='Mobile' />
          <StatusChip active={row.original.hasFreespins} label='Free Spins' />
          <StatusChip active={row.original.hasTables} label='Tables' />
        </div>
      </div>
    ),
    enableColumnFilter: false
  },
  {
    id: 'metrics',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Performance' />
    ),
    cell: ({ row }) => (
      <div className='flex flex-wrap items-center gap-1.5'>
        <MetricPill
          icon={ListChecks}
          label='Order'
          value={row.original.sortOrder ?? null}
        />
        <MetricPill
          icon={Sparkles}
          label='Priority'
          value={row.original.priority ?? null}
        />
        <MetricPill
          icon={Eye}
          label='Views'
          value={row.original.viewCount ?? null}
        />
        <MetricPill
          icon={Gamepad2}
          label='Plays'
          value={row.original.playCount ?? null}
        />
        <MetricPill
          icon={Heart}
          label='Likes'
          value={row.original.favoriteCount ?? null}
        />
      </div>
    ),
    enableColumnFilter: false
  },
  {
    id: 'schedule',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Availability' />
    ),
    cell: ({ row }) => (
      <div className='text-muted-foreground text-xs leading-snug'>
        <div>
          <span className='text-foreground font-medium'>From:</span>{' '}
          {formatDate(row.original.availableFrom ?? null)}
        </div>
        <div>
          <span className='text-foreground font-medium'>To:</span>{' '}
          {formatDate(row.original.availableUntil ?? null)}
        </div>
      </div>
    ),
    enableColumnFilter: false
  },
  {
    id: 'actions',
    cell: ({ row }) => <CellAction data={row.original} />
  }
];
