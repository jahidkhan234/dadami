// DepositHero.tsx
'use client';

import { Sparkles } from 'lucide-react';
import SectionCard from './section-card';

interface DepositHeroProps {
  userName?: string | null;
}

export default function DepositHero({ userName }: DepositHeroProps) {
  return (
    <SectionCard
      title='দ্রুত ও নিরাপদ জমা'
      description='আপনার প্রিয় BetHeaven অ্যাকাউন্ট রিচার্জ করুন মাত্র কয়েক ধাপেই।'
      icon={<Sparkles className='size-5' />}
    >
      <div className='space-y-4'>
        <div className='text-sm leading-relaxed text-gray-600'>
          <p>
            প্রিয়{' '}
            <span className='font-semibold text-gray-900'>
              {userName || 'প্লেয়ার'}
            </span>
            , আপনার জমা সর্বোচ্চ নিরাপত্তার মাধ্যমে প্রসেস করা হয়।
          </p>

          <p className='mt-2'>
            প্রতিটি ডিপোজিট রিয়েল-টাইম মনিটর করা হয় এবং সফল হলে আপনি সঙ্গে
            সঙ্গে নোটিফিকেশন পাবেন।
          </p>
        </div>
      </div>
    </SectionCard>
  );
}
