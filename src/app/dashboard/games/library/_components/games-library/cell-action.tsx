'use client';

import {
  IconDotsVertical,
  IconFlame,
  IconPencil,
  IconSparkles,
  IconStar,
  IconToggleLeft,
  IconTrophy,
  IconViewfinder
} from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useEffect, useMemo, useState, useTransition } from 'react';
import type { Control } from 'react-hook-form';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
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
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import {
  type GameHighlightField,
  toggleGameFlagAction,
  toggleGameStatusAction,
  updateGameAdminSettingsAction
} from '@/lib/actions/game.actions';
import type { GameLibraryRow } from './types';

interface CellActionProps {
  data: GameLibraryRow;
}

type GameFormValues = {
  name: string;
  provider: string;
  type: string;
  technology: string;
  imageUrl: string;
  label: string;
  searchText: string;
  sortOrder: string;
  priority: string;
  hasLobby: boolean;
  hasFreespins: boolean;
  hasTables: boolean;
  freespinValidUntilFullDay: boolean;
  isMobile: boolean;
  isActive: boolean;
  isFavorite: boolean;
  isPopular: boolean;
  isPromoted: boolean;
  isNew: boolean;
  isHot: boolean;
  isExclusive: boolean;
  showInLobby: boolean;
  showInMobile: boolean;
  rtp: string;
  volatility: string;
  reelsCount: string;
  linesCount: string;
  customCategory: string;
  adminTags: string;
  adminNotes: string;
  allowedCountries: string;
  blockedCountries: string;
  availableFrom: string;
  availableUntil: string;
  minBet: string;
  maxBet: string;
  maxWin: string;
  seoTitle: string;
  seoDescription: string;
  marketingBanner: string;
  gameProviderId: string;
  viewCount: string;
  playCount: string;
  favoriteCount: string;
  rawData: string;
};

type StringFieldKey = {
  [K in keyof GameFormValues]: GameFormValues[K] extends string ? K : never;
}[keyof GameFormValues];

type BooleanFieldKey = {
  [K in keyof GameFormValues]: GameFormValues[K] extends boolean ? K : never;
}[keyof GameFormValues];

type HighlightField = Extract<
  GameHighlightField,
  'isFavorite' | 'isPopular' | 'isPromoted' | 'isHot' | 'isNew'
>;

const banglaDateFormatter = new Intl.DateTimeFormat('bn-BD', {
  dateStyle: 'medium',
  timeStyle: 'short'
});

const formatDateTimeLocal = (value?: Date | string | null) => {
  if (!value) return '';
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '';
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 16);
};

const formatDateTimeBangla = (value?: Date | string | null) => {
  if (!value) return '—';
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '—';
  return banglaDateFormatter.format(date);
};

const decimalToString = (value: unknown) => {
  if (value === null || value === undefined) return '';
  try {
    return String(value);
  } catch {
    return '';
  }
};

const jsonStringify = (value: unknown) => {
  if (value === null || value === undefined) return '';
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return '';
  }
};

const parseCommaSeparatedList = (value: string) =>
  value
    .split(',')
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);

const parseCountryListInput = (value: string) =>
  value
    .split(/[\s,]+/)
    .map((entry) => entry.trim().toUpperCase())
    .filter((entry) => entry.length > 0);

const arraysEqual = (
  a: string[] | null | undefined,
  b: string[] | null | undefined
) => {
  const arrA = (a ?? [])
    .map((value) => value.trim())
    .filter(Boolean)
    .sort();
  const arrB = (b ?? [])
    .map((value) => value.trim())
    .filter(Boolean)
    .sort();
  if (arrA.length !== arrB.length) return false;
  return arrA.every((value, index) => value === arrB[index]);
};

const createDefaultFormValues = (game: GameLibraryRow): GameFormValues => ({
  name: game.name ?? '',
  provider: game.provider ?? '',
  type: game.type ?? '',
  technology: game.technology ?? '',
  imageUrl: game.imageUrl ?? '',
  label: game.label ?? '',
  searchText: game.searchText ?? '',
  sortOrder:
    typeof game.sortOrder === 'number' && Number.isFinite(game.sortOrder)
      ? String(game.sortOrder)
      : '',
  priority:
    typeof game.priority === 'number' && Number.isFinite(game.priority)
      ? String(game.priority)
      : '',
  hasLobby: game.hasLobby ?? false,
  hasFreespins: game.hasFreespins ?? false,
  hasTables: game.hasTables ?? false,
  freespinValidUntilFullDay: game.freespinValidUntilFullDay ?? false,
  isMobile: game.isMobile ?? false,
  isActive: game.isActive ?? false,
  isFavorite: game.isFavorite ?? false,
  isPopular: game.isPopular ?? false,
  isPromoted: game.isPromoted ?? false,
  isNew: game.isNew ?? false,
  isHot: game.isHot ?? false,
  isExclusive: game.isExclusive ?? false,
  showInLobby: game.showInLobby ?? false,
  showInMobile: game.showInMobile ?? false,
  rtp:
    typeof game.rtp === 'number' && Number.isFinite(game.rtp)
      ? String(game.rtp)
      : '',
  volatility: game.volatility ?? '',
  reelsCount: game.reelsCount ?? '',
  linesCount:
    typeof game.linesCount === 'number' && Number.isFinite(game.linesCount)
      ? String(game.linesCount)
      : '',
  customCategory: game.customCategory ?? '',
  adminTags: (game.adminTags ?? []).join(', '),
  adminNotes: game.adminNotes ?? '',
  allowedCountries: (game.allowedCountries ?? []).join(', '),
  blockedCountries: (game.blockedCountries ?? []).join(', '),
  availableFrom: formatDateTimeLocal(game.availableFrom ?? null),
  availableUntil: formatDateTimeLocal(game.availableUntil ?? null),
  minBet: decimalToString(game.minBet),
  maxBet: decimalToString(game.maxBet),
  maxWin: decimalToString(game.maxWin),
  seoTitle: game.seoTitle ?? '',
  seoDescription: game.seoDescription ?? '',
  marketingBanner: game.marketingBanner ?? '',
  gameProviderId: game.gameProviderId ?? '',
  viewCount:
    typeof game.viewCount === 'number' && Number.isFinite(game.viewCount)
      ? String(game.viewCount)
      : '',
  playCount:
    typeof game.playCount === 'number' && Number.isFinite(game.playCount)
      ? String(game.playCount)
      : '',
  favoriteCount:
    typeof game.favoriteCount === 'number' &&
    Number.isFinite(game.favoriteCount)
      ? String(game.favoriteCount)
      : '',
  rawData: jsonStringify(game.rawData)
});

