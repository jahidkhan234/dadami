import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { prisma } from '@/lib/db';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import { ProvidersTable } from './_components/providers-table';
import type { ProviderListItem } from './_components/types';

export const metadata = {
  title: 'Dashboard: Game Providers',
  description:
    'Manage provider metadata, logos, and the catalog coverage per provider'
};

export default async function GameProvidersPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  if (
    !hasRole(session.user as { role: string }, [
      UserRole.ADMIN,
      UserRole.SUPER_ADMIN
    ])
  ) {
    redirect('/dashboard');
  }

  const [providerGroups, providerRecords] = await Promise.all([
    prisma.game.groupBy({
      by: ['provider'],
      where: {
        provider: {
          not: ''
        }
      },
      _count: {
        provider: true
      }
    }),
    prisma.gameProvider.findMany()
  ]);

  const providerRecordMap = providerRecords.reduce((map, record) => {
    const key = record.name.trim().toLowerCase();
    map.set(key, record);
    return map;
  }, new Map<string, (typeof providerRecords)[number]>());

  const providers: ProviderListItem[] = [];
  const seenKeys = new Set<string>();

  for (const group of providerGroups) {
    const rawName = group.provider?.trim() ?? 'Unknown';
    const lookupKey = rawName.toLowerCase();
    const meta = providerRecordMap.get(lookupKey);

    providers.push({
      id: meta?.id ?? null,
      originalName: rawName,
      name: meta?.name ?? rawName,
      logoUrl: meta?.logoUrl ?? null,
      gameCount: group._count.provider,
      sortOrder: meta?.sortOrder ?? 0
    });

    seenKeys.add(lookupKey);
  }

  for (const record of providerRecords) {
    const key = record.name.trim().toLowerCase();
    if (seenKeys.has(key)) {
      continue;
    }

    providers.push({
      id: record.id,
      originalName: record.name,
      name: record.name,
      logoUrl: record.logoUrl ?? null,
      gameCount: 0,
      sortOrder: record.sortOrder ?? 0
    });
  }

  return (
    <PageContainer scrollable={false}>
      <div className='flex flex-1 flex-col gap-4'>
        <Heading
          title='Game Providers'
          description='Review provider coverage and manage branding assets for the casino catalog.'
        />
        <ProvidersTable providers={providers} />
      </div>
    </PageContainer>
  );
}
