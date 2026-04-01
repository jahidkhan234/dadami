'use server';

import { Prisma } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { prisma } from '../db';
import { z } from 'zod';
import { gameLibrarySelect } from '@/app/dashboard/games/library/_components/games-library/types';

const GAME_LIBRARY_REVALIDATE_PATH = '/dashboard/games/library';

export async function toggleGameStatusAction(uuid: string) {
  try {
    const game = await prisma.game.findUnique({
      where: { uuid },
      select: { name: true, isActive: true }
    });

    if (!game) {
      return { success: false, error: 'Game not found' };
    }

    const updated = await prisma.game.update({
      where: { uuid },
      data: { isActive: !game.isActive },
      select: {
        uuid: true,
        name: true,
        isActive: true
      }
    });

    revalidatePath(GAME_LIBRARY_REVALIDATE_PATH);
    return { success: true, game: updated };
  } catch (error) {
    console.error('toggleGameStatusAction error:', error);
    return { success: false, error: 'Failed to toggle game status' };
  }
}

export type GameHighlightField =
  | 'isFavorite'
  | 'isPopular'
  | 'isNew'
  | 'isHot'
  | 'isPromoted';

export async function toggleGameFlagAction(
  uuid: string,
  field: GameHighlightField
) {
  try {
    const game = await prisma.game.findUnique({
      where: { uuid },
      select: {
        name: true,
        isFavorite: true,
        isPopular: true,
        isNew: true,
        isHot: true,
        isPromoted: true
      }
    });

    if (!game || typeof game[field] === 'undefined') {
      return { success: false, error: 'Game not found' };
    }

    const nextValue = !game[field];

    const updated = await prisma.game.update({
      where: { uuid },
      data: { [field]: nextValue },
      select: {
        uuid: true,
        name: true,
        isFavorite: true,
        isPopular: true,
        isNew: true,
        isHot: true,
        isPromoted: true
      }
    });

    revalidatePath(GAME_LIBRARY_REVALIDATE_PATH);
    return {
      success: true,
      game: updated,
      enabled: nextValue
    };
  } catch (error) {
    console.error('toggleGameFlagAction error:', error);
    return { success: false, error: 'Failed to toggle game flag' };
  }
}

const updateGameAdminSettingsSchema = z.object({
  uuid: z.string().min(1),
  updates: z.record(z.any()).default({})
});

type UpdateGameAdminSettingsInput = z.infer<
  typeof updateGameAdminSettingsSchema
>;

const STRING_FIELDS_REQUIRED = [
  'name',
  'provider',
  'type',
  'technology',
  'imageUrl',
  'searchText'
] as const;

const STRING_FIELDS_OPTIONAL = [
  'label',
  'volatility',
  'reelsCount',
  'customCategory',
  'seoTitle',
  'seoDescription',
  'marketingBanner',
  'gameProviderId'
] as const;

const BOOLEAN_FIELDS = [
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
] as const;

const INTEGER_FIELDS = [
  'linesCount',
  'priority',
  'sortOrder',
  'viewCount',
  'playCount',
  'favoriteCount'
] as const;

const FLOAT_FIELDS = ['rtp'] as const;

const DECIMAL_FIELDS = ['minBet', 'maxBet', 'maxWin'] as const;

const DATE_FIELDS = ['availableFrom', 'availableUntil'] as const;

const ARRAY_FIELDS = [
  'adminTags',
  'allowedCountries',
  'blockedCountries'
] as const;

const sanitizeStringArray = (value: unknown): string[] | undefined => {
  if (!Array.isArray(value)) {
    return undefined;
  }

  const cleaned = value
    .map((entry) => (typeof entry === 'string' ? entry.trim() : ''))
    .filter((entry) => entry.length > 0);

  return Array.from(new Set(cleaned));
};

const sanitizeCountryArray = (value: unknown): string[] | undefined => {
  const cleaned = sanitizeStringArray(value);
  if (!cleaned) {
    return undefined;
  }
  return cleaned.map((entry) => entry.toUpperCase());
};

