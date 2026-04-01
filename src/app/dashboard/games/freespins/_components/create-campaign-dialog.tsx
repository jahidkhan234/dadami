'use client';

import { useEffect, useMemo, useTransition } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronDown, Loader2, Users } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { createFreespinCampaignAction } from '@/lib/actions/freespin-campaign.actions';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from '@/components/ui/command';
import { Option } from '@/types/data-table';
import { toast } from 'sonner';

const createFormSchema = z.object({
  userId: z.string().min(1, 'Select a player'),
  gameUuid: z.string().min(1, 'Select a game'),
  title: z
    .string({ required_error: 'Title is required' })
    .min(3, 'Title must be at least 3 characters')
    .max(120, 'Title cannot exceed 120 characters'),
  spins: z
    .number({ invalid_type_error: 'Enter a valid number' })
    .int('Spins must be whole number')
    .min(1, 'Spins must be at least 1')
    .max(5000, 'Spins cannot exceed 5000'),
  validUntil: z.string().min(1, 'Select a valid until date'),
  terms: z
    .string()
    .max(5000, 'Terms cannot exceed 5000 characters')
    .optional()
    .transform((value) => value?.trim() || undefined),
  templateKey: z.string().optional()
});

export type CreateCampaignFormValues = z.infer<typeof createFormSchema>;

export interface PlayerOption {
  id: string;
  name: string | null;
  username: string | null;
  email: string | null;
}

interface CreateCampaignDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  players: PlayerOption[];
  games: Option[];
  initialValues?: Partial<CreateCampaignFormValues>;
}

function formatDateTimeLocal(date: Date): string {
  const pad = (value: number) => value.toString().padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export function CreateCampaignDialog({
  open,
  onOpenChange,
  players,
  games,
  initialValues
}: CreateCampaignDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const defaultValidUntil = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() + 3);
    date.setHours(23, 59, 0, 0);
    return formatDateTimeLocal(date);
  }, []);

  const form = useForm<CreateCampaignFormValues>({
    resolver: zodResolver(createFormSchema),
    defaultValues: {
      userId: '',
      gameUuid: initialValues?.gameUuid ?? '',
      title: initialValues?.title ?? '',
      spins: initialValues?.spins ?? 20,
      validUntil: initialValues?.validUntil ?? defaultValidUntil,
      terms: initialValues?.terms,
      templateKey: initialValues?.templateKey
    }
  });

  useEffect(() => {
    if (open) {
      form.reset({
        userId: initialValues?.userId ?? form.getValues('userId') ?? '',
        gameUuid: initialValues?.gameUuid ?? '',
        title: initialValues?.title ?? '',
        spins: initialValues?.spins ?? 20,
        validUntil: initialValues?.validUntil ?? defaultValidUntil,
        terms: initialValues?.terms,
        templateKey: initialValues?.templateKey
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    open,
    initialValues?.templateKey,
    initialValues?.title,
    initialValues?.gameUuid,
    initialValues?.spins,
    initialValues?.validUntil,
    initialValues?.terms,
    initialValues?.userId
  ]);

  const playerOptions = useMemo(() => {
    return players.map((player) => ({
      value: player.id,
      label: player.name ?? player.username ?? player.email ?? 'Unknown player',
      description: player.email ?? player.username ?? undefined
    }));
  }, [players]);

  const onSubmit = (values: CreateCampaignFormValues) => {
    startTransition(async () => {
      const result = await createFreespinCampaignAction({
        userId: values.userId,
        gameUuid: values.gameUuid,
        title: values.title,
        spins: values.spins,
        validUntil: new Date(values.validUntil).toISOString(),
        terms: values.terms,
        templateKey: values.templateKey
      });

      if (result.success) {
        toast.success('Freespin campaign created');
        form.reset();
        onOpenChange(false);
        router.refresh();
      } else {
        toast.error(result.error ?? 'Failed to create campaign');
      }
    });
  };

  const selectedPlayerLabel = playerOptions.find(
    (option) => option.value === form.watch('userId')
  )?.label;

  const selectedGameLabel = games.find(
    (option) => option.value === form.watch('gameUuid')
  )?.label;

  return (
    <DialogContent className='max-w-xl'>
      <DialogHeader className='space-y-1.5 text-left'>
        <DialogTitle>Create freespin campaign</DialogTitle>
        <DialogDescription>
          Issue spins to a player with a custom expiration and terms.
        </DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
          <FormField
            control={form.control}
            name='userId'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Player</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      type='button'
                      variant='outline'
                      className={cn(
                        'w-full justify-between',
                        !field.value && 'text-muted-foreground'
                      )}
                    >
                      <span className='flex items-center gap-2'>
                        <Users className='h-4 w-4 opacity-60' />
                        {selectedPlayerLabel ?? 'Select player'}
                      </span>
                      <ChevronDown className='h-4 w-4 opacity-60' />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className='w-[320px] p-0' align='start'>
                    <Command>
                      <CommandInput placeholder='Search player...' />
                      <CommandList>
                        <CommandEmpty>No players found.</CommandEmpty>
                        <CommandGroup>
                          {playerOptions.map((option) => (
                            <CommandItem
                              key={option.value}
                              value={option.label}
                              onSelect={() => field.onChange(option.value)}
                            >
                              <div className='flex flex-col'>
                                <span className='font-medium'>
                                  {option.label}
                                </span>
                                {option.description ? (
                                  <span className='text-muted-foreground text-xs'>
                                    {option.description}
                                  </span>
                                ) : null}
                              </div>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name='gameUuid'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Game</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      type='button'
                      variant='outline'
                      className={cn(
                        'w-full justify-between',
                        !field.value && 'text-muted-foreground'
                      )}
                    >
                      <span>{selectedGameLabel ?? 'Select game'}</span>
                      <ChevronDown className='h-4 w-4 opacity-60' />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className='w-[320px] p-0' align='start'>
                    <Command>
                      <CommandInput placeholder='Search games...' />
                      <CommandList>
                        <CommandEmpty>No game found.</CommandEmpty>
                        <CommandGroup>
                          {games.map((game) => (
                            <CommandItem
                              key={game.value}
                              value={game.label}
                              onSelect={() => field.onChange(game.value)}
                            >
                              {game.label}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name='title'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Campaign title</FormLabel>
                <FormControl>
                  <Input placeholder='e.g. Daily slot boost' {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className='grid gap-4 sm:grid-cols-2'>
            <FormField
              control={form.control}
              name='spins'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Total spins</FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      min={1}
                      max={5000}
                      value={field.value}
                      onChange={(event) =>
                        field.onChange(Number(event.target.value))
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name='validUntil'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Valid until</FormLabel>
                  <FormControl>
                    <Input type='datetime-local' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name='terms'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Terms & conditions</FormLabel>
                <FormControl>
                  <Textarea
                    rows={4}
                    placeholder='Optional. Share custom terms that apply to this campaign.'
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <DialogFooter className='gap-2 sm:justify-end'>
            <Button
              type='button'
              variant='outline'
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type='submit' disabled={isPending}>
              {isPending ? (
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
              ) : null}
              Create campaign
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
}
