import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Coins } from 'lucide-react';

import type { ProviderSummary } from './types';

type ProviderBreakdownProps = {
  providers: ProviderSummary[];
  totalAmount: number;
};

export function ProviderBreakdown({
  providers,
  totalAmount
}: ProviderBreakdownProps) {
  if (!providers.length) {
    return (
      <Card className='border-muted-foreground/30 bg-card/60 border-dashed'>
        <CardHeader>
          <CardTitle className='text-muted-foreground text-sm font-medium'>
            Provider jackpots
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className='text-muted-foreground text-sm'>
            No jackpots have been reported yet. Once Slotegrator returns jackpot
            amounts, provider totals will appear here.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className='space-y-4'>
      <div className='flex items-center gap-2'>
        <Coins className='text-primary h-4 w-4' />
        <h2 className='text-lg font-semibold'>Provider overview</h2>
      </div>
      <div className='grid gap-3 md:grid-cols-2 xl:grid-cols-3'>
        {providers.map((provider) => {
          const percentage =
            totalAmount > 0 ? (provider.totalAmount / totalAmount) * 100 : 0;
          return (
            <Card
              key={provider.provider}
              className='border-border/60 bg-card/80 backdrop-blur'
            >
              <CardHeader className='space-y-1 pb-2'>
                <CardTitle className='text-sm font-semibold'>
                  {provider.provider}
                </CardTitle>
                <p className='text-muted-foreground text-xs'>
                  {provider.jackpots.length} jackpot
                  {provider.jackpots.length === 1 ? '' : 's'} tracked
                </p>
              </CardHeader>
              <CardContent className='space-y-2'>
                <div className='flex items-baseline justify-between text-sm'>
                  <span className='font-semibold'>
                    {formatCurrency(
                      provider.totalAmount,
                      provider.jackpots[0]?.currency ?? 'USD'
                    )}
                  </span>
                  <span className='text-muted-foreground text-xs'>
                    {percentage.toFixed(1)}%
                  </span>
                </div>
                <Progress
                  value={percentage}
                  aria-label={`${provider.provider} jackpot share`}
                />
                <div className='text-muted-foreground space-y-1 text-xs'>
                  {provider.jackpots.slice(0, 3).map((jackpot) => (
                    <div
                      key={jackpot.id}
                      className='flex items-center justify-between'
                    >
                      <span>{jackpot.name ?? 'Unnamed jackpot'}</span>
                      <span>
                        {formatCurrency(jackpot.amount, jackpot.currency)}
                      </span>
                    </div>
                  ))}
                  {provider.jackpots.length > 3 ? (
                    <p className='text-right'>
                      + {provider.jackpots.length - 3} more
                    </p>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function formatCurrency(amount: number, currency: string) {
  if (!Number.isFinite(amount)) return '—';
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
      notation: amount >= 1_000_000 ? 'compact' : 'standard'
    }).format(amount);
  } catch (error) {
    return `${amount.toLocaleString()} ${currency}`;
  }
}
