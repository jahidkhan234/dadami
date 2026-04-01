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

export async function ProvidersSummaryCard() {
  const topProviders = await prisma.game.groupBy({
    by: ['provider'],
    _count: { provider: true },
    orderBy: { _count: { provider: 'desc' } },
    take: 8
  });

  const maxCount = topProviders.reduce(
    (acc, provider) => Math.max(acc, provider._count.provider),
    0
  );

  return (
    <Card className='h-[380px] gap-2'>
      <CardHeader>
        <CardTitle>Top Providers</CardTitle>
        <CardDescription>
          Providers contributing the largest share of the catalog
        </CardDescription>
      </CardHeader>
      <CardContent>
        {topProviders.length ? (
          <ScrollArea className='h-[calc(100%-100px)] pr-2'>
            <ul className='space-y-3'>
              {topProviders.map((provider) => (
                <li key={provider.provider} className='space-y-2'>
                  <div className='flex items-center justify-between text-sm font-medium'>
                    <span className='truncate'>{provider.provider}</span>
                    <span className='text-muted-foreground'>
                      {provider._count.provider.toLocaleString()}
                    </span>
                  </div>
                  <div className='bg-muted h-2 w-full overflow-hidden rounded-full'>
                    <div
                      className='bg-primary h-full rounded-full'
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round(
                            maxCount > 0
                              ? (provider._count.provider / maxCount) * 100
                              : 0
                          )
                        )}%`
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </ScrollArea>
        ) : (
          <div className='flex h-full items-center justify-center'>
            <p className='text-muted-foreground text-sm'>
              Sync games to populate provider insights.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function ProvidersSummaryCardSkeleton() {
  return (
    <Card className='h-[380px]'>
      <CardHeader>
        <Skeleton className='h-5 w-32' />
        <Skeleton className='mt-2 h-4 w-44' />
      </CardHeader>
      <CardContent>
        <div className='space-y-3'>
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className='space-y-2'>
              <div className='flex items-center justify-between'>
                <Skeleton className='h-4 w-24' />
                <Skeleton className='h-4 w-12' />
              </div>
              <Skeleton className='h-2 w-full rounded-full' />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
