import { prisma } from '@/lib/db';
import { searchParamsCache } from '@/lib/searchparams';
import type { Prisma } from '@prisma/client';

import { CampaignsTable } from './campaigns-table';
import type { FreespinCampaignRow } from './campaigns-table/types';

const DEFAULT_PAGE_SIZE = 10;

export async function CampaignsListing() {
  const pageParam = searchParamsCache.get('page') ?? 1;
  const perPageParam = searchParamsCache.get('perPage') ?? DEFAULT_PAGE_SIZE;
  const statusFilter = (searchParamsCache.get('campaignStatus') ??
    []) as string[];
  const gameFilter = searchParamsCache.get('campaignGame') ?? '';
  const playerQuery = searchParamsCache.get('campaignPlayer') ?? '';
  const createdFrom = searchParamsCache.get('campaignCreatedFrom');
  const createdTo = searchParamsCache.get('campaignCreatedTo');
  const validFrom = searchParamsCache.get('campaignValidFrom');
  const validTo = searchParamsCache.get('campaignValidTo');
  const sortState = searchParamsCache.get('sort');

  const page = Math.max(1, Number(pageParam) || 1);
  const perPage = Math.max(1, Number(perPageParam) || DEFAULT_PAGE_SIZE);
  const skip = (page - 1) * perPage;

  const where: Prisma.FreespinCampaignWhereInput = {};

  if (statusFilter.length) {
    where.status = {
      in: statusFilter.map((status) => status.toLowerCase())
    };
  }

  if (gameFilter) {
    where.gameUuid = gameFilter;
  }

  const searchTerm = playerQuery.trim();
  let matchedUserIds: string[] = [];
  if (searchTerm) {
    const usersMatching = await prisma.user.findMany({
      where: {
        OR: [
          { name: { contains: searchTerm, mode: 'insensitive' } },
          { email: { contains: searchTerm, mode: 'insensitive' } },
          { username: { contains: searchTerm, mode: 'insensitive' } }
        ]
      },
      select: { id: true }
    });
    matchedUserIds = usersMatching.map((user) => user.id);
  }

  const orFilters: Prisma.FreespinCampaignWhereInput[] = [];
  if (searchTerm) {
    orFilters.push({
      playerName: { contains: searchTerm, mode: 'insensitive' }
    });
    if (matchedUserIds.length) {
      orFilters.push({ userId: { in: matchedUserIds } });
    }
  }
  if (orFilters.length) {
    where.OR = orFilters;
  }

  if (createdFrom || createdTo) {
    const createdFilter: Prisma.DateTimeFilter = {};
    if (createdFrom) {
      const date = new Date(Number(createdFrom));
      if (!Number.isNaN(date.getTime())) {
        createdFilter.gte = date;
      }
    }
    if (createdTo) {
      const date = new Date(Number(createdTo));
      if (!Number.isNaN(date.getTime())) {
        createdFilter.lte = date;
      }
    }
    if (Object.keys(createdFilter).length) {
      where.createdAt = createdFilter;
    }
  }

  if (validFrom || validTo) {
    const validFilter: Prisma.DateTimeFilter = {};
    if (validFrom) {
      const date = new Date(Number(validFrom));
      if (!Number.isNaN(date.getTime())) {
        validFilter.gte = date;
      }
    }
    if (validTo) {
      const date = new Date(Number(validTo));
      if (!Number.isNaN(date.getTime())) {
        validFilter.lte = date;
      }
    }
    if (Object.keys(validFilter).length) {
      where.validUntil = validFilter;
    }
  }

  const sortableColumns: Record<
    string,
    keyof Prisma.FreespinCampaignOrderByWithRelationInput
  > = {
    player: 'playerName',
    game: 'gameUuid',
    spins: 'quantity',
    status: 'status',
    validUntil: 'validUntil',
    createdAt: 'createdAt'
  };

  let orderBy: Prisma.FreespinCampaignOrderByWithRelationInput = {
    createdAt: 'desc'
  };

  if (Array.isArray(sortState) && sortState.length > 0) {
    const { id, desc } = sortState[0] ?? {};
    const sortKey = id ? sortableColumns[id] : undefined;
    if (sortKey) {
      orderBy = { [sortKey]: desc ? 'desc' : 'asc' };
    }
  }

  const campaignSelect = {
    id: true,
    freespinId: true,
    userId: true,
    playerName: true,
    currency: true,
    title: true,
    gameUuid: true,
    quantity: true,
    quantityLeft: true,
    status: true,
    isCanceled: true,
    totalWin: true,
    validFrom: true,
    validUntil: true,
    createdAt: true,
    updatedAt: true
  } satisfies Prisma.FreespinCampaignSelect;

  const [campaignsRaw, totalItems] = await Promise.all([
    prisma.freespinCampaign.findMany({
      where,
      orderBy,
      skip,
      take: perPage,
      select: campaignSelect
    }),
    prisma.freespinCampaign.count({ where })
  ]);

  const userIds = Array.from(
    new Set(campaignsRaw.map((campaign) => campaign.userId))
  );
  const gameUuids = Array.from(
    new Set(campaignsRaw.map((campaign) => campaign.gameUuid))
  );

  const [users, games] = await Promise.all([
    prisma.user.findMany({
      where: { id: { in: userIds } },
      select: {
        id: true,
        name: true,
        username: true,
        email: true
      }
    }),
    prisma.game.findMany({
      where: { uuid: { in: gameUuids } },
      select: {
        uuid: true,
        name: true,
        provider: true
      }
    })
  ]);

  const userMap = new Map(users.map((user) => [user.id, user]));
  const gameMap = new Map(games.map((game) => [game.uuid, game]));

  const campaigns: FreespinCampaignRow[] = campaignsRaw.map((campaign) => ({
    ...campaign,
    title: null,
    templateKey: null,
    terms: null,
    user: userMap.get(campaign.userId) ?? {
      id: campaign.userId,
      name: null,
      username: null,
      email: null
    },
    game: gameMap.get(campaign.gameUuid) ?? {
      uuid: campaign.gameUuid,
      name: 'Unknown game',
      provider: null
    },
    totalWin: Number(campaign.totalWin ?? 0)
  }));

  return <CampaignsTable data={campaigns} totalItems={totalItems} />;
}
