import { prisma } from '@/lib/db';
import { searchParamsCache } from '@/lib/searchparams';
import type { Option } from '@/types/data-table';
import type { Prisma } from '@prisma/client';
import { LibraryTable } from './games-library';
import { gameLibrarySelect } from './games-library/types';

const DEFAULT_PAGE_SIZE = 20;

export default async function LibraryListingPage() {
  const pageParam = searchParamsCache.get('page') ?? 1;
  const perPageParam = searchParamsCache.get('perPage') ?? DEFAULT_PAGE_SIZE;
  const search = searchParamsCache.get('search') ?? '';
  const nameFilter = searchParamsCache.get('name') ?? '';
  const providerFilterRaw = (searchParamsCache.get('provider') ??
    []) as string[];
  const typeFilterRaw = (searchParamsCache.get('type') ?? []) as string[];
  const highlightFilterRaw = (searchParamsCache.get('highlights') ??
    []) as string[];
  const statusFilterRaw = searchParamsCache.get('status') ?? '';
  const page = Math.max(1, Number(pageParam) || 1);
  const perPage = Math.max(1, Number(perPageParam) || DEFAULT_PAGE_SIZE);
  const skip = (page - 1) * perPage;

  const where: Prisma.GameWhereInput = {};

  const searchTerms: Prisma.GameWhereInput['OR'] = [];
  const normalizedSearch = search.trim() || nameFilter?.trim();

  if (normalizedSearch) {
    searchTerms.push(
      { name: { contains: normalizedSearch, mode: 'insensitive' } },
      { provider: { contains: normalizedSearch, mode: 'insensitive' } },
      { label: { contains: normalizedSearch, mode: 'insensitive' } }
    );
  }

  if (searchTerms.length) {
    where.OR = searchTerms;
  }

  const providerFilter = providerFilterRaw.filter(Boolean);

  if (providerFilter.length) {
    where.provider = { in: providerFilter };
  }

  const typeFilter = typeFilterRaw.filter(Boolean);

  if (typeFilter.length) {
    where.type = { in: typeFilter };
  }

  const statusSelections = Array.isArray(statusFilterRaw)
    ? statusFilterRaw
    : statusFilterRaw.toString().split(',').filter(Boolean);

  if (statusSelections.length) {
    const statusValue = statusSelections[0];
    if (statusValue === 'true' || statusValue === 'false') {
      where.isActive = statusValue === 'true';
    }
  }

  const highlightFilter = highlightFilterRaw.filter(Boolean);

  for (const highlight of highlightFilter) {
    switch (highlight) {
      case 'favorite':
        where.isFavorite = true;
        break;
      case 'promoted':
        where.isPromoted = true;
        break;
      case 'hot':
        where.isHot = true;
        break;
      case 'new':
        where.isNew = true;
        break;
      default:
        break;
    }
  }

  let orderBy: Prisma.GameOrderByWithRelationInput[] = [
    { playCount: 'desc' },
    { favoriteCount: 'desc' }
  ];

  const [games, totalCount, typeRows, providerRows] = await Promise.all([
    prisma.game.findMany({
      where,
      orderBy,
      skip,
      take: perPage,
      select: gameLibrarySelect
    }),
    prisma.game.count({ where }),
    prisma.game.findMany({
      select: { type: true },
      distinct: ['type']
    }),
    prisma.game.findMany({
      select: { provider: true },
      distinct: ['provider']
    })
  ]);

  const typeOptions: Option[] = typeRows
    .map(({ type }) => type)
    .filter((type): type is string => Boolean(type))
    .map((type) => ({ label: type, value: type }));

  const providerOptions: Option[] = providerRows
    .map(({ provider }) => provider)
    .filter((provider): provider is string => Boolean(provider))
    .map((provider) => ({ label: provider, value: provider }));

  return (
    <LibraryTable
      data={games}
      totalItems={totalCount}
      typeOptions={typeOptions}
      providerOptions={providerOptions}
    />
  );
}
