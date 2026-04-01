'use server';

import { Prisma, UserRole } from '@prisma/client';
import { auth } from 'auth';
import { revalidatePath, unstable_cache } from 'next/cache';
import { z } from 'zod';
import { prisma } from '../db';
import { hasRole } from '../utils/roles';

const PROVIDERS_PAGE_PATH = '/dashboard/games/providers';

const upsertGameProviderSchema = z.object({
  id: z.string().cuid().optional().nullable(),
  originalName: z.string().trim().min(1, 'Original provider name is required'),
  name: z.string().trim().min(1, 'Provider name is required'),
  logoUrl: z
    .string()
    .trim()
    .url('Logo must be a valid URL')
    .optional()
    .or(z.literal('').transform(() => undefined))
    .or(z.null().transform(() => undefined)),
  sortOrder: z.coerce.number().int().min(0).max(1000).default(0)
});

type UpsertGameProviderInput = z.infer<typeof upsertGameProviderSchema>;

export async function upsertGameProviderAction(input: UpsertGameProviderInput) {
  try {
    const session = await auth();

    if (
      !session?.user ||
      !hasRole(session.user as { role: string }, [
        UserRole.ADMIN,
        UserRole.SUPER_ADMIN
      ])
    ) {
      return { success: false, error: 'Unauthorized' } as const;
    }

    const parsed = upsertGameProviderSchema.safeParse(input);

    if (!parsed.success) {
      return { success: false, error: 'Invalid provider data' } as const;
    }

    const { id, originalName, name, logoUrl, sortOrder } = parsed.data;
    const normalizedOriginalName = originalName.trim();
    const normalizedName = name.trim();

    const existing = id
      ? await prisma.gameProvider.findUnique({ where: { id } })
      : await prisma.gameProvider.findUnique({
          where: { name: normalizedOriginalName }
        });

    const originalNameForUpdate = existing?.name ?? normalizedOriginalName;

    await prisma.$transaction(async (tx) => {
      if (originalNameForUpdate !== normalizedName) {
        await tx.game.updateMany({
          where: { provider: originalNameForUpdate },
          data: { provider: normalizedName }
        });
      }

      if (existing) {
        await tx.gameProvider.update({
          where: { id: existing.id },
          data: {
            name: normalizedName,
            logoUrl: logoUrl ?? existing.logoUrl ?? null,
            sortOrder
          }
        });
      } else {
        await tx.gameProvider.upsert({
          where: { name: normalizedOriginalName },
          update: {
            name: normalizedName,
            logoUrl: logoUrl ?? null,
            sortOrder
          },
          create: {
            name: normalizedName,
            logoUrl: logoUrl ?? null,
            sortOrder
          }
        });
      }
    });

    revalidatePath(PROVIDERS_PAGE_PATH);

    return { success: true } as const;
  } catch (error) {
    console.error('upsertGameProviderAction error:', error);
    return { success: false, error: 'Failed to update provider' } as const;
  }
}

export async function getProviders(): Promise<
  { name: string; count: number; image?: string }[]
> {
  let providers: { name: string; count: number; image?: string }[] = [];
  try {
    const grouped = await prisma.game.groupBy({
      by: ['provider'],
      _count: {
        uuid: true
      }
    });
    providers = grouped.map((item) => ({
      name: item.provider ?? '',
      count: item._count.uuid
    }));
  } catch (error) {
    providers = [];
  }
  return providers;
}

import { CASINO_CATEGORY_OPTIONS } from '@/constants/icon-bar-images';

// Helper to build Prisma OR condition for a given category value
function buildCategoryWhere(value: string): Prisma.GameWhereInput['OR'] {
  const category = CASINO_CATEGORY_OPTIONS.find((opt) => opt.value === value);
  if (!category) return undefined;

  const orConditions: Prisma.GameWhereInput[] = [];

  if (category.type && category.type.length > 0) {
    category.type.forEach((t) => {
      if (
        ['isPopular', 'isNew', 'isHot', 'isPromoted', 'isExclusive'].includes(t)
      ) {
        orConditions.push({ [t]: true } as Prisma.GameWhereInput);
      } else {
        orConditions.push({ type: { contains: t, mode: 'insensitive' } });
      }
    });
  }

  if (category.provider && category.provider.length > 0) {
    category.provider.forEach((p) => {
      orConditions.push({ provider: { contains: p, mode: 'insensitive' } });
    });
  }

  return orConditions.length > 0 ? orConditions : undefined;
}

const fetchPopularGames = async () => {
  const orConditions = buildCategoryWhere('popular');
  const where: Prisma.GameWhereInput = {
    isActive: true,
    isMobile: true,
    ...(orConditions && { OR: orConditions })
  };

  const [total, games] = await Promise.all([
    prisma.game.count({ where }),
    prisma.game.findMany({
      where,
      take: 40,
      orderBy: [{ playCount: 'desc' }, { favoriteCount: 'desc' }],
      select: {
        uuid: true,
        name: true,
        imageUrl: true,
        images: {
          select: {
            url: true
          }
        }
      }
    })
  ]);

  return { games, total };
};

