// DepositTipsCard.tsx
'use client';

import { HelpCircle } from 'lucide-react';
import Link from 'next/link';
import SectionCard from './section-card';

interface DepositTipsCardProps {
  tips: readonly string[];
}

export default function DepositTipsCard({ tips }: DepositTipsCardProps) {
  return (
    <SectionCard
      title='সহায়তা ও দরকারি টিপস'
      description='নিরাপদে জমা সম্পন্ন করার জন্য কয়েকটি গুরুত্বপূর্ণ নির্দেশনা।'
      icon={<HelpCircle className='h-5 w-5' />}
    >
      {/* Tips List */}
      <ul className='space-y-3 text-sm text-gray-700'>
        {tips.map((tip) => (
          <li key={tip} className='flex items-start gap-3'>
            <span className='mt-1 inline-flex h-2.5 w-2.5 flex-shrink-0 rounded-full bg-emerald-500'></span>
            <span className='leading-relaxed text-gray-700'>{tip}</span>
          </li>
        ))}
      </ul>

      {/* Support Button */}
      <Link
        href='/live-chat?topic=deposit'
        className='mt-5 inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700'
      >
        লাইভ সাপোর্টে যান
      </Link>
    </SectionCard>
  );
}
