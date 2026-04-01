'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { ProviderTypeNumberGroup } from '@/lib/actions/payout.actions';
import {
  getMobileBankingTypeLabel,
  getProviderLabel
} from '@/lib/mobile-banking-meta';
import { NumbersStats } from './number-stats';
import { AllNumbersTable, type FlatNumberRow } from './all-numbers-table';
import { ProviderSettings } from './provider-settings';

interface NumbersManagementProps {
  groups: ProviderTypeNumberGroup[];
  adminId: string;
}

export function NumbersManagement({ groups, adminId }: NumbersManagementProps) {
  if (!groups.length) {
    return (
      <div className='rounded-xl border border-dashed border-slate-200 bg-white p-6 text-center text-sm text-slate-500'>
        বর্তমানে কোনো অনুমোদিত নাম্বার পাওয়া যায়নি। আগে কয়েকটি নাম্বার
        অ্যাক্টিভেট করুন।
      </div>
    );
  }

  const flatNumbers: FlatNumberRow[] = groups.flatMap((group) =>
    group.numbers.map((number) => ({
      ...number,
      providerLabel: getProviderLabel(group.provider),
      typeLabel: getMobileBankingTypeLabel(group.mobileBankingType)
    }))
  );

  const totalNumbers = flatNumbers.length;
  const activeNumbers = flatNumbers.filter((num) => num.isActive).length;
  const verifiedNumbers = flatNumbers.filter((num) => num.isVerified).length;
  const disabledNumbers = totalNumbers - activeNumbers;

  const statsData = [
    {
      label: 'Total numbers',
      value: totalNumbers.toLocaleString(),
      helper: `${activeNumbers} active`
    },
    {
      label: 'Verified',
      value: verifiedNumbers.toLocaleString(),
      helper: `${Math.round((verifiedNumbers / totalNumbers) * 100 || 0)}% ready`
    },
    {
      label: 'Disabled',
      value: disabledNumbers.toLocaleString(),
      helper: 'Needs attention'
    },
    {
      label: 'Provider mixes',
      value: groups.length.toLocaleString(),
      helper: 'Provider + type variants'
    }
  ];

  return (
    <Tabs defaultValue='stats' className='space-y-4'>
      <TabsList className='grid w-full grid-cols-3'>
        <TabsTrigger value='stats'>Overview</TabsTrigger>
        <TabsTrigger value='all'>All numbers</TabsTrigger>
        <TabsTrigger value='providers'>Provider settings</TabsTrigger>
      </TabsList>

      <TabsContent value='stats'>
        <NumbersStats stats={statsData} />
      </TabsContent>

      <TabsContent value='all'>
        <AllNumbersTable numbers={flatNumbers} adminId={adminId} />
      </TabsContent>

      <TabsContent value='providers'>
        <ProviderSettings groups={groups} adminId={adminId} />
      </TabsContent>
    </Tabs>
  );
}
