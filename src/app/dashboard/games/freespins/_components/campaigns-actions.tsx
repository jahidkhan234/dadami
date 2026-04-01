'use client';

import { useMemo, useState } from 'react';

import { Plus, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Option } from '@/types/data-table';

import { CampaignFilters } from './campaign-filters';
import {
  CreateCampaignDialog,
  CreateCampaignFormValues,
  PlayerOption
} from './create-campaign-dialog';

interface QuickCampaignTemplate {
  key: string;
  title: string;
  spins: number;
  durationDays: number;
  description: string;
  gameUuid?: string;
}

interface CampaignsActionsProps {
  players: PlayerOption[];
  games: {
    uuid: string;
    name: string;
    provider: string;
  }[];
  gameOptions: Option[];
  quickTemplates: QuickCampaignTemplate[];
}

export function CampaignsActions({
  players,
  games,
  gameOptions,
  quickTemplates
}: CampaignsActionsProps) {
  const [open, setOpen] = useState(false);
  const [initialValues, setInitialValues] = useState<
    Partial<CreateCampaignFormValues>
  >({});

  const gameSelectOptions = useMemo<Option[]>(
    () =>
      games.map((game) => ({
        value: game.uuid,
        label: `${game.name} · ${game.provider}`
      })),
    [games]
  );

  const handleOpenDialog = (defaults?: Partial<CreateCampaignFormValues>) => {
    setInitialValues(defaults ?? {});
    setOpen(true);
  };

  const handleQuickTemplate = (template: QuickCampaignTemplate) => {
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + template.durationDays);
    expiry.setHours(23, 59, 0, 0);

    handleOpenDialog({
      title: template.title,
      spins: template.spins,
      validUntil: formatDateTimeLocal(expiry),
      gameUuid: template.gameUuid,
      templateKey: template.key
    });
  };

  return (
    <div className='space-y-4'>
      <div className='bg-card/80 flex flex-col gap-3 rounded-lg border p-4 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between'>
        <div className='flex flex-wrap items-center gap-2'>
          <Button
            variant='default'
            className='gap-2'
            onClick={() => handleOpenDialog()}
          >
            <Plus className='h-4 w-4' />
            Create campaign
          </Button>

          {quickTemplates.map((template) => (
            <Button
              key={template.key}
              variant='secondary'
              size='sm'
              className={cn(
                'gap-2 border-dashed',
                !template.gameUuid && 'pointer-events-none opacity-50'
              )}
              onClick={() => handleQuickTemplate(template)}
            >
              <Sparkles className='h-3.5 w-3.5' />
              {template.title}
              <Badge
                variant='outline'
                className='ml-1 rounded-full px-2 text-xs'
              >
                {template.spins} spins
              </Badge>
            </Button>
          ))}
        </div>

        <p className='text-muted-foreground text-xs sm:text-sm'>
          Tip: quick templates pre-fill the form for recurring campaigns.
        </p>
      </div>

      <CampaignFilters gameOptions={gameOptions} />

      <Dialog open={open} onOpenChange={setOpen}>
        <CreateCampaignDialog
          open={open}
          onOpenChange={setOpen}
          players={players}
          games={gameSelectOptions}
          initialValues={initialValues}
        />
      </Dialog>
    </div>
  );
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
