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
import { Suspense } from 'react';
import { CasinoCarouselAdminTable } from '../casino-carousel/_components/table';
import { CasinoCarouselForm } from '../casino-carousel/_components/ui-form';

export default async function OffersCarouselPage() {
  const session = await auth();

  if (!session?.user) {
    return <DataTableSkeleton columnCount={5} rowCount={5} />;
  }

  const user = session.user as { role: string };
  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    return <DataTableSkeleton columnCount={5} rowCount={5} />;
  }

  const { items, total } = await listCasinoCarouselItemsAdmin();

  const offersItems = items.filter(
    (item) => item.placement === CarouselPlacement.OFFERS
  );

  return (
    <PageContainer scrollable={false}>
      <div className='flex w-full flex-col'>
        <div className='flex justify-between gap-2'>
          <div>
            <h1 className='text-xl font-semibold'>Offers Carousel</h1>
            <p className='text-muted-foreground text-sm'>
              Manage carousel slides that appear on the public Offers page.
            </p>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button size='sm'>Create Slide</Button>
            </DialogTrigger>
            <DialogContent className='max-w-md sm:max-w-lg'>
              <DialogHeader>
                <DialogTitle>Create Offers Carousel Slide</DialogTitle>
              </DialogHeader>
              <CasinoCarouselForm
                mode='create'
                defaultPlacement={CarouselPlacement.OFFERS}
              />
            </DialogContent>
          </Dialog>
        </div>

        <Suspense
          fallback={
            <DataTableSkeleton columnCount={7} rowCount={10} filterCount={3} />
          }
        >
          <CasinoCarouselAdminTable items={offersItems} total={total} />
        </Suspense>
      </div>
    </PageContainer>
  );
}
