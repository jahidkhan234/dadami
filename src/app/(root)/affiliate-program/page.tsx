'use client';

import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { AffiliateHowItWorks } from './_components/affiliate-how-it-works';
import { AffiliateLandingFooterCta } from './_components/affiliate-landing-footer-cta';
import { AffiliateLandingHero } from './_components/affiliate-landing-hero';
import { AffiliateLandingStats } from './_components/affiliate-landing-stats';
import { AffiliateWhyJoin } from './_components/affiliate-why-join';

export default function AffiliateProgramPage() {
  return (
    <div className='relative overflow-hidden bg-[#0a0a0f] text-white'>
      <div className='absolute top-4 left-4 z-10 md:top-6 md:left-6'>
        <Button
          variant='ghost'
          size='sm'
          asChild
          className='text-white/90 hover:bg-white/10 hover:text-white'
        >
          <Link href='/'>
            <ArrowLeft className='mr-2 h-4 w-4' />
            Back to home
          </Link>
        </Button>
      </div>
      <div className='absolute inset-0'>
        <div className='absolute top-0 left-1/4 h-[400px] w-[400px] rounded-full bg-emerald-500/20 blur-[100px]' />
        <div className='absolute right-1/4 bottom-0 h-[350px] w-[350px] rounded-full bg-orange-500/15 blur-[90px]' />
        <div
          className='absolute inset-0 opacity-[0.03]'
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23fff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }}
        />
      </div>
      <AffiliateLandingHero />
      <AffiliateHowItWorks />
      <AffiliateWhyJoin />
      <AffiliateLandingStats />
      <AffiliateLandingFooterCta />
    </div>
  );
}
