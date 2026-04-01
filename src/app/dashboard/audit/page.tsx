import { AuditLogViewer } from '@/app/dashboard/settings/audit/_components/audit-log-viewer';
import { AuditStatistics } from '@/app/dashboard/settings/audit/_components/audit-statistics';
import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { Separator } from '@/components/ui/separator';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

export const metadata = {
  title: 'Dashboard: Audit Logs'
};

function AuditStatisticsFallback() {
  return (
    <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={`audit-stats-skeleton-${index}`}
          className='border-border/60 bg-muted/40 animate-pulse rounded-lg border border-dashed p-6'
        >
          <div className='bg-muted-foreground/20 h-4 w-24 rounded' />
          <div className='bg-muted-foreground/30 mt-4 h-8 w-16 rounded' />
        </div>
      ))}
    </div>
  );
}

function AuditLogViewerFallback() {
  return (
    <div className='border-border/60 bg-muted/40 rounded-lg border border-dashed p-6'>
      <div className='animate-pulse space-y-4'>
        <div className='bg-muted-foreground/20 h-5 w-40 rounded' />
        <div className='bg-muted-foreground/10 h-10 w-full rounded' />
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={`audit-log-row-${index}`}
            className='bg-muted-foreground/10 h-14 w-full rounded'
          />
        ))}
      </div>
    </div>
  );
}

export default async function AuditLogsPage() {
  const session = await auth();

  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  return (
    <PageContainer>
      <div className='flex flex-1 flex-col space-y-6'>
        <div className='flex items-start justify-between'>
          <Heading
            title='Audit Logs'
            description='Review all system audit events and administrative actions'
          />
        </div>
        <Separator />
        <div className='space-y-6'>
          <Suspense fallback={<AuditStatisticsFallback />}>
            <AuditStatistics />
          </Suspense>
          <Suspense fallback={<AuditLogViewerFallback />}>
            <AuditLogViewer />
          </Suspense>
        </div>
      </div>
    </PageContainer>
  );
}
