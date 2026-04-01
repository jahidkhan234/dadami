import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { prisma } from '@/lib/db';

export async function GameTypeDistributionCard() {
  const [typeDistribution, totalGames] = await Promise.all([
    prisma.game.groupBy({
      by: ['type'],
      _count: { type: true },
      orderBy: { _count: { type: 'desc' } },
      take: 8
    }),
    prisma.game.count()
  ]);

  return (
    <Card className='h-[380px] gap-2'>
      <CardHeader>
        <CardTitle>Game Type Distribution</CardTitle>
        <CardDescription>
          Breakdown of catalog by Slotegrator game type
        </CardDescription>
      </CardHeader>
      <CardContent>
        {typeDistribution.length ? (
          <ScrollArea className='h-[calc(100%-100px)] pr-2'>
            <ul className='space-y-3'>
              {typeDistribution.map((item) => {
                const percentage =
                  totalGames > 0
                    ? Math.round((item._count.type / totalGames) * 100)
                    : 0;

                return (
                  <li key={item.type ?? 'unknown'} className='space-y-2'>
                    <div className='flex items-center justify-between text-sm font-medium'>
                      <span className='truncate'>{item.type ?? 'Unknown'}</span>
                      <span className='text-muted-foreground'>
                        {item._count.type.toLocaleString()} ({percentage}%)
                      </span>
                    </div>
                    <div className='bg-muted h-2 w-full overflow-hidden rounded-full'>
                      <div
                        className='bg-secondary h-full rounded-full'
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </ScrollArea>
        ) : (
          <div className='flex h-full items-center justify-center'>
            <p className='text-muted-foreground text-sm'>
              Game type data will appear once games are synced.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function GameTypeDistributionCardSkeleton() {
  return (
    <Card className='h-[380px]'>
      <CardHeader>
        <Skeleton className='h-5 w-40' />
        <Skeleton className='mt-2 h-4 w-52' />
      </CardHeader>
      <CardContent>
        <div className='space-y-3'>
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className='space-y-2'>
              <div className='flex items-center justify-between'>
                <Skeleton className='h-4 w-28' />
                <Skeleton className='h-4 w-16' />
              </div>
              <Skeleton className='h-2 w-full rounded-full' />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