// cache key = 'popular_games', revalidate every 100 minutes
export const getPopularGames = unstable_cache(
  fetchPopularGames,
  ['popular_games'],
  {
    revalidate: 6000 // 100 minutes
  }
);

const fetchBethevenExclusiveGames = async () => {
  const orConditions = buildCategoryWhere('exclusive');
  const where: Prisma.GameWhereInput = {
    isActive: true,
    isMobile: true,
    ...(orConditions && { OR: orConditions })
  };

  const [total, games] = await Promise.all([
    prisma.game.count({ where }),
    prisma.game.findMany({
      where,
      take: 40,
      orderBy: [{ playCount: 'desc' }, { favoriteCount: 'desc' }],
      select: {
        uuid: true,
        name: true,
        imageUrl: true,
        images: {
          select: {
            url: true
          }
        }
      }
    })
  ]);

  return { games, total };
};

export const getBethevenExclusiveGames = unstable_cache(
  fetchBethevenExclusiveGames,
  ['betheven_exclusive_games'],
  {
    revalidate: 6000 // 10 minutes
  }
);

const fetchVirtualGames = async () => {
  const where: Prisma.GameWhereInput = {
    isActive: true,
    isMobile: true,
    OR: buildCategoryWhere('virtual')
  };

  const [total, games] = await Promise.all([
    prisma.game.count({ where }),
    prisma.game.findMany({
      where,
      take: 40,
      orderBy: [{ playCount: 'desc' }, { favoriteCount: 'desc' }],
      select: {
        uuid: true,
        name: true,
        imageUrl: true,
        images: {
          select: {
            url: true
          }
        }
      }
    })
  ]);

  return { games, total };
};

export const getVirtualGames = unstable_cache(
  fetchVirtualGames,
  ['virtual_games'],
  {
    revalidate: 6000 // 10 minutes
  }
);

async function fetchOtherGames() {
  const where: Prisma.GameWhereInput = {
    isActive: true,
    isMobile: true,
    OR: buildCategoryWhere('others')
  };

  const [total, games] = await Promise.all([
    prisma.game.count({ where }),
    prisma.game.findMany({
      where,
      take: 20,
      orderBy: [{ playCount: 'desc' }, { favoriteCount: 'desc' }],
      select: {
        uuid: true,
        name: true,
        imageUrl: true,
        images: {
          select: {
            url: true
          }
        }
      }
    })
  ]);

  return { games, total };
}
export const getOtherGames = unstable_cache(fetchOtherGames, ['other_games'], {
  revalidate: 6000 // 100
});

const fetchLiveCasinoGames = async () => {
  const where: Prisma.GameWhereInput = {
    isActive: true,
    isMobile: true,
    OR: buildCategoryWhere('live')
  };

  const [total, games] = await Promise.all([
    prisma.game.count({ where }),
    prisma.game.findMany({
      where,
      take: 20,
      orderBy: [{ playCount: 'desc' }, { favoriteCount: 'desc' }],
      select: {
        uuid: true,
        name: true,
        imageUrl: true,
        images: {
          select: {
            url: true
          }
        }
      }
    })
  ]);

  return { games, total };
};
export const getLiveCasinoGames = unstable_cache(
  fetchLiveCasinoGames,
  ['live_casino_games'],
  {
    revalidate: 6000 // 100
  }
);

const fetchTableAndCardGames = async () => {
  const where: Prisma.GameWhereInput = {
    isActive: true,
    isMobile: true,
    OR: buildCategoryWhere('table')
  };
  const [total, games] = await Promise.all([
    prisma.game.count({ where }),
    prisma.game.findMany({
      where,
      take: 20,
      orderBy: [{ playCount: 'desc' }, { favoriteCount: 'desc' }],
      select: {
        uuid: true,
        name: true,
        imageUrl: true,
        images: {
          select: {
            url: true
          }
        }
      }
    })
  ]);

  return { games, total };
};
export const getTableAndCardGames = unstable_cache(
  fetchTableAndCardGames,
  ['table_and_card_games'],
  {
    revalidate: 6000 // 100
  }
);

const fetchCrashGames = async () => {
  const where: Prisma.GameWhereInput = {
    isActive: true,
    isMobile: true,
    OR: buildCategoryWhere('crash')
  };

  const [total, games] = await Promise.all([
    prisma.game.count({ where }),
    prisma.game.findMany({
      where,
      take: 20,
      orderBy: [{ playCount: 'desc' }, { favoriteCount: 'desc' }],
      select: {
        uuid: true,
        name: true,
        imageUrl: true,
        images: {
          select: {
            url: true
          }
        }
      }
    })
  ]);

  return { games, total };
};
export const getCrashGames = unstable_cache(fetchCrashGames, ['crash_games'], {
  revalidate: 6000 // 100
});

