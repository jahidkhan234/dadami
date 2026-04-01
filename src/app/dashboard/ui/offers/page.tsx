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
import { listOffersAdmin, type OfferDto } from '@/lib/actions/ui.actions';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { OffersAdminTable } from './_components/table';
import { OfferForm } from './_components/ui-form';

export const metadata = {
  title: 'Dashboard: Offers Management'
};

export default async function OffersManagementPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  const { items, total } = await listOffersAdmin();

  return (
    <PageContainer scrollable={false}>
      <div className='flex w-full flex-col'>
        <div className='flex justify-between gap-2'>
          <div>
            <h1 className='text-xl font-semibold'>Offers & Announcements</h1>
            <p className='text-muted-foreground text-sm'>
              Manage homepage offers feed, announcements and featured
              promotions.
            </p>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button size='sm'>Create Offer</Button>
            </DialogTrigger>
            <DialogContent className='max-w-md sm:max-w-lg'>
              <DialogHeader>
                <DialogTitle>Create Offer / Announcement</DialogTitle>
              </DialogHeader>
              <OfferForm mode='create' />
            </DialogContent>
          </Dialog>
        </div>

        <Suspense
          fallback={
            <DataTableSkeleton columnCount={7} rowCount={10} filterCount={3} />
          }
        >
          <OffersAdminTable items={items as OfferDto[]} total={total} />
        </Suspense>
      </div>
    </PageContainer>
  );
}