const buildUpdates = (
  values: GameFormValues,
  original: GameLibraryRow
): { updates: Record<string, unknown>; error?: string } => {
  const updates: Record<string, unknown> = {};

  const requiredPairs: StringFieldKey[] = [
    'name',
    'provider',
    'type',
    'technology',
    'imageUrl',
    'searchText'
  ];

  for (const field of requiredPairs) {
    const newValue = values[field].trim();
    if (!newValue.length) {
      return {
        updates: {},
        error: `“${field}” ফাঁকা রাখা যাবে না।`
      };
    }
    const originalValue = (original as Record<string, unknown>)[field];
    if (typeof originalValue !== 'string' || originalValue !== newValue) {
      updates[field] = newValue;
    }
  }

  const optionalStringFields: StringFieldKey[] = [
    'label',
    'volatility',
    'reelsCount',
    'customCategory',
    'seoTitle',
    'seoDescription',
    'marketingBanner',
    'gameProviderId'
  ];

  for (const field of optionalStringFields) {
    const newValue = values[field].trim();
    const originalValue = (original as Record<string, unknown>)[field];
    const normalizedOriginal =
      typeof originalValue === 'string' && originalValue.length
        ? originalValue
        : null;
    const normalizedNew = newValue.length ? newValue : null;
    if (normalizedNew !== normalizedOriginal) {
      updates[field] = normalizedNew;
    }
  }

  const booleanFields: BooleanFieldKey[] = [
    'hasLobby',
    'hasFreespins',
    'hasTables',
    'freespinValidUntilFullDay',
    'isMobile',
    'isActive',
    'isFavorite',
    'isPopular',
    'isPromoted',
    'isNew',
    'isHot',
    'isExclusive',
    'showInLobby',
    'showInMobile'
  ];

  for (const field of booleanFields) {
    const newValue = values[field];
    const originalValue = (original as Record<string, unknown>)[field];
    if (typeof originalValue !== 'boolean' || originalValue !== newValue) {
      updates[field] = newValue;
    }
  }

  const parseInteger = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed.length) return null;
    const parsed = Number.parseInt(trimmed, 10);
    return Number.isNaN(parsed) ? null : parsed;
  };

  const integerFields: StringFieldKey[] = [
    'linesCount',
    'priority',
    'sortOrder',
    'viewCount',
    'playCount',
    'favoriteCount'
  ];
  const nullableIntegerFields = new Set<StringFieldKey>(['linesCount']);

  for (const field of integerFields) {
    const parsed = parseInteger(values[field]);
    const originalValue = (original as Record<string, unknown>)[field];
    const normalizedOriginal =
      typeof originalValue === 'number' && Number.isFinite(originalValue)
        ? originalValue
        : null;
    if (parsed === null) {
      if (nullableIntegerFields.has(field)) {
        if (normalizedOriginal !== null) {
          updates[field] = null;
        }
      }
      continue;
    }
    if (parsed !== normalizedOriginal) {
      updates[field] = parsed;
    }
  }

  const parseFloatOrNull = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed.length) return null;
    const parsed = Number.parseFloat(trimmed);
    return Number.isNaN(parsed) ? null : parsed;
  };

  const rtpValue = parseFloatOrNull(values.rtp);
  const originalRtp =
    typeof original.rtp === 'number' && Number.isFinite(original.rtp)
      ? original.rtp
      : null;
  if (rtpValue !== originalRtp) {
    updates.rtp = rtpValue;
  }

  const decimalFields: Array<{ key: StringFieldKey; name: string }> = [
    { key: 'minBet', name: 'minBet' },
    { key: 'maxBet', name: 'maxBet' },
    { key: 'maxWin', name: 'maxWin' }
  ];

  for (const { key, name } of decimalFields) {
    const newValue = values[key].trim();
    const normalizedNew = newValue.length ? newValue : null;
    const originalValue = (original as Record<string, unknown>)[name];
    const normalizedOriginal = originalValue
      ? decimalToString(originalValue)
      : '';
    if (normalizedNew ?? '' !== normalizedOriginal) {
      updates[name] = normalizedNew;
    }
  }

  const availableFromIso = (() => {
    const trimmed = values.availableFrom.trim();
    if (!trimmed.length) return null;
    const date = new Date(trimmed);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  })();

  const availableUntilIso = (() => {
    const trimmed = values.availableUntil.trim();
    if (!trimmed.length) return null;
    const date = new Date(trimmed);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  })();

  const originalAvailableFrom = original.availableFrom
    ? new Date(original.availableFrom).toISOString()
    : null;
  const originalAvailableUntil = original.availableUntil
    ? new Date(original.availableUntil).toISOString()
    : null;

  if (availableFromIso !== originalAvailableFrom) {
    updates.availableFrom = availableFromIso;
  }

  if (availableUntilIso !== originalAvailableUntil) {
    updates.availableUntil = availableUntilIso;
  }

  const adminTags = parseCommaSeparatedList(values.adminTags);
  if (!arraysEqual(adminTags, original.adminTags ?? [])) {
    updates.adminTags = adminTags;
  }

  const adminNotes = values.adminNotes.trim().length
    ? values.adminNotes.trim()
    : null;
  if ((original.adminNotes ?? null) !== adminNotes) {
    updates.adminNotes = adminNotes;
  }

  const allowedCountries = parseCountryListInput(values.allowedCountries);
  if (!arraysEqual(allowedCountries, original.allowedCountries ?? [])) {
    updates.allowedCountries = allowedCountries;
  }

  const blockedCountries = parseCountryListInput(values.blockedCountries);
  if (!arraysEqual(blockedCountries, original.blockedCountries ?? [])) {
    updates.blockedCountries = blockedCountries;
  }

  if (values.rawData.trim().length) {
    try {
      const parsed = JSON.parse(values.rawData);
      if (jsonStringify(parsed) !== jsonStringify(original.rawData)) {
        updates.rawData = parsed;
      }
    } catch {
      return {
        updates: {},
        error: 'Raw JSON বৈধ নয়। আবার যাচাই করে দিন।'
      };
    }
  } else if (original.rawData) {
    updates.rawData = null;
  }

  return { updates };
};

