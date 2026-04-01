import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Award, Banknote, Coins, Trophy } from 'lucide-react';

import type { JackpotRow, ProviderSummary } from './types';

type StatisticsCardsProps = {
  jackpots: JackpotRow[];
  providers: ProviderSummary[];
  fetchedAt: Date;
};

export function JackpotStatisticsCards({
  jackpots,
  providers,
  fetchedAt
}: StatisticsCardsProps) {
  const totalAmount = jackpots.reduce(
    (sum, jackpot) => sum + jackpot.amount,
    0
  );
  const highestJackpot = jackpots.reduce<JackpotRow | null>(
    (highest, current) => {
      if (!highest || current.amount > highest.amount) {
        return current;
      }
      return highest;
    },
    null
  );

  const topProvider = providers.reduce<ProviderSummary | null>(
    (top, current) => {
      if (!top || current.totalAmount > top.totalAmount) {
        return current;
      }
      return top;
    },
    null
  );

  const updatesToday = jackpots.length;

  const cards = [
    {
      title: 'Total jackpot pool',
      value: formatCurrency(totalAmount, highestJackpot?.currency ?? 'USD'),
      helper: `Across ${jackpots.length} tracked jackpots`,
      icon: Coins
    },
    {
      title: 'Highest jackpot',
      value: highestJackpot
        ? formatCurrency(highestJackpot.amount, highestJackpot.currency)
        : '—',
      helper: highestJackpot
        ? `${highestJackpot.provider}${highestJackpot.name ? ` • ${highestJackpot.name}` : ''}`
        : 'No jackpots available',
      icon: Trophy
    },
    {
      title: 'Top provider',
      value: topProvider ? topProvider.provider : '—',
      helper: topProvider
        ? formatCurrency(
            topProvider.totalAmount,
            topProvider.jackpots[0]?.currency ?? 'USD'
          )
        : 'Awaiting provider data',
      icon: Award
    },
    {
      title: 'Jackpot updates',
      value: updatesToday.toLocaleString(),
      helper: `Snapshot taken ${fetchedAt.toLocaleTimeString()}`,
      icon: Banknote
    }
  ];

  return (
    <div className='grid gap-4 sm:grid-cols-2 md:grid-cols-4'>
      {cards.map((card) => (
        <Card
          key={card.title}
          className='border-border/60 bg-card/80 backdrop-blur'
        >
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-muted-foreground text-sm font-medium'>
              {card.title}
            </CardTitle>
            <card.icon className='text-primary h-4 w-4' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>{card.value}</div>
            <p className='text-muted-foreground text-xs'>{card.helper}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function formatCurrency(amount: number, currency: string) {
  if (!Number.isFinite(amount)) return '—';
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      notation: amount >= 1_000_000 ? 'compact' : 'standard',
      maximumFractionDigits: 2
    }).format(amount);
  } catch (error) {
    return `${amount.toLocaleString()} ${currency}`;
  }
}
