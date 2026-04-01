import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Flame, Gauge } from 'lucide-react';

import type { AnalyticsPerformanceData } from './types';
import type { AnalyticsOverview } from './types';

type AnalyticsPerformanceProps = {
  performance: AnalyticsPerformanceData;
};

export function AnalyticsPerformance({
  performance
}: AnalyticsPerformanceProps) {
  return (
    <Card className='border-border/60 bg-card/80 backdrop-blur'>
      <CardHeader>
        <CardTitle className='flex items-center gap-2 text-lg font-semibold'>
          <Gauge className='text-primary h-5 w-5' /> Game performance
        </CardTitle>
      </CardHeader>
      <CardContent className='space-y-4'>
        <section className='space-y-2'>
          <h3 className='text-muted-foreground text-sm font-semibold'>
            Most popular
          </h3>
          <ul className='space-y-1'>
            {performance.mostPopular.slice(0, 5).map((game) => (
              <li
                key={`popular-${game.uuid}`}
                className='flex items-center justify-between text-sm'
              >
                <span className='font-medium'>{game.name}</span>
                <Badge variant='secondary' className='text-xs'>
                  {game.playCount.toLocaleString()} plays
                </Badge>
              </li>
            ))}
          </ul>
        </section>

        <section className='space-y-2'>
          <h3 className='text-muted-foreground text-sm font-semibold'>
            Least popular
          </h3>
          <ul className='space-y-1'>
            {performance.leastPopular.slice(0, 5).map((game) => (
              <li
                key={`least-${game.uuid}`}
                className='flex items-center justify-between text-sm'
              >
                <span>{game.name}</span>
                <Badge variant='outline' className='text-xs'>
                  {game.playCount.toLocaleString()} plays
                </Badge>
              </li>
            ))}
          </ul>
        </section>
      </CardContent>
    </Card>
  );
}