const HighlightBadge = ({
  active,
  label,
  className
}: {
  active: boolean;
  label: string;
  className: string;
}) => (
  <Badge
    variant={active ? 'default' : 'outline'}
    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${className}`}
  >
    {label}
  </Badge>
);

const SectionCard = ({
  title,
  subtitle,
  children
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) => (
  <div className='mb-2 rounded-lg border border-dashed border-emerald-500/20 bg-emerald-500/5 p-4 shadow-sm'>
    <div className='mb-3 space-y-1'>
      <h3 className='text-base font-semibold text-emerald-300'>{title}</h3>
      {subtitle ? (
        <p className='text-muted-foreground text-sm'>{subtitle}</p>
      ) : null}
    </div>
    <div className='grid gap-4'>{children}</div>
  </div>
);

export const CellAction: React.FC<CellActionProps> = ({ data }) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isSaving, setIsSaving] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [gameState, setGameState] = useState<GameLibraryRow>(data);

  const form = useForm<GameFormValues>({
    mode: 'onBlur',
    defaultValues: createDefaultFormValues(data)
  });

  useEffect(() => {
    setGameState(data);
  }, [data]);

  useEffect(() => {
    form.reset(createDefaultFormValues(gameState));
  }, [gameState, form]);

  const handleToggleStatus = () => {
    startTransition(async () => {
      const result = await toggleGameStatusAction(gameState.uuid);
      if (result.success && result.game) {
        toast.success(
          `${result.game.name} এখন ${result.game.isActive ? 'সক্রিয়' : 'নিষ্ক্রিয়'}`
        );
        setGameState((prev) => ({
          ...prev,
          isActive: result.game?.isActive ?? prev.isActive
        }));
        form.setValue('isActive', result.game.isActive);
        router.refresh();
      } else {
        toast.error(result.error ?? 'স্ট্যাটাস পরিবর্তন করা যায়নি');
      }
    });
  };

  const handleToggleFlag = (
    field: HighlightField,
    label: string,
    toastLabel: string
  ) => {
    startTransition(async () => {
      const result = await toggleGameFlagAction(gameState.uuid, field);
      if (result.success && result.game) {
        toast.success(
          `${result.game.name} ${result.enabled ? 'এখন' : 'আর'} ${toastLabel}`
        );
        setGameState((prev) => ({
          ...prev,
          isFavorite: result.game?.isFavorite ?? prev.isFavorite,
          isPromoted: result.game?.isPromoted ?? prev.isPromoted,
          isHot: result.game?.isHot ?? prev.isHot,
          isNew: result.game?.isNew ?? prev.isNew,
          isPopular: result.game?.isPopular ?? prev.isPopular
        }));
        form.setValue(field, result.game[field]);
        router.refresh();
      } else {
        toast.error(result.error ?? `${label} পরিবর্তন করা যায়নি`);
      }
    });
  };

  const handleSaveGameDetails = async (values: GameFormValues) => {
    setIsSaving(true);
    try {
      const { updates, error } = buildUpdates(values, gameState);

      if (error) {
        toast.error(error);
        return;
      }

      if (!Object.keys(updates).length) {
        toast.info('কোনো পরিবর্তন শনাক্ত হয়নি।');
        return;
      }

      const result = await updateGameAdminSettingsAction({
        uuid: gameState.uuid,
        updates
      });

      if (!result.success || !result.game) {
        toast.error(result.error ?? 'ডেটা সংরক্ষণ করা যায়নি');
        return;
      }

      router.refresh();
      toast.success('গেমের তথ্য সফলভাবে আপডেট হয়েছে');
      setGameState(result.game);
      form.reset(createDefaultFormValues(result.game));
      setIsEditOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  const highlightBadges = useMemo(() => {
    return [
      {
        label: 'Popular',
        active: gameState.isPopular,
        className:
          'bg-amber-200/80 text-amber-900 border-amber-200 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-400/40'
      },
      {
        label: 'Favourite',
        active: gameState.isFavorite,
        className:
          'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-950 dark:text-purple-300 dark:border-purple-800'
      },
      {
        label: 'Featured',
        active: gameState.isPromoted,
        className:
          'bg-sky-100 text-sky-700 border-sky-200 dark:bg-sky-950 dark:text-sky-300 dark:border-sky-800'
      },
      {
        label: 'Hot',
        active: gameState.isHot,
        className:
          'bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-950 dark:text-orange-300 dark:border-orange-800'
      },
      {
        label: 'New',
        active: gameState.isNew,
        className:
          'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800'
      },
      {
        label: 'Exclusive',
        active: gameState.isExclusive,
        className:
          'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-800'
      }
    ];
  }, [
    gameState.isExclusive,
    gameState.isFavorite,
    gameState.isHot,
    gameState.isNew,
    gameState.isPopular,
    gameState.isPromoted
  ]);

  const highlightControls: Array<{
    field: BooleanFieldKey & HighlightField;
    label: string;
    description: string;
    tone: string;
    toastLabel: string;
  }> = [
    {
      field: 'isPopular',
      label: 'Popular ব্যাজ',
      description:
        'এই ব্যাজ চালু থাকলে গেমটি প্লেয়ার হোম এবং প্রমোশন সেকশনে সবসময় অগ্রাধিকার পাবে।',
      tone: 'text-amber-400',
      toastLabel: 'পপুলার ব্যাজে যুক্ত হয়েছে'
    },
    {
      field: 'isFavorite',
      label: 'Favourite তালিকার জন্য',
      description:
        'এডমিন পছন্দের গেম হিসেবে তালিকায় দেখাতে এই অপশন চালু রাখুন।',
      tone: 'text-purple-400',
      toastLabel: 'ফেভারিট তালিকায় যুক্ত হয়েছে'
    },
    {
      field: 'isPromoted',
      label: 'Featured ব্যাজ',
      description: 'প্রমোশন ব্লকে বিশেষ করে দৃষ্টিগোচর করার জন্য অন/অফ করুন।',
      tone: 'text-sky-400',
      toastLabel: 'ফিচার্ড ব্যাজে যুক্ত হয়েছে'
    },
    {
      field: 'isHot',
      label: 'Hot ব্যাজ',
      description: 'ট্রেন্ডিং বা তপ্ত অফার বোঝাতে হট ব্যাজ ব্যবহার করুন।',
      tone: 'text-orange-400',
      toastLabel: 'হট ব্যাজে যুক্ত হয়েছে'
    },
    {
      field: 'isNew',
      label: 'New ব্যাজ',
      description: 'নতুন যুক্ত হওয়া গেমগুলোকে আলাদা করে দেখানোর জন্য।',
      tone: 'text-emerald-400',
      toastLabel: 'নিউ ব্যাজে যুক্ত হয়েছে'
    }
  ];

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant='ghost' className='h-8 w-8 p-0'>
            <span className='sr-only'>অ্যাকশন মেনু খুলুন</span>
            <IconDotsVertical className='h-4 w-4' />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' className='w-64'>
          <DropdownMenuLabel>{gameState.name}</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => setIsViewOpen(true)}>
            <IconViewfinder className='mr-2 h-4 w-4' /> বিস্তারিত দেখুন
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setIsEditOpen(true)}>
            <IconPencil className='mr-2 h-4 w-4' /> এডিট ফর্ম খুলুন
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={handleToggleStatus} disabled={isPending}>
            <IconToggleLeft className='mr-2 h-4 w-4' />
            {gameState.isActive
              ? 'তৎক্ষণাৎ নিষ্ক্রিয় করুন'
              : 'তৎক্ষণাৎ সক্রিয় করুন'}
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={() =>
              handleToggleFlag(
                'isPopular',
                'Popular ব্যাজ',
                'পপুলার ব্যাজে যোগ হল'
              )
            }
            disabled={isPending}
          >
            <IconSparkles className='mr-2 h-4 w-4 text-amber-400' /> Popular
            ব্যাজ টগল
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              handleToggleFlag(
                'isFavorite',
                'Favourite ট্যাগ',
                'ফেভারিট ব্যাজে যোগ হল'
              )
            }
            disabled={isPending}
          >
            <IconStar className='mr-2 h-4 w-4 text-purple-400' /> Favourite টগল
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              handleToggleFlag(
                'isPromoted',
                'Featured ট্যাগ',
                'ফিচার্ড ব্যাজে যোগ হল'
              )
            }
            disabled={isPending}
          >
            <IconSparkles className='mr-2 h-4 w-4 text-sky-400' /> Featured টগল
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              handleToggleFlag('isHot', 'Hot ট্যাগ', 'হট ব্যাজে যোগ হল')
            }
            disabled={isPending}
          >
            <IconFlame className='mr-2 h-4 w-4 text-orange-400' /> Hot ব্যাজ টগল
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              handleToggleFlag('isNew', 'New ট্যাগ', 'নিউ ব্যাজে যোগ হল')
            }
            disabled={isPending}
          >
            <IconTrophy className='mr-2 h-4 w-4 text-emerald-400' /> New ব্যাজ
            টগল
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className='min-w-7xl'>
          <DialogHeader className='space-y-1 text-left'>
            <DialogTitle className='text-2xl font-semibold text-emerald-900 dark:text-emerald-200'>
              {gameState.name}
            </DialogTitle>
            <DialogDescription className='text-sm text-emerald-900/70 dark:text-emerald-100/70'>
              {gameState.provider} • {gameState.type} • {gameState.technology}
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className='h-[70dvh] pr-4'>
            <div className='space-y-6'>
              <SectionCard
                title='হাইলাইট ব্যাজ'
                subtitle='জনপ্রিয়তা বোঝানোর জন্য ব্যাজগুলোর বর্তমান অবস্থা'
              >
                <div className='flex flex-wrap gap-2'>
                  {highlightBadges.map((badge) => (
                    <HighlightBadge
                      key={badge.label}
                      active={badge.active}
                      label={badge.label}
                      className={badge.className}
                    />
                  ))}
                </div>
              </SectionCard>

              <SectionCard
                title='মৌলিক তথ্য'
                subtitle='লবিতে প্রদর্শিত প্রধান পরিচিতি'
              >
                <InfoGrid
                  items={[
                    ['গেমের নাম', gameState.name],
                    ['প্রোভাইডার', gameState.provider],
                    ['ধরন', gameState.type],
                    ['প্রযুক্তি', gameState.technology],
                    ['লেবেল', gameState.label ?? '—'],
                    ['সোর্ট অর্ডার', String(gameState.sortOrder ?? 0)],
                    ['প্রায়োরিটি', String(gameState.priority ?? 0)],
                    ['সার্চ টেক্সট', gameState.searchText]
                  ]}
                />
              </SectionCard>

              <SectionCard
                title='দৃশ্যমানতা ও অ্যাক্সেস'
                subtitle='যেসব প্ল্যাটফর্ম এবং সেকশনে গেমটি দেখানো হবে'
              >
                <InfoGrid
                  items={[
                    ['সক্রিয়', gameState.isActive ? 'হ্যাঁ' : 'না'],
                    ['লবিতে দেখান', gameState.showInLobby ? 'হ্যাঁ' : 'না'],
                    ['মোবাইলে দেখান', gameState.showInMobile ? 'হ্যাঁ' : 'না'],
                    ['মোবাইল ভার্সন', gameState.isMobile ? 'হ্যাঁ' : 'না'],
                    ['লবি সাপোর্ট', gameState.hasLobby ? 'হ্যাঁ' : 'না'],
                    [
                      'ফ্রি-স্পিন সাপোর্ট',
                      gameState.hasFreespins ? 'হ্যাঁ' : 'না'
                    ],
                    ['টেবিল সাপোর্ট', gameState.hasTables ? 'হ্যাঁ' : 'না'],
                    [
                      'ফ্রি-স্পিন পূর্ণদিন',
                      gameState.freespinValidUntilFullDay ? 'হ্যাঁ' : 'না'
                    ]
                  ]}
                />
              </SectionCard>

              <SectionCard
                title='পরিসংখ্যান ও সীমা'
                subtitle='গেমের পারফরম্যান্স ও আর্থিক সীমাবদ্ধতা'
              >
                <InfoGrid
                  items={[
                    [
                      'RTP',
                      typeof gameState.rtp === 'number'
                        ? `${gameState.rtp.toFixed(2)}%`
                        : '—'
                    ],
                    ['ভোলাটিলিটি', gameState.volatility ?? '—'],
                    ['রিল', gameState.reelsCount ?? '—'],
                    [
                      'লাইন',
                      typeof gameState.linesCount === 'number'
                        ? String(gameState.linesCount)
                        : '—'
                    ],
                    ['মিনিমাম বেট', decimalToString(gameState.minBet) || '—'],
                    ['ম্যাক্স বেট', decimalToString(gameState.maxBet) || '—'],
                    ['সর্বোচ্চ জয়', decimalToString(gameState.maxWin) || '—'],
                    ['ভিউ কাউন্ট', String(gameState.viewCount ?? 0)],
                    ['প্লে কাউন্ট', String(gameState.playCount ?? 0)],
                    ['ফেভারিট কাউন্ট', String(gameState.favoriteCount ?? 0)]
                  ]}
                />
              </SectionCard>

              <SectionCard
                title='উপলব্ধতার সময়সূচী'
                subtitle='কোন সময় থেকে কোন সময় পর্যন্ত গেমটি চালু থাকবে'
              >
                <InfoGrid
                  items={[
                    [
                      'শুরু',
                      formatDateTimeBangla(gameState.availableFrom ?? null)
                    ],
                    [
                      'শেষ',
                      formatDateTimeBangla(gameState.availableUntil ?? null)
                    ]
                  ]}
                />
              </SectionCard>

              <SectionCard
                title='ভৌগোলিক সীমা'
                subtitle='কোন দেশগুলোতে এই গেম চালু বা বন্ধ'
              >
                <div className='grid gap-4 sm:grid-cols-2'>
                  <CountryList
                    title='যেসব দেশে অনুমতি আছে'
                    entries={gameState.allowedCountries ?? []}
                    emptyFallback='সব দেশেই দৃশ্যমান'
                    tone='text-emerald-300'
                  />
                  <CountryList
                    title='যেসব দেশে বন্ধ'
                    entries={gameState.blockedCountries ?? []}
                    emptyFallback='কোনো দেশ ব্লক করা নেই'
                    tone='text-rose-300'
                  />
                </div>
              </SectionCard>

              <SectionCard
                title='SEO ও মার্কেটিং'
                subtitle='সার্চ রেজাল্ট ও প্রচারণার তথ্য'
              >
                <InfoGrid
                  items={[
                    ['SEO শিরোনাম', gameState.seoTitle ?? '—'],
                    ['SEO বিবরণ', gameState.seoDescription ?? '—'],
                    ['মার্কেটিং ব্যানার', gameState.marketingBanner ?? '—'],
                    ['গেম প্রোভাইডার আইডি', gameState.gameProviderId ?? '—']
                  ]}
                />
              </SectionCard>

              <SectionCard
                title='র প্রড ডাটা'
                subtitle='সিঙ্ক সোর্স থেকে পাওয়া কাঁচা JSON'
              >
                <div className='rounded-md border border-emerald-500/30 bg-black p-3 dark:bg-black/60'>
                  <pre
                    className='max-h-80 cursor-pointer overflow-auto text-xs text-white'
                    onClick={() => {
                      navigator.clipboard.writeText(
                        jsonStringify(gameState) || 'কোনো ডাটা পাওয়া যায়নি'
                      );
                      toast.success('ডাটা ক্লিপবোর্ডে কপি করা হয়েছে');
                    }}
                  >
                    {jsonStringify(gameState) || 'কোনো ডাটা পাওয়া যায়নি'}
                  </pre>
                </div>
              </SectionCard>
            </div>
          </ScrollArea>

          <DialogFooter className='justify-between'>
            <Button variant='outline' onClick={() => setIsViewOpen(false)}>
              বন্ধ করুন
            </Button>
            <Button
              onClick={() => {
                setIsViewOpen(false);
                setIsEditOpen(true);
              }}
            >
              এডিট ফর্ম খুলুন
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className='min-w-5xl'>
          <DialogHeader className='space-y-1 text-left'>
            <DialogTitle className='text-2xl font-semibold text-emerald-200'>
              “{gameState.name}” আপডেট করুন
            </DialogTitle>
            <DialogDescription className='text-sm text-emerald-100/70'>
              ফর্মের প্রতিটি ঘরে বাংলায় নির্দেশনা আছে। যেগুলো পরিবর্তন করবেন
              শুধু সেগুলোই সার্ভারে পাঠানো হবে।
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSaveGameDetails)}>
              <ScrollArea className='h-[calc(100dvh-300px)]'>
                <SectionCard
                  title='মৌলিক তথ্য'
                  subtitle='গেমের যে তথ্যগুলো লবিতে দেখানো হয়'
                >
                  <div className='grid gap-4 sm:grid-cols-2'>
                    <TextField
                      control={form.control}
                      name='name'
                      label='গেমের নাম'
                      placeholder='উদাহরণ: Lucky Seven Deluxe'
                      description='লবিতে ও রিপোর্টে যে নাম প্রদর্শিত হবে।'
                    />
                    <TextField
                      control={form.control}
                      name='provider'
                      label='প্রোভাইডার'
                      placeholder='উদাহরণ: Evolution'
                      description='খেলাটি কোন স্টুডিও থেকে এসেছে।'
                    />
                    <TextField
                      control={form.control}
                      name='type'
                      label='গেমের ধরন'
                      placeholder='উদাহরণ: Slots'
                      description='ফিল্টার ও ক্যাটাগরিতে ব্যবহার হয়।'
                    />
                    <TextField
                      control={form.control}
                      name='technology'
                      label='প্রযুক্তি'
                      placeholder='উদাহরণ: HTML5'
                      description='গেম লোডার কোন টেকনোলজি ব্যবহার করবে।'
                    />
                    <TextField
                      control={form.control}
                      name='imageUrl'
                      label='প্রধান ইমেজ লিংক'
                      placeholder='https://...'
                      description='হোম ও ক্যারাউজেলে ব্যবহৃত ব্যানার ছবি।'
                    />
                    <TextField
                      control={form.control}
                      name='label'
                      label='অতিরিক্ত লেবেল'
                      placeholder='উদাহরণ: নতুন রিলিজ'
                      description='যদি আলাদা ট্যাগ দেখাতে চান।'
                    />
                    <TextField
                      control={form.control}
                      name='searchText'
                      label='সার্চ কীওয়ার্ড'
                      placeholder='গেমের নাম + প্রোভাইডার'
                      description='সার্চ ইনডেক্স অপ্টিমাইজ করতে এখানে প্রাসঙ্গিক শব্দ দিন।'
                    />
                    <TextField
                      control={form.control}
                      name='gameProviderId'
                      label='Game Provider ID'
                      placeholder='প্রযোজ্য হলে আইডি দিন'
                      description='ড্যাশবোর্ডের প্রোভাইডার ম্যাপিংয়ের জন্য।'
                    />
                  </div>
                </SectionCard>

                <SectionCard
                  title='সোর্ট ও দৃশ্যমানতা'
                  subtitle='গেম কোন কাতারে কত অগ্রাধিকার নিয়ে থাকবে'
                >
                  <div className='grid gap-4 sm:grid-cols-2'>
                    <NumberField
                      control={form.control}
                      name='sortOrder'
                      label='Sort Order'
                      description='ছোট সংখ্যা মানে তালিকায় উপরের দিকে।'
                    />
                    <NumberField
                      control={form.control}
                      name='priority'
                      label='Priority স্কোর'
                      description='০ থেকে ১০০ এর মধ্যে র‍্যাংকিং স্কোর।'
                    />
                  </div>
                  <div className='grid gap-4 sm:grid-cols-2'>
                    <SwitchField
                      control={form.control}
                      name='isActive'
                      label='গেম চালু থাকবে'
                      description='বন্ধ করলে খেলোয়াড় এই গেম আর চালু করতে পারবে না।'
                    />
                    <SwitchField
                      control={form.control}
                      name='showInLobby'
                      label='মেইন লবিতে দেখান'
                      description='বন্ধ করলে শুধুমাত্র সার্চের মাধ্যমে পাওয়া যাবে।'
                    />
                    <SwitchField
                      control={form.control}
                      name='showInMobile'
                      label='মোবাইল লবিতে দেখান'
                      description='মোবাইল ইউজারদের জন্য আলাদা দৃশ্যমানতা নিয়ন্ত্রণ।'
                    />
                    <SwitchField
                      control={form.control}
                      name='freespinValidUntilFullDay'
                      label='ফ্রি-স্পিন পূর্ণদিন চলবে'
                      description='চালু থাকলে gültig তারিখ ০০:০০ পর্যন্ত থাকবে।'
                    />
                  </div>
                </SectionCard>

                <SectionCard
                  title='ব্যাজ ও প্রমোশন ফোকাস'
                  subtitle='জনপ্রিয়/নতুন/ফিচার্ড ব্যাজ গুলো এখান থেকে টগল করুন'
                >
                  <div className='grid gap-3 sm:grid-cols-2'>
                    {highlightControls.map((item) => (
                      <FormField
                        key={item.field}
                        control={form.control}
                        name={item.field}
                        render={({ field }) => (
                          <FormItem className='flex items-center justify-between gap-4 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-4'>
                            <div className='space-y-1'>
                              <FormLabel
                                className={`text-sm font-semibold ${item.tone}`}
                              >
                                {item.label}
                              </FormLabel>
                              <FormDescription>
                                {item.description}
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={(value) =>
                                  field.onChange(value)
                                }
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    ))}
                  </div>
                </SectionCard>

                <SectionCard
                  title='ফিচারস ও প্ল্যাটফর্ম'
                  subtitle='সার্ভার থেকে প্রাপ্ত ফিচার স্টেট এখানে পরিবর্তন করতে পারেন'
                >
                  <div className='grid gap-3 sm:grid-cols-2'>
                    <SwitchField
                      control={form.control}
                      name='hasLobby'
                      label='লবি সাপোর্ট'
                      description='গেমে লবি লোডিং সক্ষম কিনা।'
                    />
                    <SwitchField
                      control={form.control}
                      name='hasFreespins'
                      label='ফ্রি-স্পিন সাপোর্ট'
                      description='ফ্রি-স্পিন ক্যাম্পেইনের জন্য উপযুক্ত কিনা।'
                    />
                    <SwitchField
                      control={form.control}
                      name='hasTables'
                      label='টেবিল গেম'
                      description='টেবিল লেআউট আছে এমন গেম (উদা. Baccarat)।'
                    />
                    <SwitchField
                      control={form.control}
                      name='isMobile'
                      label='মোবাইল অপ্টিমাইজড'
                      description='মোবাইল ডিভাইসে ফুল-স্ক্রিন এবং টাচ সাপোর্ট।'
                    />
                  </div>
                </SectionCard>

                <SectionCard
                  title='গেম মেকানিক্স'
                  subtitle='RTP, রিল, লাইনসহ বেসিক মেকানিক্সের মান'
                >
                  <div className='grid gap-4 sm:grid-cols-2'>
                    <TextField
                      control={form.control}
                      name='rtp'
                      label='RTP (%)'
                      placeholder='96.50'
                      description='শতকরা হিসেবে রিটার্ন-টু-প্লেয়ার। খালি রাখলে আগের মানই থাকবে।'
                    />
                    <TextField
                      control={form.control}
                      name='volatility'
                      label='ভোলাটিলিটি'
                      placeholder='High / Medium / Low'
                      description='খালি রাখলে মান আপডেট হবে না।'
                    />
                    <TextField
                      control={form.control}
                      name='reelsCount'
                      label='রিল স্ট্রাকচার'
                      placeholder='5x3'
                      description='প্রয়োজনে টেক্সট আকারে উল্লেখ করুন।'
                    />
                    <NumberField
                      control={form.control}
                      name='linesCount'
                      label='লাইন সংখ্যা'
                      description='সংখ্যা পরিবর্তন করলে গেম ইনফো টুলটিপ আপডেট হবে।'
                    />
                  </div>
                </SectionCard>

                <SectionCard
                  title='অ্যাডমিন ক্যাটাগরি ও নোট'
                  subtitle='ইন্টারনাল ট্যাগ, নোট ও কাস্টম ক্যাটাগরি'
                >
                  <div className='grid gap-4 sm:grid-cols-2'>
                    <TextField
                      control={form.control}
                      name='customCategory'
                      label='কাস্টম ক্যাটাগরি'
                      placeholder='ভিআইপি স্লট'
                      description='ড্যাশবোর্ডে কাস্টম ফিল্টার বানাতে ব্যবহার করুন।'
                    />
                    <TextField
                      control={form.control}
                      name='adminTags'
                      label='অ্যাডমিন ট্যাগ'
                      placeholder='vip, jackpot, branded'
                      description='কমা দিয়ে আলাদা করুন। ডুপ্লিকেট ট্যাগ স্বয়ংক্রিয়ভাবে সরানো হবে।'
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name='adminNotes'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>অভ্যন্তরীণ নোট</FormLabel>
                        <FormControl>
                          <Textarea
                            rows={4}
                            placeholder='মার্কেটিং বা সাপোর্ট টিমের জন্য যে কোনো নির্দেশনা...'
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          এই নোট কেবল অ্যাডমিনদের কাছে দৃশ্যমান থাকবে।
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </SectionCard>

                <SectionCard
                  title='ভৌগোলিক নিয়ন্ত্রণ'
                  subtitle='ISO কোড ব্যবহার করুন (উদা. BD, IN, PK)'
                >
                  <GeoField
                    control={form.control}
                    name='allowedCountries'
                    label='যেসব দেশে চালু'
                    placeholder='BD, IN, PK'
                    description='কমা অথবা স্পেস দিয়ে আলাদা করুন। খালি থাকলে সব দেশ অনুমোদিত।'
                  />
                  <GeoField
                    control={form.control}
                    name='blockedCountries'
                    label='যেসব দেশে বন্ধ'
                    placeholder='US, UK'
                    description='ISO কোড লিখুন। বড় অক্ষরে রূপান্তর করা হবে।'
                  />
                </SectionCard>

                <SectionCard
                  title='সময়সূচী ও আর্থিক সীমা'
                  subtitle='প্রয়োজনে সময় নির্দিষ্ট করুন; ফাঁকা রাখলে আগের সেটিং বহাল থাকবে'
                >
                  <div className='grid gap-4 sm:grid-cols-2'>
                    <DateField
                      control={form.control}
                      name='availableFrom'
                      label='শুরুর সময়'
                      description='মোডাল খালি রাখলে অবিলম্বে উপলভ্য ধরা হবে।'
                    />
                    <DateField
                      control={form.control}
                      name='availableUntil'
                      label='শেষ সময়'
                      description='খালি রাখলে গেম অনির্দিষ্টকাল সক্রিয় থাকবে।'
                    />
                    <TextField
                      control={form.control}
                      name='minBet'
                      label='মিনিমাম বেট'
                      placeholder='0.20'
                      description='ডেসিমাল মান দিন; খালি রাখলে পরিবর্তন হবে না।'
                    />
                    <TextField
                      control={form.control}
                      name='maxBet'
                      label='ম্যাক্স বেট'
                      placeholder='50.00'
                      description='ডেসিমাল মান দিন; খালি রাখলে পরিবর্তন হবে না।'
                    />
                    <TextField
                      control={form.control}
                      name='maxWin'
                      label='সর্বোচ্চ জয়'
                      placeholder='100000.00'
                      description='ম্যানুয়ালি উপর-সীমা নির্ধারণ করতে চাইলে।'
                    />
                  </div>
                </SectionCard>

                <SectionCard
                  title='SEO ও মার্কেটিং'
                  subtitle='সার্চ ইঞ্জিন ও ব্যানার কনটেন্টের জন্য তথ্য'
                >
                  <TextField
                    control={form.control}
                    name='seoTitle'
                    label='SEO টাইটেল'
                    placeholder='কীওয়ার্ড সমৃদ্ধ শিরোনাম'
                    description='গুগল সার্চ এবং অভ্যন্তরীণ লিস্টিংয়ে ব্যবহৃত হয়।'
                  />
                  <FormField
                    control={form.control}
                    name='seoDescription'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>SEO বিবরণ</FormLabel>
                        <FormControl>
                          <Textarea
                            rows={3}
                            placeholder='সংক্ষিপ্ত কিন্তু তথ্যবহুল বিবরণ লিখুন...'
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          ১৫০-১৬০ ক্যারেক্টারের মধ্যে থাকলে সবচেয়ে ভালো দেখায়।
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <TextField
                    control={form.control}
                    name='marketingBanner'
                    label='মার্কেটিং ব্যানার URL'
                    placeholder='https://cdn.example.com/banner.png'
                    description='হোমপেজ বা প্রমোশনাল স্লটে ব্যবহৃত ব্যানার।'
                  />
                </SectionCard>

                <SectionCard
                  title='র-ডেটা (JSON)'
                  subtitle='সতর্কতা: এখানে ভুল JSON দিলে সিঙ্ক বিঘ্নিত হতে পারে'
                >
                  <FormField
                    control={form.control}
                    name='rawData'
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Textarea
                            rows={6}
                            spellCheck={false}
                            placeholder='{ "example": "value" }'
                            className='font-mono text-xs'
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          এটি মূল API থেকে পাওয়া কাঁচা ডেটা। প্রয়োজন ছাড়া
                          পরিবর্তন করবেন না।
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </SectionCard>
              </ScrollArea>

              <DialogFooter className='mt-2 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
                <span className='text-muted-foreground text-xs'>
                  * কোন ফিল্ড অপরিবর্তিত রাখলে সেটি সার্ভারে প্রেরণ করা হবে না।
                </span>
                <div className='flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row sm:items-center'>
                  <Button
                    type='button'
                    variant='outline'
                    onClick={() => setIsEditOpen(false)}
                  >
                    বাতিল করুন
                  </Button>
                  <Button type='submit' disabled={isSaving}>
                    {isSaving ? 'সংরক্ষণ হচ্ছে...' : 'পরিবর্তন সংরক্ষণ করুন'}
                  </Button>
                </div>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
};

const InfoGrid = ({ items }: { items: [string, ReactNode][] }) => (
  <dl className='grid grid-cols-1 gap-3 text-sm sm:grid-cols-2 md:grid-cols-4'>
    {items.map(([label, value]) => (
      <div
        key={label}
        className='rounded-md border border-emerald-500/10 bg-emerald-500/5 p-3'
      >
        <dt className='text-muted-foreground text-xs tracking-wide uppercase'>
          {label}
        </dt>
        <dd className='text-emerald-900 dark:text-emerald-50'>
          {value ?? '—'}
        </dd>
      </div>
    ))}
  </dl>
);

const CountryList = ({
  title,
  entries,
  emptyFallback,
  tone
}: {
  title: string;
  entries: string[];
  emptyFallback: string;
  tone: string;
}) => (
  <div className='rounded-md border border-emerald-500/10 bg-black p-3 dark:bg-black/40'>
    <h4 className={`mb-2 text-sm font-semibold ${tone}`}>{title}</h4>
    {entries.length ? (
      <div className='flex flex-wrap gap-2'>
        {entries.map((country) => (
          <Badge
            key={country}
            variant='outline'
            className='rounded-full border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] text-emerald-900 dark:text-emerald-50'
          >
            {country}
          </Badge>
        ))}
      </div>
    ) : (
      <p className='text-muted-foreground text-xs'>{emptyFallback}</p>
    )}
  </div>
);

const TextField = ({
  control,
  name,
  label,
  placeholder,
  description
}: {
  control: Control<GameFormValues>;
  name: StringFieldKey;
  label: string;
  placeholder?: string;
  description?: string;
}) => (
  <FormField
    control={control}
    name={name}
    render={({ field }) => (
      <FormItem>
        <FormLabel>{label}</FormLabel>
        <FormControl>
          <Input placeholder={placeholder} {...field} />
        </FormControl>
        {description ? <FormDescription>{description}</FormDescription> : null}
        <FormMessage />
      </FormItem>
    )}
  />
);

const NumberField = ({
  control,
  name,
  label,
  description
}: {
  control: Control<GameFormValues>;
  name: StringFieldKey;
  label: string;
  description?: string;
}) => (
  <FormField
    control={control}
    name={name}
    render={({ field }) => (
      <FormItem>
        <FormLabel>{label}</FormLabel>
        <FormControl>
          <Input type='number' {...field} />
        </FormControl>
        {description ? <FormDescription>{description}</FormDescription> : null}
        <FormMessage />
      </FormItem>
    )}
  />
);

const SwitchField = ({
  control,
  name,
  label,
  description
}: {
  control: Control<GameFormValues>;
  name: BooleanFieldKey;
  label: string;
  description?: string;
}) => (
  <FormField
    control={control}
    name={name}
    render={({ field }) => (
      <FormItem className='flex items-center justify-between rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-4'>
        <div className='space-y-1'>
          <FormLabel>{label}</FormLabel>
          {description ? (
            <FormDescription>{description}</FormDescription>
          ) : null}
        </div>
        <FormControl>
          <Switch checked={field.value} onCheckedChange={field.onChange} />
        </FormControl>
      </FormItem>
    )}
  />
);

const GeoField = ({
  control,
  name,
  label,
  placeholder,
  description
}: {
  control: Control<GameFormValues>;
  name: StringFieldKey;
  label: string;
  placeholder?: string;
  description?: string;
}) => (
  <FormField
    control={control}
    name={name}
    render={({ field }) => (
      <FormItem>
        <FormLabel>{label}</FormLabel>
        <FormControl>
          <Textarea rows={3} placeholder={placeholder} {...field} />
        </FormControl>
        {description ? <FormDescription>{description}</FormDescription> : null}
        <FormMessage />
      </FormItem>
    )}
  />
);

const DateField = ({
  control,
  name,
  label,
  description
}: {
  control: Control<GameFormValues>;
  name: StringFieldKey;
  label: string;
  description?: string;
}) => (
  <FormField
    control={control}
    name={name}
    render={({ field }) => (
      <FormItem>
        <FormLabel>{label}</FormLabel>
        <FormControl>
          <Input
            type='datetime-local'
            value={field.value ?? ''}
            onChange={field.onChange}
          />
        </FormControl>
        {description ? <FormDescription>{description}</FormDescription> : null}
        <FormMessage />
      </FormItem>
    )}
  />
);
