import { Icons } from '@/components/icons';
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
import { Suspense } from 'react';

type ActivityType = 'game' | 'sync' | 'freespin' | 'freevoucher';

interface RecentActivityItem {
  type: ActivityType;
  title: string;
  description: string;
  timestamp: Date;
  status?: string | null;
}

const activityIconMap: Record<
  ActivityType,
  React.ComponentType<{ className?: string }>
> = {
  game: Icons.games,
  sync: Icons.refresh,
  freespin: Icons.gift,
  freevoucher: Icons.gift
};

function getStatusVariant(
  status?: string | null
): 'default' | 'secondary' | 'destructive' | 'outline' {
  const normalized = status?.toLowerCase() ?? '';

  if (['active', 'completed', 'success', 'won'].includes(normalized)) {
    return 'default';
  }
  if (
    ['running', 'pending', 'processing', 'in_progress'].includes(normalized)
  ) {
    return 'secondary';
  }
  if (
    ['failed', 'canceled', 'cancelled', 'expired', 'error'].includes(normalized)
  ) {
    return 'destructive';
  }
  return 'outline';
}

async function RecentActivityList() {
  const [
    recentGames,
    recentFreespinCampaigns,
    recentFreevoucherCampaigns,
    recentSyncLogs
  ] = await Promise.all([
    prisma.game.findMany({
      orderBy: { createdAt: 'desc' },
      take: 6,
      select: {
        uuid: true,
        name: true,
        provider: true,
        createdAt: true,
        isActive: true
      }
    }),
    prisma.freespinCampaign.findMany({
      orderBy: { createdAt: 'desc' },
      take: 6,
      select: {
        id: true,
        freespinId: true,
        playerName: true,
        status: true,
        createdAt: true
      }
    }),
    prisma.freevoucherCampaign.findMany({
      orderBy: { createdAt: 'desc' },
      take: 6,
      select: {
        id: true,
        voucherId: true,
        title: true,
        state: true,
        createdAt: true
      }
    }),
    prisma.gameSyncLog.findMany({
      orderBy: { startedAt: 'desc' },
      take: 6,
      select: {
        id: true,
        status: true,
        startedAt: true,
        newGames: true,
        updatedGames: true,
        totalGames: true
      }
    })
  ]);

  const recentActivity: RecentActivityItem[] = [
    ...recentGames.map((game) => ({
      type: 'game' as const,
      title: `Game added: ${game.name}`,
      description: game.provider,
      timestamp: game.createdAt,
      status: game.isActive ? 'Active' : 'Inactive'
    })),
    ...recentFreespinCampaigns.map((campaign) => ({
      type: 'freespin' as const,
      title: `Freespin issued: ${campaign.playerName}`,
      description: `Campaign #${campaign.freespinId}`,
      timestamp: campaign.createdAt,
      status: campaign.status
    })),
    ...recentFreevoucherCampaigns.map((campaign) => ({
      type: 'freevoucher' as const,
      title: `Freevoucher created: ${campaign.title}`,
      description: `Voucher #${campaign.voucherId}`,
      timestamp: campaign.createdAt,
      status: campaign.state
    })),
    ...recentSyncLogs.map((sync) => ({
      type: 'sync' as const,
      title:
        sync.status === 'completed'
          ? 'Game sync completed'
          : sync.status === 'running'
            ? 'Game sync running'
            : 'Game sync failed',
      description: `${sync.newGames ?? 0} new · ${sync.updatedGames ?? 0} updated · ${sync.totalGames ?? 0} total`,
      timestamp: sync.startedAt,
      status: sync.status
    }))
  ]
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
    .slice(0, 12);

  if (!recentActivity.length) {
    return (
      <div className='flex h-full items-center justify-center'>
        <p className='text-muted-foreground text-sm'>
          No recent activity to display yet.
        </p>
      </div>
    );
  }

  return (
    <ScrollArea className='h-[calc(500px-100px)] pr-2'>
      <ul className='space-y-3'>
        {recentActivity.map((item, index) => {
          const ActivityIcon = activityIconMap[item.type];
          return (
            <li
              key={`${item.type}-${item.timestamp.getTime()}-${index}`}
              className='bg-muted/30 hover:border-primary/40 hover:bg-muted/50 flex items-start gap-3 rounded-lg border border-transparent p-3 transition'
            >
              <span className='bg-primary/10 text-primary flex size-10 items-center justify-center rounded-lg'>
                <ActivityIcon className='size-5' />
              </span>
              <div className='flex flex-1 flex-col gap-1'>
                <div className='flex flex-wrap items-center justify-between gap-2'>
                  <div>
                    <p className='text-sm leading-tight font-semibold'>
                      {item.title}
                    </p>
                    <p className='text-muted-foreground text-xs leading-tight'>
                      {item.description}
                    </p>
                  </div>
                  <div className='flex items-center gap-2'>
                    {item.status ? (
                      <Badge
                        variant={getStatusVariant(item.status)}
                        className='capitalize'
                      >
                        {item.status.toLowerCase()}
                      </Badge>
                    ) : null}
                    <span className='text-muted-foreground text-xs whitespace-nowrap'>
                      {formatTimeAgo(item.timestamp)}
                    </span>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </ScrollArea>
  );
}

export function RecentActivityCard() {
  return (
    <Card className='h-[500px] gap-4 xl:col-span-2'>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>
          Consolidated view of the latest game, sync, and campaign updates
        </CardDescription>
      </CardHeader>
      <CardContent className='h-full'>
        <Suspense fallback={<RecentActivityCardSkeletonContent />}>
          {/* Suspense boundary inside to stream the activity list */}
          <RecentActivityList />
        </Suspense>
      </CardContent>
    </Card>
  );
}

function RecentActivityCardSkeletonContent() {
  return (
    <div className='space-y-3'>
      {Array.from({ length: 5 }).map((_, idx) => (
        <div
          key={idx}
          className='bg-muted/30 flex items-start gap-3 rounded-lg border border-transparent p-3'
        >
          <Skeleton className='size-10 rounded-lg' />
          <div className='flex flex-1 flex-col gap-2'>
            <Skeleton className='h-4 w-48' />
            <Skeleton className='h-3 w-40' />
          </div>
          <Skeleton className='h-4 w-20' />
        </div>
      ))}
    </div>
  );
}

export function RecentActivityCardSkeleton() {
  return (
    <Card className='xl:col-span-2'>
      <CardHeader>
        <Skeleton className='h-5 w-36' />
        <Skeleton className='mt-2 h-4 w-48' />
      </CardHeader>
      <CardContent className='h-[380px]'>
        <RecentActivityCardSkeletonContent />
      </CardContent>
    </Card>
  );
}
