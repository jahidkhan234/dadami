import { Icons } from '@/components/icons';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { prisma } from '@/lib/db';

interface OverviewStatCardProps {
  title: string;
  value: number;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

function OverviewStatCard({
  title,
  value,
  description,
  icon: Icon
}: OverviewStatCardProps) {
  return (
    <Card className='border-border/70 bg-background/60 backdrop-blur'>
      <CardHeader className='flex flex-row items-start justify-between space-y-0 pb-0'>
        <div className='space-y-1'>
          <CardDescription>{title}</CardDescription>
          <CardTitle className='text-3xl font-bold'>
            {value.toLocaleString()}
          </CardTitle>
        </div>
        <span className='bg-primary/10 text-primary flex size-10 items-center justify-center rounded-xl'>
          <Icon className='size-5' />
        </span>
      </CardHeader>
      <CardContent>
        <p className='text-muted-foreground text-sm'>{description}</p>
      </CardContent>
    </Card>
  );
}

export async function StatsOverview() {
  const [
    totalGames,
    activeGames,
    mobileOptimisedGames,
    providerList,
    totalFreespinCampaigns,
    totalFreevoucherCampaigns,
    activeSessions,
    jackpotAggregate,
    jackpotCount
  ] = await Promise.all([
    prisma.game.count(),
    prisma.game.count({ where: { isActive: true } }),
    prisma.game.count({ where: { isMobile: true } }),
    prisma.game.findMany({
      distinct: ['provider'],
      select: { provider: true }
    }),
    prisma.freespinCampaign.count(),
    prisma.freevoucherCampaign.count(),
    prisma.gameSession.count({ where: { status: 'active' } }),
    prisma.jackpot.aggregate({ _sum: { amount: true } }),
    prisma.jackpot.count()
  ]);

  const totalProviders = providerList.length;
  const totalCampaigns = totalFreespinCampaigns + totalFreevoucherCampaigns;
  const totalJackpotAmount = Number(jackpotAggregate._sum.amount ?? 0);

  return (
    <section className='grid gap-2 sm:grid-cols-2 xl:grid-cols-3'>
      <OverviewStatCard
        title='Total Games'
        value={totalGames}
        description={`${activeGames.toLocaleString()} active / ${(totalGames - activeGames).toLocaleString()} inactive`}
        icon={Icons.games}
      />
      <OverviewStatCard
        title='Mobile Optimised'
        value={mobileOptimisedGames}
        description={`${
          totalGames > 0
            ? Math.round((mobileOptimisedGames / totalGames) * 100)
            : 0
        }% of catalog`}
        icon={Icons.gamepad}
      />
      <OverviewStatCard
        title='Providers'
        value={totalProviders}
        description='Top providers by game count'
        icon={Icons.database}
      />
      <OverviewStatCard
        title='Campaigns Issued'
        value={totalCampaigns}
        description={`${totalFreespinCampaigns.toLocaleString()} freespins · ${totalFreevoucherCampaigns.toLocaleString()} vouchers`}
        icon={Icons.gift}
      />
      <OverviewStatCard
        title='Active Sessions'
        value={activeSessions}
        description='Players currently in-game'
        icon={Icons.clock}
      />
      <OverviewStatCard
        title='Jackpot Pools'
        value={jackpotCount}
        description={
          totalJackpotAmount > 0
            ? `≈ ${totalJackpotAmount.toLocaleString(undefined, {
                maximumFractionDigits: 0
              })} total amount`
            : 'No jackpot data yet'
        }
        icon={Icons.trophy}
      />
    </section>
  );
}

export function StatsOverviewSkeleton() {
  return (
    <section className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>
      {Array.from({ length: 6 }).map((_, idx) => (
        <Card
          key={idx}
          className='border-border/70 bg-background/60 backdrop-blur'
        >
          <CardHeader className='flex flex-row items-start justify-between space-y-0 pb-0'>
            <div className='space-y-2'>
              <Skeleton className='h-4 w-24' />
              <Skeleton className='h-7 w-32' />
            </div>
            <Skeleton className='size-10 rounded-xl' />
          </CardHeader>
          <CardContent>
            <Skeleton className='h-4 w-40' />
          </CardContent>
        </Card>
      ))}
    </section>
  );
}
