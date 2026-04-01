'use client';

export function AffiliateLandingStats() {
  return (
    <section className='relative px-4 py-8 md:px-6'>
      <div className='mx-auto flex max-w-2xl flex-col items-center gap-6 text-center sm:flex-row sm:justify-center sm:gap-12'>
        <div>
          <div className='text-2xl font-bold text-emerald-400 md:text-3xl'>
            50+
          </div>
          <div className='text-muted-foreground text-sm'>
            Already 50+ partners earning monthly
          </div>
        </div>
        <div>
          <div className='text-2xl font-bold text-orange-400 md:text-3xl'>
            ১০ লাখ+
          </div>
          <div className='text-muted-foreground text-sm'>টাকা paid out</div>
        </div>
      </div>
    </section>
  );
}
