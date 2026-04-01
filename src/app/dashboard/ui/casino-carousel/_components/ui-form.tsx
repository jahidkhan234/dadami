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
  // type CarouselItemInput,
  // type CasinoCarouselItemDto,
  createCasinoCarouselItemAction,
  updateCasinoCarouselItemAction
} from '@/lib/actions/ui.actions';
import {
  CarouselButtonType,
  CarouselPlacement,
  CasinoCarouselItem
} from '@prisma/client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import * as z from 'zod';

export const CarouselItemSchema = z.object({
  // Optional fields – admin can leave these empty
  title: z.string().optional(),
  subtitle: z.string().optional(),
  buttonLabel: z.string().optional(),
  buttonTarget: z.string().optional(),

  // Image is required so we always have something to show on the frontend
  imageUrl: z.string().trim().url('Image URL must be a valid URL'),

  // Button type: optional in form, we default to LINK when missing
  buttonType: z.nativeEnum(CarouselButtonType).optional(),

  isActive: z.boolean().optional(),
  sortOrder: z.coerce.number().int().min(0).optional(),
  // Where this slide appears (casino / offers / home). Optional in form,
  // default will be CASINO when missing.
  placement: z.nativeEnum(CarouselPlacement).optional()
});

export type CarouselItemInput = z.infer<typeof CarouselItemSchema>;

type CasinoCarouselFormProps =
  | {
      mode: 'create';
      initialItem?: undefined;
      onClose?: () => void;
      defaultPlacement?: CarouselPlacement;
    }
  | {
      mode: 'edit';
      initialItem: CasinoCarouselItem;
      onClose?: () => void;
      defaultPlacement?: CarouselPlacement;
    };

