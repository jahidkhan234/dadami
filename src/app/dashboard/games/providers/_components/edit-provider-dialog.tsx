'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { toast } from 'sonner';

import { ImageUploader } from '@/components/image-uploader';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import { upsertGameProviderAction } from '@/lib/actions/cash-game.actions';
import type { ProviderListItem } from './types';

interface EditProviderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  provider: ProviderListItem | null;
}

export function EditProviderDialog({
  open,
  onOpenChange,
  provider
}: EditProviderDialogProps) {
  const router = useRouter();
  const [name, setName] = useState(provider?.name ?? '');
  const [logoUrl, setLogoUrl] = useState(provider?.logoUrl ?? '');
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [sortOrder, setSortOrder] = useState(
    provider ? String(provider.sortOrder ?? 0) : '0'
  );

  useEffect(() => {
    if (provider) {
      setName(provider.name);
      setLogoUrl(provider.logoUrl ?? '');
      setError(null);
      setSortOrder(String(provider.sortOrder ?? 0));
    }
  }, [provider]);

  const handleUpload = (url: string) => {
    setLogoUrl(url);
    setError(null);
  };

  const handleClearLogo = () => {
    setLogoUrl('');
  };

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      setError(null);
    }
    onOpenChange(nextOpen);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!provider) {
      return;
    }

    const formName = name.trim();
    if (!formName.length) {
      setError('Provider name is required');
      return;
    }

    const parsedSortOrder = Number.parseInt(sortOrder, 10);
    if (!Number.isFinite(parsedSortOrder) || parsedSortOrder < 0) {
      setError('Sort order must be a non-negative number');
      return;
    }

    startTransition(async () => {
      const result = await upsertGameProviderAction({
        id: provider.id,
        originalName: provider.originalName,
        name: formName,
        logoUrl: logoUrl ? logoUrl.trim() : undefined,
        sortOrder: parsedSortOrder
      });

      if (!result.success) {
        setError(result.error ?? 'Failed to update provider');
        toast.error(result.error ?? 'Failed to update provider');
        return;
      }

      toast.success('Provider updated successfully');
      router.refresh();
      handleClose(false);
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Provider</DialogTitle>
          <DialogDescription>
            Update the provider name or upload a new logo. Changes will apply to
            all games under this provider.
          </DialogDescription>
        </DialogHeader>

        {provider ? (
          <form onSubmit={handleSubmit} className='space-y-5'>
            <div className='space-y-2'>
              <Label htmlFor='provider-name'>Provider name</Label>
              <Input
                id='provider-name'
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder='Enter provider name'
                disabled={isPending}
              />
            </div>

            <div className='space-y-2'>
              <Label htmlFor='provider-sort-order'>Sort order</Label>
              <Input
                id='provider-sort-order'
                type='number'
                min={0}
                max={1000}
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                disabled={isPending}
              />
              <p className='text-muted-foreground text-xs'>
                Lower numbers appear first in the provider list.
              </p>
            </div>

            {logoUrl ? (
              <div className='space-y-2'>
                <Label>Current logo</Label>
                <div className='flex items-center gap-3'>
                  <div className='relative h-12 w-28 overflow-hidden rounded-md border'>
                    <Image
                      src={logoUrl}
                      alt={`${provider.name} logo`}
                      fill
                      sizes='112px'
                      className='object-contain'
                    />
                  </div>
                  <Button
                    type='button'
                    variant='ghost'
                    size='sm'
                    onClick={handleClearLogo}
                    disabled={isPending}
                  >
                    Remove logo
                  </Button>
                </div>
              </div>
            ) : null}

            <div className='space-y-2'>
              <Label>Upload logo</Label>
              <ImageUploader
                title='Upload provider logo'
                onUpload={handleUpload}
                maxSize={2}
              />
              <p className='text-muted-foreground text-xs'>
                Uploading a new logo will replace the current one. Supported
                formats: PNG, JPG, SVG. Maximum size 2MB.
              </p>
            </div>

            {error ? <p className='text-destructive text-sm'>{error}</p> : null}

            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => handleClose(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button type='submit' disabled={isPending}>
                {isPending ? 'Saving...' : 'Save changes'}
              </Button>
            </DialogFooter>
          </form>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
