import PageContainer from '@/components/layout/page-container';

const TopUpsPage = () => {
  <PageContainer scrollable={true}>
    <div className='w-full space-y-6'>
      <h1 className='text-2xl font-bold'>Top Ups</h1>
      <div className='flex flex-col gap-4'>
        <div className='flex flex-col gap-2'>
          <h2 className='text-lg font-bold'>Top Up History</h2>
        </div>
      </div>
    </div>
  </PageContainer>;
};

export default TopUpsPage;
