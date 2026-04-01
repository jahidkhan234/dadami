'use client';

import { Skeleton } from '@/components/ui/skeleton';
import { getSetting } from '@/lib/actions/setting.actions';
import { motion } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FcCurrencyExchange } from 'react-icons/fc';
import { toast } from 'sonner';

interface CurrencyExchangeRateProps {
  className?: string;
}

export default function CurrencyExchangeRate({
  className
}: CurrencyExchangeRateProps) {
  const [exchangeRates, setExchangeRates] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchExchangeRates = async () => {
    setIsLoading(true);
    try {
      const data = await getSetting('currency_exchange_rate');
      if (data) {
        const rates = JSON.parse(data);
        setExchangeRates(rates as string);
      } else {
        toast.error('Failed to load exchange rates');
        setExchangeRates('');
      }
    } catch (error) {
      console.error('Failed to fetch exchange rates:', error);
      toast.error('Failed to load exchange rates');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchExchangeRates();
  }, []);

  return (
    <motion.div
      className={`via-card/70 to-muted/50 relative overflow-hidden rounded-2xl border from-white/80 shadow-sm backdrop-blur-xl ${className}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Header */}
      <div className='border-border from-primary/10 via-primary/5 flex items-center justify-between to-transparent p-2 px-4 py-2'>
        <div className='flex items-center gap-2'>
          <FcCurrencyExchange className='h-5 w-5' />
          <h2 className='text-foreground text-sm font-semibold'>
            Live Exchange Rate
          </h2>
        </div>
        <button
          onClick={fetchExchangeRates}
          disabled={isLoading}
          className='hover:bg-primary/10 rounded-md p-2 transition-colors'
        >
          <RefreshCw
            className={`text-primary h-4 w-4 transition-transform ${
              isLoading ? 'animate-spin' : 'hover:rotate-90'
            }`}
          />
        </button>
      </div>

      {/* Content */}
      <div className='p-1.5'>
        {isLoading ? (
          <div className='space-y-3'>
            <Skeleton className='h-4 w-24' />
            <Skeleton className='h-5 w-32' />
          </div>
        ) : exchangeRates ? (
          <motion.div
            key={exchangeRates}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className='bg-muted/30 flex flex-col items-center justify-center gap-2 rounded-xl p-4 text-center shadow-inner'
          >
            <span className='text-muted-foreground text-xs tracking-wide uppercase'>
              1 USD equals
            </span>
            <span className='text-primary text-3xl font-bold'>
              {exchangeRates} BDT
            </span>
            <span className='text-muted-foreground text-xs'>
              Updated just now
            </span>
          </motion.div>
        ) : (
          <span className='text-muted-foreground text-xs'>
            No exchange rate data available.
          </span>
        )}
      </div>
    </motion.div>
  );
}