export function CasinoCarouselForm(props: CasinoCarouselFormProps) {
  const { mode, initialItem, defaultPlacement } = props as any;
  const router = useRouter();
  const [open, setOpen] = useState(mode === 'edit');
  const [submitting, setSubmitting] = useState(false);
  const form = useForm<CarouselItemInput>({
    resolver: zodResolver(CarouselItemSchema),
    defaultValues: {
      title: initialItem?.title ?? '',
      subtitle: initialItem?.subtitle ?? '',
      imageUrl: initialItem?.imageUrl ?? '',
      buttonLabel: initialItem?.buttonLabel ?? '',
      buttonTarget: initialItem?.buttonTarget ?? '',
      buttonType: initialItem?.buttonType ?? undefined,
      isActive: initialItem?.isActive ?? true,
      sortOrder: initialItem?.sortOrder ?? 0,
      placement:
        initialItem?.placement ?? defaultPlacement ?? CarouselPlacement.CASINO
    }
  });

  const buttonType = form.watch('buttonType') ?? null;
  const buttonTarget = form.watch('buttonTarget') ?? '';
  const isActive = form.watch('isActive') ?? true;
  const placement =
    form.watch('placement') ?? defaultPlacement ?? CarouselPlacement.CASINO;

  async function onSubmit(values: CarouselItemInput) {
    setSubmitting(true);
    try {
      const payload: CarouselItemInput = {
        ...values,
        buttonType: values.buttonType as CarouselButtonType,
        isActive: values.isActive ?? true,
        sortOrder: values.sortOrder as number,
        placement: values.placement as CarouselPlacement
      };

      const result =
        mode === 'create'
          ? await createCasinoCarouselItemAction(payload)
          : await updateCasinoCarouselItemAction(initialItem.id, payload);

      if (!result?.success) {
        toast.error(result?.error ?? 'Failed to save carousel slide');
        return;
      }

      toast.success(
        mode === 'create'
          ? 'Carousel slide created successfully.'
          : 'Carousel slide updated successfully.'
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
          <Label htmlFor='title'>Title (optional)</Label>
          <Input id='title' {...form.register('title')} />
        </div>
        <div className='space-y-2'>
          <Label htmlFor='subtitle'>Subtitle (optional)</Label>
          <Textarea id='subtitle' {...form.register('subtitle')} />
        </div>
        <div className='space-y-2'>
          <Label htmlFor='imageUrl'>Image URL</Label>
          <Input
            id='imageUrl'
            {...form.register('imageUrl', { required: true })}
            required
          />
          <p className='text-muted-foreground text-xs'>
            You can paste a ready image URL or upload a new image below.
          </p>
          <div className='pt-2'>
            <ImageUploader
              title='Upload carousel banner'
              maxSize={3}
              onUpload={(url) => {
                form.setValue('imageUrl', url, { shouldValidate: true });
              }}
            />
          </div>
        </div>
        <div className='space-y-2'>
          <Label htmlFor='buttonLabel'>Button label (optional)</Label>
          <Input id='buttonLabel' {...form.register('buttonLabel')} />
        </div>
        <div className='grid grid-cols-2 gap-4'>
          <div className='space-y-2'>
            <Label>Button type (optional)</Label>
            <Select
              value={buttonType ?? undefined}
              onValueChange={(value) =>
                form.setValue('buttonType', value as CarouselButtonType)
              }
            >
              <SelectTrigger>
                <SelectValue placeholder='No button / select action' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={CarouselButtonType.BONUS}>
                  Bonus page
                </SelectItem>
                <SelectItem value={CarouselButtonType.PLAY_GAME}>
                  Open game / lobby
                </SelectItem>
                <SelectItem value={CarouselButtonType.LINK}>
                  Open link
                </SelectItem>
              </SelectContent>
            </Select>
            <p className='text-muted-foreground text-xs'>
              Jodi kono button na chai, type na nileo hobe. Button shudhu label
              & type thakle dekhabe.
            </p>
          </div>
          <div className='space-y-2'>
            <Label htmlFor='buttonTarget'>Button target</Label>
            {buttonType === CarouselButtonType.PLAY_GAME ? (
              <div className='space-y-1'>
                <Select
                  value={buttonTarget}
                  onValueChange={(value) =>
                    form.setValue('buttonTarget', value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder='Select a game or lobby' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='live_casino_lobby'>
                      Live Casino Lobby
                    </SelectItem>
                    <SelectItem value='popular_slots'>Popular Slots</SelectItem>
                    <SelectItem value='aviator'>Aviator</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  id='buttonTarget'
                  className='mt-2'
                  value={buttonTarget}
                  onChange={(e) =>
                    form.setValue('buttonTarget', e.target.value)
                  }
                  placeholder='Custom game UUID or slug (optional override)'
                />
              </div>
            ) : (
              <Input
                id='buttonTarget'
                value={buttonTarget}
                onChange={(e) =>
                  form.setValue('buttonTarget', e.target.value ?? '')
                }
                placeholder={
                  buttonType === CarouselButtonType.BONUS
                    ? 'Bonus id/code (e.g. WELCOME100)'
                    : 'https://example.com/promo'
                }
              />
            )}
          </div>
        </div>
        <div className='space-y-2'>
          <Label>Placement</Label>
          <Select
            value={placement}
            onValueChange={(value) =>
              form.setValue('placement', value as CarouselPlacement)
            }
          >
            <SelectTrigger>
              <SelectValue placeholder='Select placement' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={CarouselPlacement.CASINO}>
                Casino homepage
              </SelectItem>
              <SelectItem value={CarouselPlacement.OFFERS}>
                Offers page
              </SelectItem>
              <SelectItem value={CarouselPlacement.HOME}>
                Home (generic)
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className='grid grid-cols-2 gap-4'>
          <div className='flex items-center justify-between space-x-2'>
            <div className='space-y-0.5'>
              <Label htmlFor='isActive'>Active</Label>
              <p className='text-muted-foreground text-xs'>
                Show this slide in the casino carousel.
              </p>
            </div>
            <Switch
              id='isActive'
              checked={isActive}
              onCheckedChange={(value) => form.setValue('isActive', value)}
            />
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
            <DialogTitle>Edit Carousel Slide</DialogTitle>
          </DialogHeader>
          {formContent}
        </DialogContent>
      </Dialog>
    );
  }

  return formContent;
}
