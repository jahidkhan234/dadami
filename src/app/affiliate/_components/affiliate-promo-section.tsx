'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { copyToClipboard } from '@/lib/copy';
import { Copy } from 'lucide-react';

type AffiliatePromoSectionProps = {
  promoCode: string;
  referralLink: string;
  commissionPercentage: number;
};

export function AffiliatePromoSection({
  promoCode,
  referralLink,
  commissionPercentage
}: AffiliatePromoSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className='text-sm'>Promo code & link</CardTitle>
      </CardHeader>
      <CardContent className='space-y-3'>
        <div className='space-y-1'>
          <div className='text-muted-foreground text-xs'>Your promo code</div>
          <div className='flex gap-2'>
            <Input value={promoCode} readOnly className='font-mono' />
            <Button
              variant='outline'
              onClick={() =>
                copyToClipboard(promoCode, 'Promo code copied', 'Copy failed')
              }
            >
              <Copy className='h-4 w-4' />
            </Button>
          </div>
        </div>
        <div className='space-y-1'>
          <div className='text-muted-foreground text-xs'>Referral link</div>
          <div className='flex gap-2'>
            <Input
              value={referralLink}
              readOnly
              className='font-mono text-xs'
            />
            <Button
              variant='outline'
              onClick={() =>
                copyToClipboard(
                  referralLink,
                  'Referral link copied',
                  'Copy failed'
                )
              }
            >
              <Copy className='h-4 w-4' />
            </Button>
          </div>
        </div>
        <div className='text-muted-foreground text-xs'>
          Commission rate: <strong>{commissionPercentage}%</strong>
        </div>
        <div className='text-muted-foreground text-xs'>
          Share this link. New users registering with it will be tracked under
          you.
        </div>
      </CardContent>
    </Card>
  );
}
