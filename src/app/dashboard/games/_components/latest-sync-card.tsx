import { Badge } from '@/components/ui/badge';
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
import { formatTimeAgo } from '@/lib/format';

const syncStatusBadgeVariant: Record<
  string,
  'default' | 'secondary' | 'destructive' | 'outline'
> = {
  running: 'secondary',
  completed: 'default',
  failed: 'destructive'
};

export async function LatestSyncCard() {
  const [lastSyncLog, recentSyncLogs] = await Promise.all([
    prisma.gameSyncLog.findFirst({ orderBy: { startedAt: 'desc' } }),
    prisma.gameSyncLog.findMany({
      orderBy: { startedAt: 'desc' },
      take: 5
    })
  ]);

  const lastSyncDurationMinutes =
    lastSyncLog?.startedAt && lastSyncLog?.completedAt
      ? Math.max(
          1,
          Math.round(
            (lastSyncLog.completedAt.getTime() -
              lastSyncLog.startedAt.getTime()) /
              1000 /
              60
          )
        )
      : null;

  return (
    <Card className='h-[500px] gap-2'>
      <CardHeader>
        <CardTitle>Latest Sync</CardTitle>
        <CardDescription>
          Track the most recent Slotegrator game synchronization run
        </CardDescription>
      </CardHeader>
      <CardContent className='space-y-4'>
        {lastSyncLog ? (
          <>
            <div className='flex items-center justify-between'>
              <div className='flex flex-col gap-1'>
                <span className='text-muted-foreground text-sm font-medium'>
                  Started
                </span>
                <span className='text-sm font-semibold'>
                  {formatTimeAgo(lastSyncLog.startedAt)}
                </span>
              </div>
              <Badge
                variant={
                  syncStatusBadgeVariant[lastSyncLog.status] ?? 'secondary'
                }
                className='capitalize'
              >
                {lastSyncLog.status}
              </Badge>
            </div>
            <div className='grid grid-cols-3 gap-3 text-center'>
              <div className='rounded-lg border p-2'>
                <p className='text-muted-foreground text-xs'>New games</p>
                <p className='text-base font-semibold'>
                  {lastSyncLog.newGames ?? 0}
                </p>
              </div>
              <div className='rounded-lg border p-2'>
                <p className='text-muted-foreground text-xs'>Updated</p>
                <p className='text-base font-semibold'>
                  {lastSyncLog.updatedGames ?? 0}
                </p>
              </div>
              <div className='rounded-lg border p-2'>
                <p className='text-muted-foreground text-xs'>Total</p>
                <p className='text-base font-semibold'>
                  {lastSyncLog.totalGames ?? 0}
                </p>
              </div>
            </div>
            <div className='space-y-2 text-sm'>
              <p className='text-muted-foreground'>
                {lastSyncLog.completedAt
                  ? `Completed ${formatTimeAgo(lastSyncLog.completedAt)}`
                  : 'Awaiting completion'}
              </p>
              {lastSyncDurationMinutes ? (
                <p className='text-muted-foreground'>
                  Duration ≈ {lastSyncDurationMinutes} min
                </p>
              ) : null}
              {lastSyncLog.error ? (
                <p className='text-destructive text-xs leading-snug'>
                  Error: {lastSyncLog.error}
                </p>
              ) : null}
            </div>
            <div className='space-y-2'>
              <p className='text-sm font-semibold'>Recent runs</p>
              <ScrollArea className='h-[calc(500px-330px)] pr-2'>
                <ul className='space-y-2 text-sm'>
                  {recentSyncLogs.map((sync) => (
                    <li
                      key={sync.id}
                      className='bg-muted/30 flex items-start justify-between gap-2 rounded-lg border px-3 py-2'
                    >
                      <div className='flex flex-col'>
                        <span className='font-medium'>
                          {formatTimeAgo(sync.startedAt)}
                        </span>
                        <span className='text-muted-foreground text-xs'>
                          {sync.newGames ?? 0} new · {sync.updatedGames ?? 0}{' '}
                          updated · {sync.totalGames ?? 0} total
                        </span>
                      </div>
                      <Badge
                        variant={
                          syncStatusBadgeVariant[sync.status] ?? 'outline'
                        }
                        className='capitalize'
                      >
                        {sync.status}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </ScrollArea>
            </div>
          </>
        ) : (
          <div className='text-muted-foreground text-sm'>
            No sync history found yet.
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function LatestSyncCardSkeleton() {
  return (
    <Card className='h-full'>
      <CardHeader>
        <Skeleton className='h-5 w-32' />
        <Skeleton className='mt-2 h-4 w-48' />
      </CardHeader>
      <CardContent className='space-y-4'>
        <Skeleton className='h-10 w-full' />
        <div className='grid grid-cols-3 gap-3'>
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className='h-16 w-full rounded-lg' />
          ))}
        </div>
        <Skeleton className='h-4 w-40' />
        <div className='space-y-2 pt-2'>
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className='bg-muted/30 flex items-center justify-between gap-2 rounded-lg border px-3 py-2'
            >
              <Skeleton className='h-4 w-32' />
              <Skeleton className='h-4 w-20' />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
