import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import { DataTableSkeleton } from '@/components/ui/table/data-table-skeleton';
import { listCasinoCarouselItemsAdmin } from '@/lib/actions/ui.actions';
import { hasRole } from '@/lib/utils/roles';
import { CarouselPlacement, UserRole } from '@prisma/client';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { CasinoCarouselAdminTable } from './_components/table';
import { CasinoCarouselForm } from './_components/ui-form';

export const metadata = {
  title: 'Dashboard: Casino Carousel Management'
};

export default async function CasinoCarouselManagementPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  const { items, total } = await listCasinoCarouselItemsAdmin();
  const casinoItems = items.filter(
    (item) => item.placement === CarouselPlacement.CASINO
  );

  return (
    <PageContainer scrollable={false}>
      <div className='flex w-full flex-col'>
        <div className='flex justify-between gap-2'>
          <div>
            <h1 className='text-xl font-semibold'>Casino Carousel</h1>
            <p className='text-muted-foreground text-sm'>
              Manage casino homepage carousel slides, bonuses and game CTAs.
            </p>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button size='sm'>Create Slide</Button>
            </DialogTrigger>
            <DialogContent className='max-w-md sm:max-w-lg'>
              <DialogHeader>
                <DialogTitle>Create Carousel Slide</DialogTitle>
              </DialogHeader>
              <CasinoCarouselForm mode='create' />
            </DialogContent>
          </Dialog>
        </div>

        <Suspense
          fallback={
            <DataTableSkeleton columnCount={7} rowCount={10} filterCount={3} />
          }
        >
          <CasinoCarouselAdminTable items={casinoItems} total={total} />
        </Suspense>
      </div>
    </PageContainer>
  );
}
