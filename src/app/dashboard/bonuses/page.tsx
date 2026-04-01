import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger
} from '@/components/ui/sheet';
import { DataTableSkeleton } from '@/components/ui/table/data-table-skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import BonusConfigListingPage from '@/features/financial/bonus/components/bonus-config-listing';
import BonusListingPage from '@/features/financial/bonus/components/bonus-listing';
import { getBonusTransferSettings } from '@/lib/actions/bonus-admin.actions';
import {
  getBonusSystemSettings,
  updateBonusSystemSettings
} from '@/lib/actions/bonus-settings.actions';
import { searchParamsCache, serialize } from '@/lib/searchparams';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import { SearchParams } from 'nuqs';
import { Suspense } from 'react';
import { BonusSettingsForm } from './_components/bonus-settings-form';
import { BonusTransferSettingsForm } from './_components/bonus-transfer-settings-form';
import { CreateBonusForm } from './_components/create-bonus-form';

export const metadata = {
  title: 'Dashboard: Bonus Management'
};

type BonusManagementPageProps = {
  searchParams: Promise<SearchParams>;
};

export default async function BonusManagementPage(
  props: BonusManagementPageProps
) {
  const searchParams = await props.searchParams;
  // Parse search params for nested RSCs to access
  searchParamsCache.parse(searchParams);

  // This key is used to invoke suspense if any of the search params changed
  const key = serialize({ ...searchParams });
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  const transferSettings = await getBonusTransferSettings();
  const bonusSettings = await getBonusSystemSettings();

  async function handleUpdateBonusSettings(formData: FormData) {
    'use server';
    const settings: Record<string, number> = {};
    formData.forEach((value, key) => {
      settings[key] = parseFloat(value as string) || 0;
    });
    await updateBonusSystemSettings(settings);
  }

  return (
    <PageContainer scrollable={false}>
      <Tabs defaultValue='bonuses' className='flex w-full flex-col gap-4'>
        <div className='flex items-center justify-between'>
          <TabsList>
            <TabsTrigger value='bonuses'>User Bonuses</TabsTrigger>
            <TabsTrigger value='configs'>Bonus Configurations</TabsTrigger>
            <TabsTrigger value='settings'>Bonus Settings</TabsTrigger>
          </TabsList>
          <div className='flex gap-2'>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant='secondary' size='sm'>
                  Create Bonus Rule
                </Button>
              </SheetTrigger>
              <SheetContent className='max-w-md gap-2 sm:max-w-lg'>
                <SheetHeader>
                  <SheetTitle>Create Bonus Rule</SheetTitle>
                </SheetHeader>
                <ScrollArea className='h-[calc(100dvh-70px)]'>
                  <CreateBonusForm />
                </ScrollArea>
              </SheetContent>
            </Sheet>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant='outline' size='sm'>
                  Bonus Wallet Transfer Settings
                </Button>
              </DialogTrigger>
              <DialogContent className='max-w-md'>
                <DialogHeader>
                  <DialogTitle>Bonus Wallet Transfer Turnover</DialogTitle>
                </DialogHeader>
                <BonusTransferSettingsForm
                  initialEnabled={transferSettings.enabled}
                  initialMultiplier={transferSettings.multiplier}
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>
        <TabsContent value='bonuses' className='flex h-[calc(100dvh-100px)]'>
          <Suspense
            key={key}
            fallback={
              <DataTableSkeleton
                columnCount={10}
                rowCount={10}
                filterCount={6}
              />
            }
          >
            <BonusListingPage />
          </Suspense>
        </TabsContent>
        <TabsContent value='configs' className='flex h-[calc(100dvh-100px)]'>
          <Suspense
            fallback={
              <DataTableSkeleton
                columnCount={8}
                rowCount={10}
                filterCount={4}
              />
            }
          >
            <BonusConfigListingPage />
          </Suspense>
        </TabsContent>
        <TabsContent
          value='settings'
          className='h-[calc(100dvh-100px)] overflow-auto'
        >
          <div className='mx-auto max-w-3xl py-4'>
            <BonusSettingsForm
              settings={bonusSettings}
              onUpdate={handleUpdateBonusSettings}
            />
          </div>
        </TabsContent>
      </Tabs>
    </PageContainer>
  );
}