const fetchSlotsGames = async () => {
  const where: Prisma.GameWhereInput = {
    isActive: true,
    isMobile: true,
    OR: buildCategoryWhere('slots')
  };
  const [total, games] = await Promise.all([
    prisma.game.count({ where }),
    prisma.game.findMany({
      where,
      take: 20,
      orderBy: [{ playCount: 'desc' }, { favoriteCount: 'desc' }],
      select: {
        uuid: true,
        name: true,
        imageUrl: true,
        images: {
          select: {
            url: true
          }
        }
      }
    })
  ]);

  return { games, total };
};
export const getSlotsGames = unstable_cache(fetchSlotsGames, ['slots_games'], {
  revalidate: 6000 // 100
});

const fetchBlackjackGames = async () => {
  const where: Prisma.GameWhereInput = {
    isActive: true,
    isMobile: true,
    OR: buildCategoryWhere('blackjack')
  };
  const [total, games] = await Promise.all([
    prisma.game.count({ where }),
    prisma.game.findMany({
      where,
      take: 20,
      orderBy: [{ playCount: 'desc' }, { favoriteCount: 'desc' }],
      select: {
        uuid: true,
        name: true,
        imageUrl: true,
        images: {
          select: {
            url: true
          }
        }
      }
    })
  ]);

  return { games, total };
};
export const getBlackjackGames = unstable_cache(
  fetchBlackjackGames,
  ['blackjack_games'],
  {
    revalidate: 6000 // 100
  }
);

const fetchRouletteGames = async () => {
  const where: Prisma.GameWhereInput = {
    isActive: true,
    isMobile: true,
    OR: buildCategoryWhere('roulette')
  };

  const [total, games] = await Promise.all([
    prisma.game.count({ where }),
    prisma.game.findMany({
      where,
      take: 20,
      orderBy: [{ playCount: 'desc' }, { favoriteCount: 'desc' }],
      select: {
        uuid: true,
        name: true,
        imageUrl: true,
        images: {
          select: {
            url: true
          }
        }
      }
    })
  ]);

  return { games, total };
};
export const getRouletteGames = unstable_cache(
  fetchRouletteGames,
  ['roulette_games'],
  {
    revalidate: 6000 // 100
  }
);

const fetchFishingAndArcadeGames = async () => {
  const where: Prisma.GameWhereInput = {
    isActive: true,
    isMobile: true,
    OR: buildCategoryWhere('fishing')
  };

  const [total, games] = await Promise.all([
    prisma.game.count({ where }),
    prisma.game.findMany({
      where,
      take: 20,
      orderBy: [{ playCount: 'desc' }, { favoriteCount: 'desc' }],
      select: {
        uuid: true,
        name: true,
        imageUrl: true,
        images: {
          select: {
            url: true
          }
        }
      }
    })
  ]);

  return { games, total };
};
export const getFishingAndArcadeGames = unstable_cache(
  fetchFishingAndArcadeGames,
  ['fishing_and_arcade_games'],
  {
    revalidate: 6000 // 100
  }
);

const fetchLotteryAndPokerGames = async () => {
  const where: Prisma.GameWhereInput = {
    isActive: true,
    isMobile: true,
    OR: buildCategoryWhere('lottery')
  };

  const [total, games] = await Promise.all([
    prisma.game.count({ where }),
    prisma.game.findMany({
      where,
      take: 20,
      orderBy: [{ playCount: 'desc' }, { favoriteCount: 'desc' }],
      select: {
        uuid: true,
        name: true,
        imageUrl: true,
        images: {
          select: {
            url: true
          }
        }
      }
    })
  ]);

  return { games, total };
};
export const getLotteryAndPokerGames = unstable_cache(
  fetchLotteryAndPokerGames,
  ['lottery_and_poker_games'],
  {
    revalidate: 6000 // 100
  }
);

const fetchDragonTigerAndDiceGames = async () => {
  const where: Prisma.GameWhereInput = {
    isActive: true,
    isMobile: true,
    OR: buildCategoryWhere('dragon-tiger')
  };

  const [total, games] = await Promise.all([
    prisma.game.count({ where }),
    prisma.game.findMany({
      where,
      take: 20,
      orderBy: [{ playCount: 'desc' }, { favoriteCount: 'desc' }],
      select: {
        uuid: true,
        name: true,
        imageUrl: true,
        images: {
          select: {
            url: true
          }
        }
      }
    })
  ]);

  return { games, total };
};
export const getDragonTigerAndDiceGames = unstable_cache(
  fetchDragonTigerAndDiceGames,
  ['dragon_tiger_and_dice_games'],
  {
    revalidate: 6000 // 100
  }
);
