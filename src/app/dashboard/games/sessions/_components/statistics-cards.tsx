import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { prisma } from '@/lib/db';
import {
  differenceInMinutes,
  formatDistanceToNow,
  startOfDay,
  startOfWeek,
  subDays
} from 'date-fns';
import { Activity, Clock4, Flame, Gamepad2, TimerReset } from 'lucide-react';

const ACTIVE_STATUSES = ['active', 'running'];
const TIMEOUT_STATUSES = ['expired', 'timeout'];

export async function SessionStatisticsCards() {
  const now = new Date();
  const startToday = startOfDay(now);
  const startWeek = startOfWeek(now, { weekStartsOn: 1 });

  const [activeCount, todayCount, weekCount, completedSessions, topGamesRaw] =
    await Promise.all([
      prisma.gameSession.count({
        where: { status: { in: ACTIVE_STATUSES } }
      }),
      prisma.gameSession.count({
        where: { createdAt: { gte: startToday } }
      }),
      prisma.gameSession.count({
        where: { createdAt: { gte: startWeek } }
      }),
      prisma.gameSession.findMany({
        where: {
          completedAt: { not: null },
          createdAt: { gte: subDays(now, 14) }
        },
        select: {
          createdAt: true,
          completedAt: true
        }
      }),
      prisma.gameSession.groupBy({
        by: ['gameUuid'],
        _count: { gameUuid: true },
        where: { createdAt: { gte: subDays(now, 7) } },
        orderBy: { _count: { gameUuid: 'desc' } },
        take: 5
      })
    ]);

  const averageDurationMinutes = (() => {
    if (!completedSessions.length) return null;
    const totalMinutes = completedSessions.reduce((sum, session) => {
      if (!session.completedAt) return sum;
      return (
        sum +
        Math.max(differenceInMinutes(session.completedAt, session.createdAt), 0)
      );
    }, 0);
    return totalMinutes / completedSessions.length;
  })();

  const topGameUuids = topGamesRaw.map((item) => item.gameUuid);
  const topGamesDetails = topGameUuids.length
    ? await prisma.game.findMany({
        where: { uuid: { in: topGameUuids } },
        select: {
          uuid: true,
          name: true,
          provider: true
        }
      })
    : [];

  const topGamesList = topGamesRaw.map((item) => {
    const match = topGamesDetails.find((game) => game.uuid === item.gameUuid);
    return {
      uuid: item.gameUuid,
      name: match?.name ?? 'Unknown game',
      provider: match?.provider ?? '',
      count: item._count.gameUuid
    };
  });

  return (
    <div className='grid gap-4 lg:grid-cols-5'>
      <Card className='border-border/60 bg-card/80 backdrop-blur'>
        <CardHeader className='flex flex-row items-center justify-between space-y-0'>
          <CardTitle className='text-muted-foreground text-sm font-medium'>
            Active sessions
          </CardTitle>
          <Activity className='h-4 w-4 text-green-500' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{activeCount}</div>
          <p className='text-muted-foreground text-xs'>
            Refreshing with page updates
          </p>
        </CardContent>
      </Card>

      <Card className='border-border/60 bg-card/80 backdrop-blur'>
        <CardHeader className='flex flex-row items-center justify-between space-y-0'>
          <CardTitle className='text-muted-foreground text-sm font-medium'>
            Sessions today
          </CardTitle>
          <Flame className='h-4 w-4 text-orange-500' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{todayCount}</div>
          <p className='text-muted-foreground text-xs'>
            Since midnight (
            {formatDistanceToNow(startToday, { addSuffix: true })})
          </p>
        </CardContent>
      </Card>

      <Card className='border-border/60 bg-card/80 backdrop-blur'>
        <CardHeader className='flex flex-row items-center justify-between space-y-0'>
          <CardTitle className='text-muted-foreground text-sm font-medium'>
            Sessions this week
          </CardTitle>
          <TimerReset className='h-4 w-4 text-blue-500' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{weekCount}</div>
          <p className='text-muted-foreground text-xs'>
            Starting {formatDistanceToNow(startWeek, { addSuffix: true })}
          </p>
        </CardContent>
      </Card>

      <Card className='border-border/60 bg-card/80 backdrop-blur'>
        <CardHeader className='flex flex-row items-center justify-between space-y-0'>
          <CardTitle className='text-muted-foreground text-sm font-medium'>
            Avg. duration
          </CardTitle>
          <Clock4 className='h-4 w-4 text-purple-500' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>
            {averageDurationMinutes !== null
              ? `${Math.round(averageDurationMinutes)} min`
              : 'N/A'}
          </div>
          <p className='text-muted-foreground text-xs'>
            Based on sessions completed in the last 14 days
          </p>
        </CardContent>
      </Card>

      <Card className='border-border/60 bg-card/80 backdrop-blur lg:col-span-1'>
        <CardHeader className='space-y-1'>
          <CardTitle className='text-muted-foreground flex items-center gap-2 text-sm font-medium'>
            <Gamepad2 className='text-primary h-4 w-4' /> Most played
          </CardTitle>
          <p className='text-muted-foreground text-xs'>Past 7 days</p>
        </CardHeader>
        <ScrollArea className='h-20'>
          <CardContent className='space-y-1'>
            {topGamesList.length ? (
              topGamesList.map((game) => (
                <div
                  key={game.uuid}
                  className='bg-muted/40 flex items-center justify-between rounded-md border px-2 py-1 text-xs'
                >
                  <div className='flex flex-col'>
                    <span className='font-medium'>{game.name}</span>
                    {game.provider ? (
                      <span className='text-muted-foreground'>
                        {game.provider}
                      </span>
                    ) : null}
                  </div>
                  <span className='font-semibold'>{game.count}</span>
                </div>
              ))
            ) : (
              <p className='text-muted-foreground text-xs'>
                No sessions recorded
              </p>
            )}
          </CardContent>
        </ScrollArea>
      </Card>
    </div>
  );
}
