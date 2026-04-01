'use client';

import { ImageUploader } from '@/components/image-uploader';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import {
  type OfferDto,
  type OfferInput,
  createOfferAction,
  updateOfferAction
} from '@/lib/actions/ui.actions';
import { OfferStatus } from '@prisma/client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

type OfferFormProps =
  | {
      mode: 'create';
      initialItem?: undefined;
      onClose?: () => void;
    }
  | {
      mode: 'edit';
      initialItem: OfferDto;
      onClose?: () => void;
    };

export function OfferForm(props: OfferFormProps) {
  const { mode, initialItem } = props as any;
  const router = useRouter();
  const [open, setOpen] = useState(mode === 'edit');
  const [submitting, setSubmitting] = useState(false);
  const form = useForm<OfferInput>({
    defaultValues: {
      title: initialItem?.title ?? '',
      subtitle: initialItem?.subtitle ?? null,
      description: null,
      status: initialItem?.status ?? OfferStatus.PUBLISHED,
      badge: initialItem?.badge ?? null,
      ctaLabel: initialItem?.ctaLabel ?? null,
      ctaUrl: initialItem?.ctaUrl ?? null,
      imageUrl: initialItem?.imageUrl ?? null,
      highlight: initialItem?.highlight ?? false,
      isFeatured: initialItem?.isFeatured ?? false,
      sortOrder: initialItem?.sortOrder ?? 0
    }
  });

  const status = form.watch('status') ?? OfferStatus.PUBLISHED;
  const highlight = form.watch('highlight') ?? false;
  const isFeatured = form.watch('isFeatured') ?? false;

  async function onSubmit(values: OfferInput) {
    setSubmitting(true);
    try {
      const payload: OfferInput = {
        ...values,
        status: values.status ?? 'DRAFT',
        sortOrder:
          typeof values.sortOrder === 'number'
            ? values.sortOrder
            : Number(values.sortOrder ?? 0)
      };

      const result =
        mode === 'create'
          ? await createOfferAction(payload)
          : await updateOfferAction(initialItem.id, payload);

      if (!result?.success) {
        toast.error(result?.error ?? 'Failed to save offer');
        return;
      }

      toast.success(
        mode === 'create'
          ? 'Offer created successfully.'
          : 'Offer updated successfully.'
      );

      router.refresh();
      if (props.onClose) props.onClose();
      setOpen(false);
    } finally {
      setSubmitting(false);
    }
  }

  const formContent = (
    <ScrollArea className='h-[calc(100vh-200px)]'>
      <form
        className='space-y-4'
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
      >
        <div className='space-y-2'>
          <Label htmlFor='title'>Title</Label>
          <Input
            id='title'
            {...form.register('title', { required: true })}
            required
          />
        </div>

        <div className='space-y-2'>
          <Label htmlFor='subtitle'>Subtitle / short description</Label>
          <Textarea id='subtitle' {...form.register('subtitle')} />
        </div>

        <div className='grid grid-cols-2 gap-4'>
          <div className='space-y-2'>
            <Label>Status</Label>
            <Select
              value={status}
              onValueChange={(value) =>
                form.setValue('status', value as OfferStatus)
              }
            >
              <SelectTrigger>
                <SelectValue placeholder='Status' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={OfferStatus.DRAFT}>Draft</SelectItem>
                <SelectItem value={OfferStatus.PUBLISHED}>Published</SelectItem>
                <SelectItem value={OfferStatus.ARCHIVED}>Archived</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className='space-y-2'>
            <Label htmlFor='badge'>Badge (optional)</Label>
            <Input
              id='badge'
              {...form.register('badge')}
              placeholder='HOT, NEW, EXCLUSIVE, etc.'
            />
          </div>
        </div>

        <div className='space-y-2'>
          <Label htmlFor='ctaLabel'>Button label (CTA)</Label>
          <Input
            id='ctaLabel'
            {...form.register('ctaLabel')}
            placeholder='e.g. Claim now, View details'
          />
        </div>

        <div className='space-y-2'>
          <Label htmlFor='ctaUrl'>Button target URL</Label>
          <Input
            id='ctaUrl'
            {...form.register('ctaUrl')}
            placeholder='/menu/bonuses, /deposit, full URL, etc.'
          />
        </div>

        <div className='space-y-2'>
          <Label htmlFor='imageUrl'>Image URL (optional)</Label>
          <Input id='imageUrl' {...form.register('imageUrl')} />
          <p className='text-muted-foreground text-xs'>
            You can paste a ready image URL or upload a new image below.
          </p>
          <div className='pt-2'>
            <ImageUploader
              title='Upload offer banner'
              maxSize={3}
              onUpload={(url) => {
                form.setValue('imageUrl', url);
              }}
            />
          </div>
        </div>

        <div className='grid grid-cols-2 gap-4'>
          <div className='flex items-center justify-between space-x-2'>
            <div className='space-y-0.5'>
              <Label htmlFor='highlight'>Highlight in feed</Label>
              <p className='text-muted-foreground text-xs'>
                Show with stronger emphasis in the offers feed.
              </p>
            </div>
            <Switch
              id='highlight'
              checked={highlight}
              onCheckedChange={(value) => form.setValue('highlight', value)}
            />
          </div>
          <div className='flex items-center justify-between space-x-2'>
            <div className='space-y-0.5'>
              <Label htmlFor='isFeatured'>Featured (top sections)</Label>
              <p className='text-muted-foreground text-xs'>
                Use in announcement strip or featured block.
              </p>
            </div>
            <Switch
              id='isFeatured'
              checked={isFeatured}
              onCheckedChange={(value) => form.setValue('isFeatured', value)}
            />
          </div>
        </div>

        <div className='space-y-2'>
          <Label htmlFor='sortOrder'>Sort order</Label>
          <Input
            id='sortOrder'
            type='number'
            min={0}
            {...form.register('sortOrder', {
              valueAsNumber: true
            })}
          />
        </div>

        <div className='flex justify-end gap-2 pt-2'>
          <Button
            type='button'
            variant='outline'
            onClick={() => {
              if (props.onClose) props.onClose();
              setOpen(false);
            }}
          >
            Cancel
          </Button>
          <Button type='submit' disabled={submitting}>
            {submitting ? 'Saving...' : mode === 'create' ? 'Create' : 'Save'}
          </Button>
        </div>
      </form>
    </ScrollArea>
  );

  if (mode === 'edit') {
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className='max-w-md sm:max-w-lg'>
          <DialogHeader>
            <DialogTitle>Edit Offer / Announcement</DialogTitle>
          </DialogHeader>
          {formContent}
        </DialogContent>
      </Dialog>
    );
  }

  return formContent;
}
