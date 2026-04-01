import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { Separator } from '@/components/ui/separator';
import { getDepositWithDetails } from '@/lib/actions/deposit.actions';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { notFound, redirect } from 'next/navigation';
import { DepositDetailsContent } from './_components/deposit-details-content';

type DepositDetailPageProps = {
  params: {
    depositId: string;
  };
};

export default async function DepositDetailPage({
  params
}: DepositDetailPageProps) {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  // Only allow ADMIN and SUPER_ADMIN to access deposit details
  if (
    !hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.ACCOUNTANT])
  ) {
    redirect('/dashboard');
  }

  const result = await getDepositWithDetails(params.depositId);

  if (!result.success || !result.deposit) {
    notFound();
  }

  return (
    <PageContainer>
      <div className='flex flex-1 flex-col space-y-4'>
        <div className='flex items-start justify-between'>
          <Heading
            title={`Deposit Details`}
            description={`Transaction ID: ${result.deposit.trxId || result.deposit.id.slice(0, 8)}`}
          />
        </div>
        <Separator />
        <DepositDetailsContent
          deposit={result.deposit}
          relatedTransactions={result.relatedTransactions || []}
          userRecentTransactions={result.userRecentTransactions || []}
          auditLogs={result.auditLogs || []}
        />
      </div>
    </PageContainer>
  );
}
