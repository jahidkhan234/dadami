'use client';

import { BarChart3, DollarSign, Headphones, Shield, Zap } from 'lucide-react';

const WHY_JOIN = [
  {
    icon: DollarSign,
    title: 'High commission rate',
    desc: 'Up to 60% revenue share'
  },
  { icon: Zap, title: 'Fast weekly payout', desc: 'Bkash, Nagad, Binance' },
  {
    icon: BarChart3,
    title: 'Dedicated dashboard',
    desc: 'Real-time referral stats'
  },
  {
    icon: Shield,
    title: 'No risk (negative carryover)',
    desc: 'Balance carries over'
  },
  { icon: Headphones, title: 'Support team', desc: 'Dedicated support' }
];

export function AffiliateWhyJoin() {
  return (
    <section className='relative px-4 py-12 md:px-6 md:py-16'>
      <h2 className='text-muted-foreground mb-8 text-center text-2xl font-bold md:text-3xl'>
        Benefits / Why Join Us
      </h2>
      <div className='mx-auto grid max-w-4xl gap-4 sm:grid-cols-2 lg:grid-cols-3'>
        {WHY_JOIN.map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className='flex items-start gap-4 rounded-xl border border-white/10 bg-white/5 p-4'
          >
            <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20'>
              <Icon className='h-5 w-5 text-emerald-400' />
            </div>
            <div>
              <h3 className='font-semibold'>{title}</h3>
              <p className='text-muted-foreground text-sm'>{desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
