'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Copy, LinkIcon, Users } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';

interface RecruitAffiliatesCardProps {
  affiliateRecruitLink: string;
}

export default function RecruitAffiliatesCard({
  affiliateRecruitLink
}: RecruitAffiliatesCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(affiliateRecruitLink);
      setCopied(true);
      toast.success('Affiliate recruitment link copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy');
    }
  };

  return (
    <Card className='border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 dark:border-blue-900 dark:from-blue-950/30 dark:to-indigo-950/30'>
      <CardHeader className='pb-3'>
        <CardTitle className='flex items-center gap-2 text-base text-blue-700 dark:text-blue-300'>
          <Users className='h-4 w-4' />
          Recruit Affiliates
        </CardTitle>
      </CardHeader>
      <CardContent className='flex flex-col gap-3'>
        <p className='text-muted-foreground text-xs'>
          অন্য affiliate নিয়ে আসুন এবং তাদের earnings থেকে 3% কমিশন পান!
        </p>
        <div className='flex items-center gap-2'>
          <Input
            value={affiliateRecruitLink}
            readOnly
            className='h-9 flex-1 bg-white text-xs dark:bg-gray-900'
          />
          <Button
            size='sm'
            variant={copied ? 'default' : 'outline'}
            onClick={handleCopy}
            className='shrink-0'
          >
            <Copy className='mr-1 h-3.5 w-3.5' />
            {copied ? 'Copied!' : 'Copy'}
          </Button>
        </div>
        <Link href='/affiliate/referrals'>
          <Button variant='link' size='sm' className='h-auto p-0 text-xs'>
            <LinkIcon className='mr-1 h-3 w-3' />
            View your referrals →
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
