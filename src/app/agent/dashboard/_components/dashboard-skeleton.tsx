import {
  SkeletonQuickActions,
  SkeletonStats,
  SkeletonTabs,
  SkeletonWelcomeCard
} from '@/components/ui/skeleton-loader';

// Welcome Header Skeleton
export function WelcomeHeaderSkeleton() {
  return <SkeletonWelcomeCard />;
}

// Stats Cards Skeleton
export function StatsCardsSkeleton() {
  return <SkeletonStats />;
}

// Quick Actions Skeleton
export function QuickActionsSkeleton() {
  return <SkeletonQuickActions />;
}

// Transaction Table Skeleton
export function TransactionTableSkeleton() {
  return <SkeletonTabs />;
}

// Tabs Skeleton
export function TabsSkeleton() {
  return <SkeletonTabs />;
}

// Main Dashboard Skeleton
export function DashboardSkeleton() {
  return (
    <div className='space-y-6'>
      {/* Stats Cards */}
      <StatsCardsSkeleton />

      {/* Quick Actions */}
      <QuickActionsSkeleton />

      {/* Tabs Section */}
      <div className='rounded-lg border bg-white p-6'>
        <TabsSkeleton />
      </div>
    </div>
  );
}
