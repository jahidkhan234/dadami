'use client';
import { copyToClipboard } from '@/lib/copy';
import { Copy } from 'lucide-react';

type PromoCodeCopyProps = {
  promoCode: string;
  referralLink: string;
};

const PromoCodeCopy = ({ promoCode, referralLink }: PromoCodeCopyProps) => {
  return (
    <div className='bg-card flex items-center justify-between rounded-xl px-4 py-3 shadow-sm'>
      <div>
        <p className='text-muted-foreground font-sans text-[10px] font-medium'>
          PROMO CODE
        </p>
        <p className='text-card-foreground font-mono text-sm font-bold'>
          {promoCode}
        </p>
      </div>
      <button
        onClick={() =>
          copyToClipboard(promoCode, 'Promo code copied', 'Copy failed')
        }
        className='bg-primary/10 rounded-lg p-2'
        aria-label='Copy promo code'
      >
        <Copy className='text-primary h-4 w-4' />
      </button>
    </div>
  );
};

export default PromoCodeCopy;
