'use client';

import { BarChart3, DollarSign, Link2, Zap } from 'lucide-react';

const BENEFITS = [
  {
    icon: DollarSign,
    label: 'Commission Rate',
    desc: 'Up to 25% revenue share'
  },
  { icon: Zap, label: 'Weekly Payout', desc: 'Fast weekly withdrawals' },
  { icon: BarChart3, label: 'Real-time Track', desc: 'Live referral stats' },
  { icon: Link2, label: 'Promo Tools', desc: 'Promo code & referral link' }
];

const STEPS = ['Apply', 'Get Approved', 'Share & Earn'];

export function AffiliateBenefitsCard() {
  return (
    <div className='rounded-2xl border border-white/10 bg-white/5 p-6'>
      <h3 className='mb-4 text-lg font-semibold'>Benefits</h3>
      <ul className='space-y-3'>
        {BENEFITS.map(({ icon: Icon, label, desc }) => (
          <li key={label} className='flex items-center gap-3'>
            <div className='flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20'>
              <Icon className='h-4 w-4 text-emerald-400' />
            </div>
            <div>
              <div className='font-medium'>{label}</div>
              <div className='text-muted-foreground text-sm'>{desc}</div>
            </div>
          </li>
        ))}
      </ul>
      <div className='mt-6 border-t border-white/10 pt-4'>
        <h4 className='mb-3 text-sm font-semibold'>How it works</h4>
        <ol className='space-y-2'>
          {STEPS.map((step, i) => (
            <li key={step} className='flex items-center gap-2 text-sm'>
              <span className='flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-xs font-medium text-emerald-400'>
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
