'use client';

import { BarChart3, DollarSign, Link2, Wallet } from 'lucide-react';
import Link from 'next/link';

const HERO_BENEFITS = [
  {
    icon: DollarSign,
    text: 'Commission from each losing player'
  },
  {
    icon: Wallet,
    text: 'Supports negative balance (adjusts even if win later)'
  },
  {
    icon: BarChart3,
    text: 'Weekly payout (Bkash, Nagad, Binance)'
  },
  {
    icon: Link2,
    text: 'Separate affiliate dashboard + promo code'
  }
];

export function AffiliateLandingHero() {
  return (
    <section className='overflow-hidden px-4 py-16 md:px-6 md:py-24'>
      <div className='relative mx-auto max-w-4xl text-center'>
        <h1 className='text-3xl leading-tight font-bold tracking-tight md:text-4xl lg:text-5xl'>
          Become a Partner & Earn Big!
        </h1>
        <p className='text-muted-foreground mt-4 text-base leading-relaxed md:text-lg'>
          আমাদের সাথে যোগ দিন এবং প্রতিটি রেফারেল থেকে 60% পর্যন্ত কমিশন পান –
          সহজ শর্তে!
        </p>

        <ul className='mt-8 space-y-3 text-left md:mx-auto md:max-w-xl'>
          {HERO_BENEFITS.map(({ icon: Icon, text }) => (
            <li key={text} className='flex items-center gap-3'>
              <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20'>
                <Icon className='h-5 w-5 text-emerald-400' />
              </div>
              <span className='text-sm md:text-base'>{text}</span>
            </li>
          ))}
        </ul>

        <Link
          href='/affiliate-program/apply'
          className='mt-10 inline-flex items-center justify-center rounded-full bg-linear-to-r from-emerald-500 to-orange-500 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-emerald-500/25 transition-all hover:from-emerald-600 hover:to-orange-600 hover:shadow-emerald-500/40'
        >
          Become a Partner Now
        </Link>
      </div>
    </section>
  );
}
