import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { prisma } from '@/lib/db';
import { SmsLogsTable, type SmsLogClient } from './_component/sms-logs-table';

export default async function SmsLogsPage() {
  const smsLogs = await prisma.smsLog.findMany({
    orderBy: { receivedAt: 'desc' },
    take: 100
  });

  const serializableSmsLogs: SmsLogClient[] = smsLogs.map((log) => ({
    ...log,
    detectedAmount:
      log.detectedAmount !== null && log.detectedAmount !== undefined
        ? log.detectedAmount.toNumber()
        : null
  }));

  return (
    <PageContainer scrollable={false}>
      <div className='flex w-full flex-col'>
        <Heading
          title='SMS Logs'
          description='View all SMS messages received from payment providers'
        />
        <SmsLogsTable data={serializableSmsLogs} />
      </div>
    </PageContainer>
  );
}
