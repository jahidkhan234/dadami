import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { DataTableSkeleton } from '@/components/ui/table/data-table-skeleton';
import { prisma } from '@/lib/db';
import { searchParamsCache, serialize } from '@/lib/searchparams';
import { slotegratorClient } from '@/lib/slotegrator/client';
import type { JackpotResponse } from '@/lib/slotegrator/types';
import { hasRole } from '@/lib/utils/roles';
import { Option } from '@/types/data-table';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import { SearchParams } from 'nuqs/server';
import { Suspense } from 'react';

import { JackpotFilters } from './_components/jackpot-filters';
import { JackpotsTable } from './_components/jackpots-table';
import { LimitsOverview } from './_components/limits-overview';
import { ProviderBreakdown } from './_components/provider-breakdown';
import { JackpotStatisticsCards } from './_components/statistics-cards';
import type {
  FreespinLimit,
  JackpotRow,
  MerchantLimit,
  ProviderSummary
} from './_components/types';

export const metadata = {
  title: 'Dashboard: Jackpots & Limits',
  description: 'View jackpot information and merchant limits'
};

type JackpotsPageProps = {
  searchParams: Promise<SearchParams>;
};

export default async function JackpotsAndLimitsPage(props: JackpotsPageProps) {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  const searchParams = await props.searchParams;
  searchParamsCache.parse(searchParams);
  const suspenseKey = serialize({ ...searchParams });

  const fetchTime = new Date();

  const [jackpotSnapshot, merchantLimits, freespinLimits] = await Promise.all([
    getJackpotsSnapshot(fetchTime),
    getMerchantLimits(),
    getMerchantFreespinLimits()
  ]);

  const providerFilter = new Set(
    (searchParamsCache.get('jackpotProviders') ?? []) as string[]
  );
  const currencyFilter = new Set(
    (searchParamsCache.get('jackpotCurrencies') ?? []) as string[]
  );
  const searchQuery = (searchParamsCache.get('jackpotSearch') ?? '')
    .toString()
    .trim();

  const filteredJackpots = jackpotSnapshot.jackpots.filter((jackpot) => {
    const matchesProvider = providerFilter.size
      ? providerFilter.has(jackpot.provider)
      : true;
    const matchesCurrency = currencyFilter.size
      ? currencyFilter.has(jackpot.currency)
      : true;
    const matchesSearch = searchQuery
      ? `${jackpot.provider} ${jackpot.name ?? ''}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
      : true;

    return matchesProvider && matchesCurrency && matchesSearch;
  });

  const providerSummaries = buildProviderSummaries(filteredJackpots);
  const statsJackpots = filteredJackpots.length
    ? filteredJackpots
    : jackpotSnapshot.jackpots;
  const statsProviders = providerSummaries.length
    ? providerSummaries
    : buildProviderSummaries(jackpotSnapshot.jackpots);

  const providerOptions: Option[] = Array.from(
    new Set(jackpotSnapshot.jackpots.map((jackpot) => jackpot.provider))
  )
    .sort((a, b) => a.localeCompare(b))
    .map((provider) => ({ label: provider, value: provider }));

  const currencyOptions: Option[] = Array.from(
    new Set(jackpotSnapshot.jackpots.map((jackpot) => jackpot.currency))
  )
    .sort((a, b) => a.localeCompare(b))
    .map((currency) => ({ label: currency, value: currency }));

  return (
    <PageContainer scrollable={false}>
      <div className='flex flex-1 flex-col gap-6'>
        <Heading
          title='Jackpots & Limits'
          description='Live jackpot amounts, provider breakdowns, and merchant limit information from Slotegrator'
        />

        <JackpotStatisticsCards
          jackpots={statsJackpots}
          providers={statsProviders}
          fetchedAt={fetchTime}
        />

        <JackpotFilters
          providerOptions={providerOptions}
          currencyOptions={currencyOptions}
        />

        <div className='bg-card/60 space-y-4 rounded-lg border p-4 backdrop-blur-sm'>
          <div className='flex flex-col gap-1'>
            <h2 className='text-lg font-semibold'>Jackpots overview</h2>
            <p className='text-muted-foreground text-sm'>
              Snapshot of active jackpots returned by Slotegrator. Auto-refresh
              provides near real-time tracking while respecting API caching.
            </p>
          </div>
          <JackpotsTable
            jackpots={filteredJackpots}
            fetchedAt={fetchTime.toISOString()}
          />
        </div>

        <ProviderBreakdown
          providers={providerSummaries}
          totalAmount={filteredJackpots.reduce(
            (sum, jackpot) => sum + jackpot.amount,
            0
          )}
        />

        <Suspense
          fallback={<DataTableSkeleton columnCount={3} rowCount={4} />}
          key={`limits-${suspenseKey}`}
        >
          <LimitsOverview
            limits={merchantLimits}
            freespinLimits={freespinLimits}
          />
        </Suspense>
      </div>
    </PageContainer>
  );
}

async function getJackpotsSnapshot(fetchedAt: Date) {
  try {
    const jackpots = await slotegratorClient.getJackpots();
    return {
      jackpots: mapJackpots(jackpots, fetchedAt)
    };
  } catch (error) {
    console.error('Failed to fetch jackpots from Slotegrator', error);
    const fallback = await prisma.jackpot.findMany({
      orderBy: { amount: 'desc' }
    });
    if (!fallback.length) {
      return { jackpots: [] };
    }
    return {
      jackpots: fallback.map((record) => ({
        id: record.id,
        provider: record.provider,
        name: record.name,
        amount: Number(record.amount),
        currency: record.currency as string,
        fetchedAt: record.updatedAt.toISOString()
      }))
    };
  }
}

function mapJackpots(
  jackpots: JackpotResponse[],
  fetchedAt: Date
): JackpotRow[] {
  return jackpots.map((jackpot, index) => ({
    id: `${jackpot.provider}-${jackpot.name ?? index}`,
    provider: jackpot.provider,
    name: jackpot.name,
    amount: Number.parseFloat(jackpot.amount) || 0,
    currency: jackpot.currency,
    fetchedAt: fetchedAt.toISOString()
  }));
}

function buildProviderSummaries(jackpots: JackpotRow[]): ProviderSummary[] {
  const map = new Map<string, ProviderSummary>();

  for (const jackpot of jackpots) {
    const summary = map.get(jackpot.provider) ?? {
      provider: jackpot.provider,
      totalAmount: 0,
      jackpots: []
    };

    summary.totalAmount += jackpot.amount;
    summary.jackpots.push(jackpot);
    map.set(jackpot.provider, summary);
  }

  return Array.from(map.values()).sort((a, b) => b.totalAmount - a.totalAmount);
}

async function getMerchantLimits(): Promise<MerchantLimit[]> {
  try {
    const limits = await slotegratorClient.getLimits();
    return limits.map((limit) => ({
      amount: Number.parseFloat(limit.amount) || 0,
      currency: limit.currency,
      providers: limit.providers ?? []
    }));
  } catch (error) {
    console.error('Failed to fetch merchant limits from Slotegrator', error);
    return [];
  }
}

async function getMerchantFreespinLimits(): Promise<FreespinLimit[]> {
  try {
    const limits = await slotegratorClient.getFreespinLimits();
    return limits.map((limit) => ({
      quantity: limit.quantity,
      currency: limit.currency,
      providers: limit.providers ?? []
    }));
  } catch (error) {
    console.error('Failed to fetch freespin limits from Slotegrator', error);
    return [];
  }
}
