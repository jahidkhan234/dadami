import {
  getPartnerWithdrawData,
  getPartnerSavedPaymentMethods
} from '@/lib/actions/partner.actions';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import PartnerWithdrawClient from './_components/partner-withdraw-client';

export const metadata = {
  title: 'Partner - Withdraw'
};

export default async function PartnerWithdrawPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/partner/login');
  }

  const [data, savedPaymentMethods] = await Promise.all([
    getPartnerWithdrawData(),
    getPartnerSavedPaymentMethods()
  ]);

  if (!data.success) {
    return (
      <div className='flex h-96 flex-col items-center justify-center gap-4'>
        <p className='text-slate-500'>Failed to load withdrawal data</p>
      </div>
    );
  }

  return (
    <PartnerWithdrawClient
      wallet={data.wallet}
      withdrawals={data.withdrawals}
      config={data.config}
      userName={data.userName}
      savedPaymentMethods={savedPaymentMethods}
    />
  );
}
