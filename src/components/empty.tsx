'use client';

import { IconBell } from '@tabler/icons-react';
import { RefreshCcwIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from '@/components/ui/empty';

interface EmptyMutedProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  showRefreshButton?: boolean;
}

export function EmptyMuted({
  title,
  description,
  icon,
  showRefreshButton = true
}: EmptyMutedProps) {
  const handleRefresh = () => {
    window.location.reload();
  };
  return (
    <Empty className='flex h-full items-center justify-center'>
      <EmptyHeader>
        <EmptyMedia variant='icon'>{icon || <IconBell />}</EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        {showRefreshButton && (
          <Button
            size='sm'
            variant='outline'
            className='cursor-pointer'
            onClick={handleRefresh}
          >
            <RefreshCcwIcon className='mr-2 h-4 w-4' />
            Refresh
          </Button>
        )}
      </EmptyContent>
    </Empty>
  );
}
