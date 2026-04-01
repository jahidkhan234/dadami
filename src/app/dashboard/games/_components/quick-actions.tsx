import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';

const quickActions = [
  {
    label: 'Open Game Library',
    description: 'Browse, search, and manage all synced games',
    href: '/dashboard/games/library',
    icon: Icons.games
  },
  {
    label: 'Sync Games Now',
    description: 'Trigger manual Slotegrator game synchronization',
    href: '/dashboard/games/sync',
    icon: Icons.refresh
  },
  {
    label: 'Freespin Campaigns',
    description: 'Create and monitor freespin incentives',
    href: '/dashboard/games/freespins',
    icon: Icons.gift
  },
  {
    label: 'Freevoucher Campaigns',
    description: 'Issue freevoucher balance to targeted players',
    href: '/dashboard/games/freevouchers',
    icon: Icons.gift
  },
  {
    label: 'Monitor Sessions',
    description: 'Review active sessions and player activity',
    href: '/dashboard/games/sessions',
    icon: Icons.clock
  },
  {
    label: 'Self Validation',
    description: 'Run Slotegrator self-check',
    href: '/dashboard/games/self-validate',
    icon: Icons.shield
  },
  {
    label: 'View Analytics',
    description: 'Evaluate performance trends by provider and game',
    href: '/dashboard/games/analytics',
    icon: Icons.barChart3
  }
];

export function QuickActions() {
  return (
    <Card className='h-full'>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
        <CardDescription>
          Jump directly into the common game management workflows
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className='grid grid-cols-2 gap-3'>
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Button
                asChild
                key={action.label}
                variant='outline'
                className='hover:border-primary hover:bg-primary/5 h-auto justify-start rounded-xl border-dashed px-4 py-4 text-left transition'
              >
                <Link href={action.href}>
                  <div className='flex items-start gap-3'>
                    <span className='bg-primary/10 text-primary flex size-10 items-center justify-center rounded-lg'>
                      <Icon className='size-5' />
                    </span>
                    <span className='flex flex-1 flex-col gap-1'>
                      <span className='font-semibold'>
                        {action.label.slice(0, 16)}
                      </span>
                      <span className='text-muted-foreground text-sm'>
                        {action.description.slice(0, 17)}...
                      </span>
                    </span>
                  </div>
                </Link>
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

export function QuickActionsSkeleton() {
  return (
    <Card className='lg:col-span-2'>
      <CardHeader>
        <Skeleton className='h-5 w-32' />
        <Skeleton className='mt-2 h-4 w-48' />
      </CardHeader>
      <CardContent>
        <div className='grid gap-3 md:grid-cols-2'>
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className='border-border/60 flex items-center gap-3 rounded-xl border border-dashed p-4'
            >
              <Skeleton className='size-10 rounded-lg' />
              <div className='flex flex-1 flex-col gap-2'>
                <Skeleton className='h-4 w-32' />
                <Skeleton className='h-3 w-40' />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