export async function updateGameAdminSettingsAction(
  input: UpdateGameAdminSettingsInput
) {
  try {
    const { uuid, updates } = updateGameAdminSettingsSchema.parse(input);

    const updateData: Record<string, unknown> = {};

    for (const key of STRING_FIELDS_REQUIRED) {
      if (!(key in updates)) continue;
      const value = updates[key];
      if (typeof value !== 'string') continue;
      const trimmed = value.trim();
      if (!trimmed.length) {
        continue;
      }
      updateData[key] = trimmed;
    }

    for (const key of STRING_FIELDS_OPTIONAL) {
      if (!(key in updates)) continue;
      const value = updates[key];
      if (value === null) {
        updateData[key] = null;
        continue;
      }
      if (typeof value !== 'string') continue;
      const trimmed = value.trim();
      updateData[key] = trimmed.length ? trimmed : null;
    }

    for (const key of BOOLEAN_FIELDS) {
      if (!(key in updates)) continue;
      const value = updates[key];
      if (typeof value !== 'boolean') continue;
      updateData[key] = value;
    }

    for (const key of INTEGER_FIELDS) {
      if (!(key in updates)) continue;
      const value = updates[key];
      if (value === null || value === undefined || value === '') {
        updateData[key] = null;
        continue;
      }
      const parsed = Number.parseInt(String(value), 10);
      if (Number.isNaN(parsed)) continue;
      updateData[key] = parsed;
    }

    for (const key of FLOAT_FIELDS) {
      if (!(key in updates)) continue;
      const value = updates[key];
      if (value === null || value === undefined || value === '') {
        updateData[key] = null;
        continue;
      }
      const parsed = Number.parseFloat(String(value));
      if (Number.isNaN(parsed)) continue;
      updateData[key] = parsed;
    }

    for (const key of DECIMAL_FIELDS) {
      if (!(key in updates)) continue;
      const value = updates[key];
      if (value === null || value === undefined || value === '') {
        updateData[key] = null;
        continue;
      }
      const parsed = String(value).trim();
      if (!parsed.length) {
        updateData[key] = null;
        continue;
      }
      updateData[key] = new Prisma.Decimal(parsed);
    }

    for (const key of DATE_FIELDS) {
      if (!(key in updates)) continue;
      const value = updates[key];
      if (value === null || value === undefined || value === '') {
        updateData[key] = null;
        continue;
      }
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) continue;
      updateData[key] = date;
    }

    for (const key of ARRAY_FIELDS) {
      if (!(key in updates)) continue;
      const value = updates[key];
      if (key === 'adminTags') {
        const sanitized = sanitizeStringArray(value);
        if (sanitized !== undefined) {
          updateData[key] = sanitized;
        }
        continue;
      }
      if (key === 'allowedCountries' || key === 'blockedCountries') {
        const sanitized = sanitizeCountryArray(value);
        if (sanitized !== undefined) {
          updateData[key] = sanitized;
        }
      }
    }

    if ('adminNotes' in updates) {
      const value = updates.adminNotes;
      if (typeof value === 'string') {
        const trimmed = value.trim();
        updateData.adminNotes = trimmed.length ? trimmed : null;
      } else if (value === null) {
        updateData.adminNotes = null;
      }
    }

    if ('rawData' in updates) {
      const value = updates.rawData;
      if (typeof value === 'string') {
        try {
          updateData.rawData = value.trim().length
            ? JSON.parse(value)
            : Prisma.JsonNull;
        } catch {
          return {
            success: false,
            error: 'Invalid JSON provided for raw data'
          } as const;
        }
      } else if (value === null) {
        updateData.rawData = Prisma.JsonNull;
      } else if (typeof value === 'object') {
        updateData.rawData = value;
      }
    }

    let updated;

    if (Object.keys(updateData).length > 0) {
      updated = await prisma.game.update({
        where: { uuid },
        data: updateData,
        select: gameLibrarySelect
      });
      revalidatePath(GAME_LIBRARY_REVALIDATE_PATH);
    } else {
      updated = await prisma.game.findUnique({
        where: { uuid },
        select: gameLibrarySelect
      });
    }

    if (!updated) {
      return { success: false, error: 'Game not found' } as const;
    }

    return {
      success: true,
      game: updated
    } as const;
  } catch (error) {
    console.error('updateGameAdminSettingsAction error:', error);
    return {
      success: false,
      error: 'Failed to update game details'
    } as const;
  }
}
