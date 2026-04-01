'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { AffiliateApplicationForm } from '../_components/affiliate-application-form';

export default function AffiliateApplyPage() {
  return (
    <div className='min-h-screen bg-[#0a0a0f] text-white'>
      <div className='relative overflow-hidden px-4 py-6 md:px-6 md:py-8'>
        <div className='absolute inset-0'>
          <div className='absolute top-0 left-1/4 h-[250px] w-[250px] rounded-full bg-emerald-500/10 blur-[60px]' />
          <div className='absolute right-1/4 bottom-0 h-[200px] w-[200px] rounded-full bg-orange-500/10 blur-[50px]' />
        </div>

        <div className='relative mx-auto max-w-md'>
          <Link
            href='/affiliate-program'
            className='text-muted-foreground mb-6 inline-flex items-center gap-2 text-sm hover:text-white'
          >
            <ArrowLeft className='h-4 w-4' />
            Back to program
          </Link>
          <h1 className='mb-2 text-xl font-bold md:text-2xl'>
            Apply for Affiliate Partner
          </h1>
          <p className='text-muted-foreground mb-6 text-sm'>
            Fill in your details below. We will review and get back to you
            within 24 hours.
          </p>
          <AffiliateApplicationForm />
        </div>
      </div>
    </div>
  );
}
