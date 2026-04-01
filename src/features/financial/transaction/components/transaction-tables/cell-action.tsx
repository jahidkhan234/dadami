'use client';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Transaction } from '@prisma/client';
import { IconDotsVertical, IconEye } from '@tabler/icons-react';
import { useState } from 'react';
import { TransactionDetailsModal } from './transaction-details-modal';

interface CellActionProps {
  data: Transaction & {
    wallet?: {
      user?: {
        name: string | null;
        username: string | null;
        email: string | null;
      };
    };
    agent?: {
      user?: {
        name: string | null;
        username: string | null;
        email: string | null;
      };
    };
  };
}

export const CellAction: React.FC<CellActionProps> = ({ data }) => {
  const [isViewOpen, setIsViewOpen] = useState(false);

  return (
    <>
      <TransactionDetailsModal
        transaction={data}
        isOpen={isViewOpen}
        onClose={() => setIsViewOpen(false)}
      />
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant='ghost' className='h-8 w-8 p-0'>
            <span className='sr-only'>Open menu</span>
            <IconDotsVertical className='h-4 w-4' />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end'>
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => setIsViewOpen(true)}>
            <IconEye className='mr-2 h-4 w-4' /> View Details
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};
