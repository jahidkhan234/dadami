'use client';

import { Heading } from '@/components/ui/heading';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AffiliatesTable } from './affiliates-table';
import { AffiliateApplicationsTable } from './applications-table';
import { CommissionCalculator } from './commission-calculator';
import { CreateAffiliateDialog } from './create-affiliate-dialog';
import { AffiliateWithdrawalsTable } from './withdrawals-table';

export function AffiliateManagementTabs() {
  return (
    <div className='flex flex-1 flex-col space-y-4'>
      <div className='flex items-center justify-between'>
        <Heading
          title='Affiliate Management'
          description='Review partner applications and manage affiliates'
        />
        <CreateAffiliateDialog />
      </div>
      <Tabs defaultValue='affiliates' className='w-full'>
        <TabsList className='grid w-fit grid-cols-4'>
          <TabsTrigger value='affiliates'>Affiliates</TabsTrigger>
          <TabsTrigger value='applications'>Applications</TabsTrigger>
          <TabsTrigger value='withdrawals'>Withdrawals</TabsTrigger>
          <TabsTrigger value='commission'>Commission</TabsTrigger>
        </TabsList>
        <TabsContent value='affiliates'>
          <AffiliatesTable />
        </TabsContent>
        <TabsContent value='applications'>
          <AffiliateApplicationsTable />
        </TabsContent>
        <TabsContent value='withdrawals'>
          <AffiliateWithdrawalsTable />
        </TabsContent>
        <TabsContent value='commission'>
          <CommissionCalculator />
        </TabsContent>
      </Tabs>
    </div>
  );
}
