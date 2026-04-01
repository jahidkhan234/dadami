import {
  getPartnerProfileStats,
  getPartnerSavedPaymentMethods
} from '@/lib/actions/partner.actions';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import PartnerProfileClient from './_components/partner-profile-client';

export const metadata = {
  title: 'Partner - Profile'
};

export default async function PartnerProfilePage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/partner/login');
  }

  const profileData = await getPartnerProfileStats();
  const paymentMethods = await getPartnerSavedPaymentMethods();

  return (
    <PartnerProfileClient
      session={session}
      profileData={profileData}
      savedPaymentMethods={paymentMethods}
    />
  );
}
