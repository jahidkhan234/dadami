'use client';

const STEPS = [
  { num: 1, title: 'Apply করুন', desc: 'Form submit করুন' },
  {
    num: 2,
    title: 'Admin approve করবে',
    desc: '২৪ ঘণ্টার মধ্যে'
  },
  {
    num: 3,
    title: 'আপনার আলাদা affiliate account + promo code পাবেন',
    desc: ''
  },
  {
    num: 4,
    title: 'Link শেয়ার করুন',
    desc: 'কমিশন আয় করুন'
  }
];

export function AffiliateHowItWorks() {
  return (
    <section className='relative px-4 py-8 md:px-6'>
      <h2 className='text-muted-foreground mb-8 text-center text-2xl font-bold md:text-3xl'>
        How It Works
      </h2>
      <div className='mx-auto grid max-w-4xl gap-6 sm:grid-cols-2 lg:grid-cols-4'>
        {STEPS.map(({ num, title, desc }) => (
          <div
            key={num}
            className='rounded-2xl border border-white/10 bg-white/5 p-6'
          >
            <div className='mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/20 text-lg font-bold text-emerald-400'>
              {num}
            </div>
            <h3 className='font-semibold'>{title}</h3>
            {desc && (
              <p className='text-muted-foreground mt-1 text-sm'>{desc}</p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
