import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Heart, Users } from 'lucide-react';

import type { AnalyticsEngagementData } from './types';

type AnalyticsEngagementProps = {
  engagement: AnalyticsEngagementData;
};

export function AnalyticsEngagement({ engagement }: AnalyticsEngagementProps) {
  return (
    <Card className='border-border/60 bg-card/80 backdrop-blur'>
      <CardHeader>
        <CardTitle className='flex items-center gap-2 text-lg font-semibold'>
          <Heart className='text-primary h-5 w-5' /> Player engagement
        </CardTitle>
      </CardHeader>
      <CardContent className='space-y-4'>
        <div className='bg-muted/20 flex items-center justify-between rounded-lg border p-4'>
          <div>
            <p className='text-muted-foreground text-xs tracking-wide uppercase'>
              Favorites added
            </p>
            <p className='text-2xl font-bold'>
              {engagement.totalFavorites.toLocaleString()}
            </p>
            <p className='text-muted-foreground text-xs'>Across catalog</p>
          </div>
          <Users className='text-muted-foreground h-8 w-8' />
        </div>

        <div className='bg-muted/20 flex items-center justify-between rounded-lg border p-4'>
          <div>
            <p className='text-muted-foreground text-xs tracking-wide uppercase'>
              Average favorites per game
            </p>
            <p className='text-2xl font-bold'>
              {engagement.averageFavoritesPerGame
                ? engagement.averageFavoritesPerGame.toFixed(2)
                : '—'}
            </p>
            <p className='text-muted-foreground text-xs'>
              Helps identify stickiness
            </p>
          </div>
          <Heart className='text-muted-foreground h-8 w-8' />
        </div>

        <section className='space-y-2'>
          <h3 className='text-muted-foreground text-sm font-semibold'>
            Most favorited games
          </h3>
          <ul className='space-y-1'>
            {engagement.mostFavorited.slice(0, 5).map((game) => (
              <li
                key={`fav-${game.uuid}`}
                className='flex items-center justify-between text-sm'
              >
                <span>{game.name}</span>
                <Badge variant='secondary' className='text-xs'>
                  {game.favoriteCount.toLocaleString()} favorites
                </Badge>
              </li>
            ))}
          </ul>
        </section>
      </CardContent>
    </Card>
  );
}
