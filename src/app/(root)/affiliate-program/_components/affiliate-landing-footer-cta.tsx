'use client';

import Link from 'next/link';

export function AffiliateLandingFooterCta() {
  return (
    <section className='relative px-4 py-12 md:px-6 md:py-16'>
      <div className='mx-auto max-w-2xl text-center'>
        <h2 className='text-xl font-bold md:text-2xl'>
          Ready to start earning?
        </h2>
        <p className='text-muted-foreground mt-2 text-sm'>
          Apply now and get your affiliate account with promo code within 24
          hours.
        </p>
        <Link
          href='/affiliate-program/apply'
          className='mt-6 inline-flex items-center justify-center rounded-full bg-linear-to-r from-emerald-500 to-orange-500 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-emerald-500/25 transition-all hover:from-emerald-600 hover:to-orange-600 hover:shadow-emerald-500/40'
        >
          Become a Partner Now
        </Link>
      </div>
    </section>
  );
}
