import PageContainer from '@/components/layout/page-container';
import { Heading } from '@/components/ui/heading';
import { Separator } from '@/components/ui/separator';
import { getAffiliateById } from '@/lib/actions/affiliate-admin.actions';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { notFound, redirect } from 'next/navigation';
import { AffiliateDetailContent } from './_components/affiliate-detail-content';

type AffiliateDetailPageProps = {
  params: Promise<{
    affiliateId: string;
  }>;
};

export default async function AffiliateDetailPage({
  params
}: AffiliateDetailPageProps) {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  // Only allow ADMIN and SUPER_ADMIN to access affiliate details
  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  const { affiliateId } = await params;
  const result = await getAffiliateById(affiliateId);

  if (!result.success || !result.affiliate) {
    notFound();
  }

  return (
    <PageContainer>
      <div className='flex flex-1 flex-col space-y-4'>
        <div className='flex items-start justify-between'>
          <Heading
            title={`Affiliate Details`}
            description={`Promo Code: ${result.affiliate.promoCode}`}
          />
        </div>
        <Separator />
        <AffiliateDetailContent affiliate={result.affiliate} />
      </div>
    </PageContainer>
  );
}
