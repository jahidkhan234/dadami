// import DepositForm from '@/features/agent/dashboard/components/deposit-form';
import { getMyProfile } from '@/lib/actions/user.actions';
import { auth, signOut } from 'auth';
import { redirect } from 'next/navigation';
import { DeactivatedAccountPage } from '../_components/deactivated-account-page';

import { Separator } from '@radix-ui/react-dropdown-menu';
import { toast } from 'sonner';
import DepositForm from './_component/deposit-form';
import DepositTransactions from './_component/deposit-transactions';

export const metadata = {
  title: 'Agent Deposits'
};

export default async function AgentDepositsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const myProfile = await getMyProfile();
  if (!myProfile.success) {
    toast.error(myProfile.error);
    await signOut({
      redirectTo: '/auth/login',
      redirect: true
    });
    return redirect('/auth/login');
  }
  if (!myProfile.user?.isActive) {
    return <DeactivatedAccountPage />;
  }

  return (
    <div className='space-y-4'>
      <DepositForm />
      <Separator className='pt-5' />
      <DepositTransactions />
    </div>
  );
}
