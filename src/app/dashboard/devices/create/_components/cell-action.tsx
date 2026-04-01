'use client';

import { DeviceDetailsSheet } from '@/app/dashboard/devices/create/_components/device-details-sheet';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
  adminDeleteDevice,
  adminGenerateDeviceActivationKey,
  adminUpdateDeviceStatus
} from '@/lib/actions/payout.actions';
import {
  IconDotsVertical,
  IconEye,
  IconKey,
  IconLoader2,
  IconPower,
  IconTrash
} from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { DeviceTableDevice } from './types';

interface CellActionProps {
  data: DeviceTableDevice;
  adminId: string;
}

export function CellAction({ data, adminId }: CellActionProps) {
  const router = useRouter();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [isGeneratingKey, setIsGeneratingKey] = useState(false);
  const [isPending, startTransition] = useTransition();

  const activationKeyExpiresAt = data.activationKeyExpiresAt
    ? new Date(data.activationKeyExpiresAt)
    : null;
  const hasPendingActivationKey =
    data.activationKey &&
    activationKeyExpiresAt &&
    activationKeyExpiresAt.getTime() > Date.now();
  const canGenerateActivationKey = !data.isActive && !hasPendingActivationKey;

  const handleToggleStatus = () => {
    startTransition(async () => {
      try {
        const result = await adminUpdateDeviceStatus(
          data.id,
          !data.isActive,
          adminId
        );
        if (result.success) {
          toast.success(
            `Device ${data.isActive ? 'deactivated' : 'activated'} successfully`
          );
          router.refresh();
        } else {
          toast.error(result.error || 'Failed to update device status');
        }
      } catch (error) {
        toast.error('Something went wrong while updating status');
      }
    });
  };

  const handleGenerateKey = async () => {
    setIsGeneratingKey(true);
    try {
      const result = await adminGenerateDeviceActivationKey(data.id, adminId);
      if (result.success) {
        toast.success('Activation key generated', {
          description: result.activationKey
            ? `Key: ${result.activationKey}`
            : undefined
        });
        router.refresh();
      } else {
        toast.error(result.error || 'Failed to generate activation key');
      }
    } catch (error) {
      toast.error('Something went wrong while generating activation key');
    } finally {
      setIsGeneratingKey(false);
    }
  };

  const handleDeleteDevice = async () => {
    setIsDeleting(true);
    try {
      const result = await adminDeleteDevice(data.id, adminId);
      if (result.success) {
        toast.success('Device deleted successfully');
        setDeleteDialogOpen(false);
        setDeleteConfirmation('');
        router.refresh();
      } else {
        toast.error(result.error || 'Failed to delete device');
      }
    } catch (error) {
      toast.error('Something went wrong while deleting device');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <DeviceDetailsSheet
        device={data}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
      />

      <Dialog
        open={deleteDialogOpen}
        onOpenChange={(open) => {
          setDeleteDialogOpen(open);
          if (!open) {
            setDeleteConfirmation('');
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Device</DialogTitle>
            <DialogDescription>
              This will permanently remove{' '}
              <span className='font-semibold'>{data.name}</span> and its payout
              accounts. Type the device name to confirm.
            </DialogDescription>
          </DialogHeader>
          <div className='space-y-2'>
            <p className='text-muted-foreground text-sm'>
              Enter{' '}
              <span className='text-foreground font-medium'>{data.name}</span>{' '}
              to enable deletion.
            </p>
            <Input
              value={deleteConfirmation}
              onChange={(event) => setDeleteConfirmation(event.target.value)}
              placeholder={data.name}
            />
          </div>
          <DialogFooter className='sm:justify-between'>
            <Button
              type='button'
              variant='outline'
              onClick={() => setDeleteDialogOpen(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              type='button'
              variant='destructive'
              disabled={deleteConfirmation.trim() !== data.name || isDeleting}
              onClick={handleDeleteDevice}
            >
              {isDeleting && (
                <IconLoader2 className='mr-2 h-4 w-4 animate-spin' />
              )}
              Delete Device
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant='ghost' className='h-8 w-8 p-0'>
            <span className='sr-only'>Open menu</span>
            <IconDotsVertical className='h-4 w-4' />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end'>
          <DropdownMenuLabel>Actions</DropdownMenuLabel>

          <DropdownMenuItem onClick={() => setDetailsOpen(true)}>
            <IconEye className='mr-2 h-4 w-4' />
            View details
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={handleToggleStatus} disabled={isPending}>
            {isPending ? (
              <IconLoader2 className='mr-2 h-4 w-4 animate-spin' />
            ) : (
              <IconPower className='mr-2 h-4 w-4' />
            )}
            {data.isActive ? 'Deactivate device' : 'Activate device'}
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={handleGenerateKey}
            disabled={!canGenerateActivationKey || isGeneratingKey}
            title={
              canGenerateActivationKey
                ? undefined
                : data.isActive
                  ? 'Active devices already have a token'
                  : 'An activation key has already been generated recently'
            }
          >
            {isGeneratingKey ? (
              <IconLoader2 className='mr-2 h-4 w-4 animate-spin' />
            ) : (
              <IconKey className='mr-2 h-4 w-4' />
            )}
            Generate activation key
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={() => setDeleteDialogOpen(true)}
            disabled={isDeleting}
            className='text-red-600 focus:text-red-600'
          >
            <IconTrash className='mr-2 h-4 w-4' />
            Delete device
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
