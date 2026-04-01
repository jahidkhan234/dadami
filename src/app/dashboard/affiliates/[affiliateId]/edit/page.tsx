import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { Separator } from '@/components/ui/separator';
import { getAffiliateById } from '@/lib/actions/affiliate-admin.actions';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { notFound, redirect } from 'next/navigation';
import { AffiliateEditForm } from './_components/affiliate-edit-form';

type AffiliateEditPageProps = {
  params: Promise<{
    affiliateId: string;
  }>;
};

export default async function AffiliateEditPage({
  params
}: AffiliateEditPageProps) {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  // Only allow ADMIN and SUPER_ADMIN to edit affiliates
  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  const { affiliateId } = await params;
  const result = await getAffiliateById(affiliateId);

  if (!result.success || !result.affiliate) {
    notFound();
  }

  return (
    <PageContainer scrollable={true}>
      <div className='flex flex-1 flex-col space-y-4'>
        <div className='flex items-start justify-between'>
          <Heading
            title={`Edit Affiliate`}
            description={`Editing: ${result.affiliate.user?.name || result.affiliate.promoCode}`}
          />
        </div>
        <Separator />
        <AffiliateEditForm affiliate={result.affiliate} />
      </div>
    </PageContainer>
  );
}
